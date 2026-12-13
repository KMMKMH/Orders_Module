import type { Currency } from "../generated/prisma/enums.ts";
import type { TransactionClient } from "../generated/prisma/internal/prismaNamespace.ts";
import type { OrderItemInputType } from "../types/inputTypes.ts";
import { BackendError } from "../utils/errors.ts";

async function createOrderItems(
    orderId: string,
    orderItems: OrderItemInputType[],
    orderCurreny: Currency,
    transactionClient: TransactionClient,
): Promise<void> {
    await transactionClient.orderItem.createMany({
        data: orderItems.map((item) => {
            if (item.currency !== orderCurreny) {
                throw new BackendError(
                    400,
                    "Product and order currencies do not match",
                );
            }
            return {
                orderId,
                quantity: item.quantity,
                quantityBackordered: item.quantityBackordered,
                totalMinor: item.totalMinor,
                productId: item.productId,
            };
        }),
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
