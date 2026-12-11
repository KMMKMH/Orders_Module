import type { Request, Response } from "express";
import { findAllProducts } from "../modules/products.ts";


async function getAllProducts(req: Request, res: Response): Promise<void> {
    const response = await findAllProducts();
    res.status(response.status).json(response);
    return;
}

export {
    getAllProducts,
}