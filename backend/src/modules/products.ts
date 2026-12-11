import { prisma } from "../database/client.ts";
import type { Product } from "../generated/prisma/client.ts";
import type { BackendError, BackendSuccess } from "../types/responseTypes.ts";

async function findAllProducts(): Promise<BackendSuccess<Product[]> | BackendError> {
    try {
        const result = await prisma.product.findMany();
        const response: BackendSuccess<Product[]> = {
            type: "SUCCESS",
            status: 200,
            data: result,
        }
        return response;
    } catch (error) {
        const response: BackendError = {
            type: "ERROR",
            status: 500,
            description: "Database Error",
        }
        return response;
    }
}

export {
    findAllProducts,
}