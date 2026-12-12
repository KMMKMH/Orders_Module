import type { Request, Response } from "express";
import { updateFail } from "../modules/mailSetting.ts";

async function putFail(req: Request, res: Response): Promise<void> {
    const response = await updateFail(req.body.fail);
    res.status(response.status).json(response);
    return;
}

export { putFail };
