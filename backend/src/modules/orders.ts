import { atomic, prisma } from "../database/client.ts";
import { type Order, OrderStatus } from "../generated/prisma/client.ts";
import type { OrderCreateInput } from "../generated/prisma/models.ts";
import type { ConnectIdType, OrderInputType } from "../types/inputs.ts";
import type {
    BackendErrorType,
    BackendSuccessType,
} from "../types/responseTypes.ts";
import { updateCoupon } from "./coupons.ts";
import { createOrderItems } from "./orderItems.ts";

async function findOrderById(
    id: string,
): Promise<BackendSuccessType<Order> | BackendErrorType> {
    try {
        const result = await prisma.order.findFirst({
            where: { id },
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

        const transactionResponse = await atomic<
            BackendSuccessType<string> | BackendErrorType
        >(
            async (
                transactionClient,
            ): Promise<BackendSuccessType<string> | BackendErrorType> => {
                const orderItemsResponse = await createOrderItems(
                    order.items,
                    transactionClient,
                );
                let connectItemsIds: ConnectIdType[] = [];
                if (orderItemsResponse.type === "SUCCESS") {
                    connectItemsIds = orderItemsResponse.data;
                } else {
                    const response: BackendErrorType = {
                        status: 500,
                        description: `OrderItems failed to create`,
                    };
                    return response;
                }

                const now = Date.now();
                const createdAt = new Date(now);
                // Add 10 minutes to now
                const expiresAt = new Date(now + 10 * 60 * 1000);
                const couponConnect = order.couponCode
                    ? { code: order.couponCode }
                    : undefined;

                if (couponConnect) {
                    const couponResponse = await updateCoupon(
                        couponConnect.code,
                        order.customerId,
                        transactionClient,
                    );

                    if (couponResponse.type !== "SUCCESS") {
                        const response: BackendErrorType = {
                            status: 500,
                            description: `Coupon failed to update`,
                        };
                        return response;
                    }
                }

                const result: OrderCreateInput = {
                    id: order.id,
                    subTotalMinor: order.subTotalMinor,
                    totalMinor: order.totalMinor,
                    currency: order.currency,
                    country: order.country,
                    status: OrderStatus.PENDING,
                    createdAt,
                    expiresAt,
                    customer: {
                        connect: { id: order.customerId },
                    },
                    items: {
                        connect: connectItemsIds,
                    },
                    coupon: {
                        connect: couponConnect,
                    },
                };

                await prisma.order.create({
                    data: result,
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

export { createOrder, findOrderById };
