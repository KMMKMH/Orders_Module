import type { Request, Response } from "express";
import {
    createMail,
    findAllMailsByCustomer,
    findMailById,
} from "../modules/mail.ts";

async function getMail(req: Request, res: Response): Promise<void> {
    const id = req.params.id.toString();
    const response = await findMailById(id);
    res.status(response.status).json(response);
    return;
}

async function getMailsByCustomer(req: Request, res: Response): Promise<void> {
    const id = req.params.customerId.toString();
    const response = await findAllMailsByCustomer(id);
    res.status(response.status).json(response);
    return;
}

async function postMail(req: Request, res: Response): Promise<void> {
    const response = await createMail(req.body);
    res.status(response.status).json(response);
    return;
}

export { getMail, getMailsByCustomer, postMail };
