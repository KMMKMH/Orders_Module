import type { Request, Response } from "express";
import {
    createOrder,
    findAllOrdersByCustomer,
    findOrderById,
} from "../modules/orders.ts";

async function getOrder(req: Request, res: Response): Promise<void> {
    const id = req.params.id.toString();
    const response = await findOrderById(id);
    res.status(response.status).json(response);
    return;
}

async function getOrdersByCustomer(req: Request, res: Response): Promise<void> {
    const id = req.params.customerId.toString();
    const response = await findAllOrdersByCustomer(id);
    res.status(response.status).json(response);
    return;
}

async function postOrder(req: Request, res: Response): Promise<void> {
    const response = await createOrder(req.body);
    res.status(response.status).json(response);
    return;
}

export { getOrder, getOrdersByCustomer, postOrder };
