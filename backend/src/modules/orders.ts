import { atomic, prisma } from "../database/client.ts";
import { type Order, OrderStatus } from "../generated/prisma/client.ts";
import type { AdjustmentItemType, OrderInputType } from "../types/inputs.ts";
import type {
    BackendErrorType,
    BackendSuccessType,
} from "../types/responseTypes.ts";
import { connectCoupon, disconnectCoupon } from "./coupons.ts";
import { createOrderItems, deletOrderItems } from "./orderItems.ts";
import { updateProductStock } from "./products.ts";

async function findOrderById(
    id: string,
): Promise<BackendSuccessType<Order> | BackendErrorType> {
    try {
        const result = await prisma.order.findFirst({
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
            const response: BackendErrorType = {
                status: 404,
                description: `Order with id: ${id} not found`,
            };
            return response;
        }

        const response: BackendSuccessType<Order> = {
            status: 200,
            data: result,
        };
        return response;
    } catch (error) {
        console.error(error);
        const response: BackendErrorType = {
            status: 500,
            description: "Database Error",
        };
        return response;
    }
}

async function findAllOrdersByCustomer(
    customerId: string,
): Promise<BackendSuccessType<Order[]> | BackendErrorType> {
    try {
        const result = await prisma.order.findMany({
            where: {
                customerId,
            },
            orderBy: {
                createdAt: "desc",
            },
        });
        const response: BackendSuccessType<Order[]> = {
            status: 200,
            data: result,
        };
        return response;
    } catch (error) {
        console.error(error);
        const response: BackendErrorType = {
            status: 500,
            description: "Database Error",
        };
        return response;
    }
}

async function createOrder(
    order: OrderInputType,
): Promise<BackendSuccessType<string> | BackendErrorType> {
    try {
        const exists = await prisma.order.findFirst({
            where: { id: order.id },
        });

        if (exists) {
            const response: BackendErrorType = {
                status: 409,
                description: `Order with id: ${order.id} already exists`,
            };
            return response;
        }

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
                    transactionClient,
                );

                const adjustmentItems: AdjustmentItemType[] = order.items.map(
                    (item) => ({
                        quantity: item.quantity * -1,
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
    } catch (error) {
        console.error(error);
        const response: BackendErrorType = {
            status: 500,
            description: "Database Error",
        };
        return response;
    }
}

async function cancelOrder(
    id: string,
): Promise<BackendSuccessType<null> | BackendErrorType> {
    try {
        const order = await prisma.order.findFirst({
            where: {
                id,
                status: OrderStatus.PENDING,
            },
            include: {
                items: true,
            },
        });

        if (!order) {
            const response: BackendErrorType = {
                status: 404,
                description: `Pending order with id: ${id} not found`,
            };
            return response;
        }

        const transactionResponse = await atomic<BackendSuccessType<null>>(
            async (transactionClient): Promise<BackendSuccessType<null>> => {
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

                const response: BackendSuccessType<null> = {
                    status: 200,
                    data: null,
                };
                return response;
            },
        );

        return transactionResponse;
    } catch (error) {
        console.error(error);
        const response: BackendErrorType = {
            status: 500,
            description: "Database Error",
        };
        return response;
    }
}

async function expireOrder(
    id: string,
): Promise<BackendSuccessType<string> | BackendErrorType> {
    try {
        const order = await prisma.order.findFirst({
            where: {
                id,
                status: OrderStatus.PENDING,
            },
            include: {
                items: true,
            },
        });

        if (!order) {
            const response: BackendErrorType = {
                status: 404,
                description: `Pending order with id: ${id} not found`,
            };
            return response;
        }

        const transactionResponse = await atomic<BackendSuccessType<string>>(
            async (transactionClient): Promise<BackendSuccessType<string>> => {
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
    } catch (error) {
        console.error(error);
        const response: BackendErrorType = {
            status: 500,
            description: "Database Error",
        };
        return response;
    }
}

export {
    cancelOrder,
    createOrder,
    expireOrder,
    findAllOrdersByCustomer,
    findOrderById,
};
