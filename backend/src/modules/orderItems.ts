import type { TransactionClient } from "../generated/prisma/internal/prismaNamespace.ts";
import type { OrderItemInputType } from "../types/inputs.ts";

async function createOrderItems(
    orderId: string,
    orderItems: OrderItemInputType[],
    transactionClient: TransactionClient,
): Promise<void> {
    await transactionClient.orderItem.createMany({
        data: orderItems.map((item) => ({
            orderId,
            quantity: item.quantity,
            quatityBackorder: item.quantityBackordered,
            totalMinor: item.totalMinor,
            productId: item.productId,
        })),
    });
}

async function deletOrderItems(
    orderId: string,
    transactionClient: TransactionClient,
): Promise<void> {
    await transactionClient.orderItem.deleteMany({
        where: { orderId },
    });
}

export { createOrderItems, deletOrderItems };
