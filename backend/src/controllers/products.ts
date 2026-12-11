import type { Request, Response } from "express";
import { findAllProducts } from "../modules/products.ts";


async function getAllProducts(req: Request, res: Response): Promise<void> {
    const result = await findAllProducts();
    res.status(200).json(result);
    return;
}

export {
    getAllProducts,
}