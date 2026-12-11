import { prisma } from "../database/client.ts";
import type { Product } from "../generated/prisma/client.ts";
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

export { findAllProducts };
