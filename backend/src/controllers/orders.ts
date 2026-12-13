import type { Request, Response } from "express";
import {
    cancelOrder,
    createOrder,
    findAllOrdersByCustomer,
    findOrderById,
    payOrder,
    refundOrder,
} from "../modules/orders.ts";

async function getOrder(req: Request, res: Response): Promise<void> {
    const id = req.params.id.toString();
    const response = await findOrderById(id);
    res.status(response.status).json(response);
    return;
}

async function getOrdersByCustomer(req: Request, res: Response): Promise<void> {
    const email = req.params.customerEmail.toString();
    const response = await findAllOrdersByCustomer(email);
    res.status(response.status).json(response);
    return;
}

async function postOrder(req: Request, res: Response): Promise<void> {
    const response = await createOrder(req.body);
    res.status(response.status).json(response);
    return;
}

async function postOrderPayment(req: Request, res: Response): Promise<void> {
    const response = await payOrder(req.body);
    res.status(response.status).json(response);
    return;
}

async function postOrderRefund(req: Request, res: Response): Promise<void> {
    const response = await refundOrder(req.body);
    res.status(response.status).json(response);
    return;
}

async function deleteOrder(req: Request, res: Response): Promise<void> {
    const id = req.params.id.toString();
    const response = await cancelOrder(id);
    res.status(response.status).json(response);
    return;
}

export {
    deleteOrder,
    getOrder,
    getOrdersByCustomer,
    postOrder,
    postOrderPayment,
    postOrderRefund,
};
