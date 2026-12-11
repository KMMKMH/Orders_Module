import type { Request, Response } from "express";
import { findCustomerById } from "../modules/customers.ts";

async function getCustomer(req: Request, res: Response): Promise<void> {
    const id = req.params.id.toString();
    const response = await findCustomerById(id);
    res.status(response.status).json(response);
    return;
}

export {
    getCustomer,
}