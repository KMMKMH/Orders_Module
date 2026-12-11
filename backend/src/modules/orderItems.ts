import { prisma } from "../database/client.ts";
import type { TransactionClient } from "../generated/prisma/internal/prismaNamespace.ts";
import type { ConnectIdType, OrderItemInputType } from "../types/inputs.ts";
import type { BackendSuccessType, BackendErrorType } from "../types/responseTypes.ts";



async function createOrderItems(orderItems: OrderItemInputType[], transactionClient: TransactionClient): Promise<BackendSuccessType<ConnectIdType[]> | BackendErrorType> {
    try {
        const connectItemsIds: ConnectIdType[] = []

        orderItems.forEach(async (item) => {
            const orderItem = await transactionClient.orderItem.create({
                data: {
                    quantity: item.quantity,
                    totalMinor: item.totalMinor,
                    order: {
                        connect: { id: item.orderId }
                    },
                    product: {
                        connect: { id: item.productId }
                    }
                }
            });

            connectItemsIds.push({
                id: orderItem.id,
            })
        });

        const response: BackendSuccessType<ConnectIdType[]> = {
            type: "SUCCESS",
            status: 200,
            data: connectItemsIds,
        }
        return response;
    } catch (error) {
        console.error(error);
        const response: BackendErrorType = {
            type: "ERROR",
            status: 500,
            description: "Database Error",
        }
        return response;
    }
}

export {
    createOrderItems,
}