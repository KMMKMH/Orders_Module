import { prisma } from "../database/client.ts";
import type { Product } from "../generated/prisma/client.ts";
import type { TransactionClient } from "../generated/prisma/internal/prismaNamespace.ts";
import type { AdjustmentItemType } from "../types/inputTypes.ts";
import type { BackendSuccessType } from "../types/responseTypes.ts";
import { BackendError } from "../utils/errors.ts";

async function findAllProducts(): Promise<BackendSuccessType<Product[]>> {
    const result = await prisma.product.findMany();
    const response: BackendSuccessType<Product[]> = {
        status: 200,
        data: result,
    };
    return response;
}

async function updateProductStock(
    adjustmentItems: AdjustmentItemType[],
    transactionClient: TransactionClient,
): Promise<void> {
    for (const item of adjustmentItems) {
        const quantityFromStock =
            item.quantity - (item.quantityBackordered ?? 0);
        if (quantityFromStock === 0) {
            continue;
        }
        const product = await transactionClient.product.update({
            where: { id: item.productId },
            data: {
                inStock: {
                    increment: quantityFromStock,
                },
            },
            select: {
                inStock: true,
            },
        });

        if (product.inStock < 0) {
            throw new BackendError(400, "Insufficient stock");
        }
    }
}

export { findAllProducts, updateProductStock };
