import { prisma } from "../database/client.ts";
import type { BackendSuccessType } from "../types/responseTypes.ts";
import { BackendError } from "../utils/errors.ts";

async function updateFail(fail: boolean): Promise<BackendSuccessType<boolean>> {
    const result = await prisma.mailSetting.update({
        where: { id: 1 },
        data: { fail },
        select: { fail: true },
    });

    const response: BackendSuccessType<boolean> = {
        status: 200,
        data: result.fail,
    };
    return response;
}

async function findFail(): Promise<BackendSuccessType<boolean>> {
    const result = await prisma.mailSetting.findUnique({
        where: { id: 1 },
    });

    if (!result) {
        throw new BackendError(500, "Mail setting not found. Check DataBase");
    }

    const response: BackendSuccessType<boolean> = {
        status: 200,
        data: result.fail,
    };
    return response;
}

export { findFail, updateFail };
