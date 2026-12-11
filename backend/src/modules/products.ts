import { prisma } from "../database/client.ts";
import type { Product } from "../generated/prisma/client.ts";

async function findAllProducts(): Promise<Product[]> {
    const result = await prisma.product.findMany();
    return result;
}

export {
    findAllProducts,
}