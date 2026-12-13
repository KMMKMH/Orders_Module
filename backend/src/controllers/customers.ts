import type { Request, Response } from "express";
import { findCustomerByEmail } from "../modules/customers.ts";

async function getCustomer(req: Request, res: Response): Promise<void> {
    const email = req.params.customerEmail.toString();
    const response = await findCustomerByEmail(email);
    res.status(response.status).json(response);
    return;
}

export { getCustomer };
