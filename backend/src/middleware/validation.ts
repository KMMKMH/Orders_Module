import type { NextFunction, Request, Response } from "express";
import { validationResult } from "express-validator";
import { BackendError } from "../utils/errors.ts";

export function validate(
    req: Request,
    res: Response,
    next: NextFunction,
): void {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        const message = errors.array().at(0)?.msg ?? "Unexpected Error";
        throw new BackendError(400, message);
    }

    next();
}
