import { EUR_VAT, GBP_VAT } from "../constants/vat.ts";
import { atomic, prisma } from "../database/client.ts";
import {
    Currency,
    type Order,
    OrderStatus,
} from "../generated/prisma/client.ts";
import { PrismaClientKnownRequestError } from "../generated/prisma/internal/prismaNamespace.ts";
import type {
    AdjustmentItemType,
    MailDataInputType,
    MailInputType,
    MailItemsType,
    OrderInputType,
    PaymentDataInputType,
    RefundDataInputType,
} from "../types/inputTypes.ts";
import type {
    BackendSuccessType,
    OrderByIdType,
} from "../types/responseTypes.ts";
import { BackendError } from "../utils/errors.ts";
import { connectCoupon, disconnectCoupon } from "./coupons.ts";
import { createMailWithPayment, generateMailBody } from "./mail.ts";
import { createOrderItems, deletOrderItems } from "./orderItems.ts";
import { createPayment, refundPayment } from "./paymentService.ts";
import { updateProductStock } from "./products.ts";

async function findOrderById(
    id: string,
): Promise<BackendSuccessType<OrderByIdType>> {
    const result = await prisma.order.findUnique({
        where: { id },
        include: {
            items: {
                include: {
                    product: true,
                },
            },
            coupon: true,
        },
    });

    if (!result) {
        throw new BackendError(404, `Order with id: ${id} not found`);
    }

    const response: BackendSuccessType<OrderByIdType> = {
        status: 200,
        data: result,
    };
    return response;
}

async function findAllOrdersByCustomer(
    customerEmail: string,
): Promise<BackendSuccessType<Order[]>> {
    const result = await prisma.order.findMany({
        where: {
            customer: {
                email: customerEmail,
            },
        },
        orderBy: {
            createdAt: "desc",
        },
        take: 10,
    });

    const response: BackendSuccessType<Order[]> = {
        status: 200,
        data: result,
    };
    return response;
}

async function findOrdersToExpire(
    now: Date,
): Promise<BackendSuccessType<Order[]>> {
    const result = await prisma.order.findMany({
        where: {
            status: OrderStatus.PENDING,
            expiresAt: { lte: now },
        },
        orderBy: {
            expiresAt: "asc",
        },
    });

    const response: BackendSuccessType<Order[]> = {
        status: 200,
        data: result,
    };
    return response;
}

async function createOrder(
    order: OrderInputType,
): Promise<BackendSuccessType<string>> {
    const transactionResponse = await atomic<BackendSuccessType<string>>(
        async (transactionClient): Promise<BackendSuccessType<string>> => {
            const now = Date.now();
            const createdAt = new Date(now);
            // Add 10 minutes to now
            const expiresAt = new Date(now + 10 * 60 * 1000);

            await transactionClient.order.create({
                data: {
                    id: order.id,
                    subTotalMinor: order.subTotalMinor,
                    totalMinor: order.totalMinor,
                    currency: order.currency,
                    country: order.country,
                    customerId: order.customerId,
                    couponCode: order.couponCode,
                    status: OrderStatus.PENDING,
                    createdAt,
                    expiresAt,
                },
            });

            if (order.couponCode) {
                await disconnectCoupon(
                    order.couponCode,
                    order.customerId,
                    transactionClient,
                );
            }

            await createOrderItems(
                order.id,
                order.items,
                order.currency,
                transactionClient,
            );

            const adjustmentItems: AdjustmentItemType[] = order.items.map(
                (item) => ({
                    quantity: item.quantity * -1,
                    quantityBackordered: item.quantityBackordered
                        ? item.quantityBackordered * -1
                        : null,
                    productId: item.productId,
                }),
            );
            await updateProductStock(adjustmentItems, transactionClient);

            const response: BackendSuccessType<string> = {
                status: 200,
                data: order.id,
            };
            return response;
        },
    );

    return transactionResponse;
}

async function payOrder(
    paymentData: PaymentDataInputType,
): Promise<BackendSuccessType<string>> {
    const transactionResponse = await atomic<
        BackendSuccessType<string> | boolean
    >(
        async (
            transactionClient,
        ): Promise<BackendSuccessType<string> | boolean> => {
            const order = await transactionClient.order.findUnique({
                where: {
                    id: paymentData.id,
                    status: OrderStatus.PENDING,
                },
                include: {
                    items: {
                        include: {
                            product: {
                                select: {
                                    name: true,
                                    gbpMinor: true,
                                    eurMinor: true,
                                },
                            },
                        },
                    },
                    customer: {
                        select: {
                            email: true,
                            name: true,
                        },
                    },
                },
            });

            if (!order) {
                throw new BackendError(
                    404,
                    `Order ${paymentData.id} cannot be paid`,
                );
            }

            const now = new Date(Date.now());
            await transactionClient.order.update({
                where: { id: order.id },
                data: {
                    paidAt: now,
                    status: OrderStatus.PAYING,
                },
            });

            try {
                await createPayment(
                    {
                        orderId: order.id,
                        customerId: order.customerId,
                        amount: order.totalMinor,
                    },
                    paymentData.fail,
                );

                const mailItems: MailItemsType[] = order.items.map((item) => {
                    let unitPrice = 0;

                    if (
                        order.currency === Currency.GBP &&
                        item.product.gbpMinor !== null
                    ) {
                        unitPrice = item.product.gbpMinor;
                    } else if (
                        order.currency === Currency.EUR &&
                        item.product.eurMinor !== null
                    ) {
                        unitPrice = item.product.eurMinor;
                    } else {
                        throw new BackendError(
                            400,
                            "Product and order currencies do not match",
                        );
                    }

                    return {
                        productId: item.productId,
                        name: item.product.name,
                        quantity: item.quantity,
                        quantityBackordered: item.quantityBackordered,
                        unitPrice,
                        total: item.totalMinor,
                    };
                });
                const vatRate =
                    order.currency === Currency.GBP ? GBP_VAT : EUR_VAT;
                const vat = Math.round(order.subTotalMinor * vatRate);
                const total = order.subTotalMinor + vat;
                const mailData: MailDataInputType = {
                    orderId: order.id,
                    name: order.customer.name,
                    currency: order.currency,
                    items: mailItems,
                    subTotal: order.subTotalMinor,
                    vat,
                    total,
                };
                const mail: MailInputType = {
                    body: generateMailBody(mailData),
                    customerEmail: order.customer.email,
                };
                await createMailWithPayment(mail, transactionClient);

                await transactionClient.order.update({
                    where: { id: order.id },
                    data: {
                        status: OrderStatus.PAID,
                    },
                });
            } catch (error) {
                if (
                    error instanceof PrismaClientKnownRequestError &&
                    error.code === "P2002"
                ) {
                    console.error(error);
                    await transactionClient.order.update({
                        where: { id: order.id },
                        data: {
                            status: OrderStatus.PAID,
                        },
                    });

                    return true;
                }

                throw error;
            }

            const response: BackendSuccessType<string> = {
                status: 200,
                data: order.id,
            };
            return response;
        },
    );

    if (typeof transactionResponse === "boolean")
        throw new BackendError(400, `Order ${paymentData.id} is already paid`);

    return transactionResponse;
}

async function refundOrder(
    refundData: RefundDataInputType,
): Promise<BackendSuccessType<string>> {
    const transactionResponse = await atomic<
        BackendSuccessType<string> | boolean
    >(
        async (
            transactionClient,
        ): Promise<BackendSuccessType<string> | boolean> => {
            const order = await transactionClient.order.findUnique({
                where: {
                    id: refundData.id,
                    status: OrderStatus.PAID,
                },
                include: {
                    items: true,
                },
            });

            if (!order) {
                throw new BackendError(
                    404,
                    `Order ${refundData.id} cannot be refunded`,
                );
            }

            await transactionClient.order.update({
                where: { id: order.id },
                data: {
                    status: OrderStatus.REFUNDING,
                },
            });

            try {
                await refundPayment(
                    {
                        orderId: order.id,
                        customerId: order.customerId,
                        amount: order.totalMinor,
                    },
                    refundData.fail,
                );

                await updateProductStock(order.items, transactionClient);

                const now = new Date(Date.now());
                await transactionClient.order.update({
                    where: { id: order.id },
                    data: {
                        refundedAt: now,
                        status: OrderStatus.REFUNDED,
                    },
                });
            } catch (error) {
                if (
                    error instanceof PrismaClientKnownRequestError &&
                    error.code === "P2002"
                ) {
                    console.error(error);
                    await transactionClient.order.update({
                        where: { id: order.id },
                        data: {
                            status: OrderStatus.REFUNDED,
                        },
                    });

                    return true;
                }

                throw error;
            }

            const response: BackendSuccessType<string> = {
                status: 200,
                data: order.id,
            };
            return response;
        },
    );

    if (typeof transactionResponse === "boolean") {
        throw new BackendError(
            400,
            `Order ${refundData.id} is already refunded`,
        );
    }

    return transactionResponse;
}

async function cancelOrder(id: string): Promise<BackendSuccessType<string>> {
    const transactionResponse = await atomic<BackendSuccessType<string>>(
        async (transactionClient): Promise<BackendSuccessType<string>> => {
            const order = await transactionClient.order.findUnique({
                where: {
                    id,
                    status: OrderStatus.PENDING,
                },
                include: {
                    items: true,
                },
            });

            if (!order) {
                throw new BackendError(
                    404,
                    `Pending order with id: ${id} not found`,
                );
            }

            await updateProductStock(order.items, transactionClient);

            await deletOrderItems(order.id, transactionClient);

            if (order.couponCode) {
                await connectCoupon(
                    order.couponCode,
                    order.customerId,
                    transactionClient,
                );
            }

            await transactionClient.order.delete({
                where: { id: order.id },
            });

            const response: BackendSuccessType<string> = {
                status: 200,
                data: order.id,
            };
            return response;
        },
    );

    return transactionResponse;
}

async function expireOrder(id: string): Promise<BackendSuccessType<string>> {
    const transactionResponse = await atomic<BackendSuccessType<string>>(
        async (transactionClient): Promise<BackendSuccessType<string>> => {
            const order = await transactionClient.order.findUnique({
                where: {
                    id,
                    status: OrderStatus.PENDING,
                },
                include: {
                    items: true,
                },
            });

            if (!order) {
                throw new BackendError(
                    404,
                    `Pending order with id: ${id} not found`,
                );
            }

            await updateProductStock(order.items, transactionClient);

            if (order.couponCode) {
                await connectCoupon(
                    order.couponCode,
                    order.customerId,
                    transactionClient,
                );
            }

            await transactionClient.order.update({
                where: { id: order.id },
                data: {
                    status: OrderStatus.EXPIRED,
                },
            });

            const response: BackendSuccessType<string> = {
                status: 200,
                data: order.id,
            };
            return response;
        },
    );

    return transactionResponse;
}

export {
    cancelOrder,
    createOrder,
    expireOrder,
    findAllOrdersByCustomer,
    findOrderById,
    findOrdersToExpire,
    payOrder,
    refundOrder,
};
