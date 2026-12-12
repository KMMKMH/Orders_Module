import type { NextFunction, Request, Response } from "express";
import { PrismaClientKnownRequestError } from "../generated/prisma/internal/prismaNamespace.ts";
import type { BackendErrorType } from "../types/responseTypes.ts";
import { BackendError, PaymentError } from "../utils/errors.ts";

async function errorMiddleware(
    err: unknown,
    req: Request,
    res: Response,
    next: NextFunction,
): Promise<void> {
    console.error(err);

    if (res.headersSent) {
        next(err);
        return;
    }

    if (err instanceof PrismaClientKnownRequestError) {
        const response: BackendErrorType = {
            status: 400,
            description: `Database Error: ${err.code}`,
        };

        res.status(response.status).json(response);
        return;
    }

    if (err instanceof PaymentError) {
        const response: BackendErrorType = {
            status: err.status,
            description: `Payment: ${err.message}`,
        };

        res.status(response.status).json(response);
        return;
    }

    if (err instanceof BackendError) {
        const response: BackendErrorType = {
            status: err.status,
            description: err.message,
        };

        res.status(response.status).json(response);
        return;
    }

    const response: BackendErrorType = {
        status: 500,
        description: "Unexpected Error",
    };

    res.status(response.status).json(response);
    return;
}

export default errorMiddleware;
