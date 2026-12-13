import type { Request, Response } from "express";
import { findFail, updateFail } from "../modules/mailSetting.ts";

async function putFail(req: Request, res: Response): Promise<void> {
    const response = await updateFail(req.body.fail);
    res.status(response.status).json(response);
    return;
}

async function getFail(req: Request, res: Response): Promise<void> {
    const response = await findFail();
    res.status(response.status).json(response);
    return;
}

export { getFail, putFail };
