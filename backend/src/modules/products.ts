import { prisma } from "../database/client.ts";
import type { Product } from "../generated/prisma/client.ts";
import type { TransactionClient } from "../generated/prisma/internal/prismaNamespace.ts";
import type { AdjustmentItemType } from "../types/inputs.ts";
import type {
    BackendErrorType,
    BackendSuccessType,
} from "../types/responseTypes.ts";

async function findAllProducts(): Promise<
    BackendSuccessType<Product[]> | BackendErrorType
> {
    try {
        const result = await prisma.product.findMany();
        const response: BackendSuccessType<Product[]> = {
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

async function updateProductStock(
    adjustmentItems: AdjustmentItemType[],
    transactionClient: TransactionClient,
): Promise<void> {
    for (const item of adjustmentItems) {
        if (item.quantity === 0) {
            continue;
        }
        const product = await transactionClient.product.update({
            where: { id: item.productId },
            data: {
                inStock: {
                    increment: item.quantity,
                },
            },
            select: {
                inStock: true,
            },
        });

        if (product.inStock < 0) {
            throw new Error("Insufficient stock");
        }
    }
}

export { findAllProducts, updateProductStock };
