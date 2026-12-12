import { atomic, prisma } from "../database/client.ts";
import { type Order, OrderStatus } from "../generated/prisma/client.ts";
import type { OrderInputType } from "../types/inputs.ts";
import type {
    BackendErrorType,
    BackendSuccessType,
} from "../types/responseTypes.ts";
import { updateCoupon } from "./coupons.ts";
import { createOrderItems } from "./orderItems.ts";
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
                    await updateCoupon(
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

                await updateProductStock(order.items, transactionClient);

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

export { createOrder, findAllOrdersByCustomer, findOrderById };
