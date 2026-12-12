import { prisma } from "../database/client.ts";
import type {
    BackendErrorType,
    BackendSuccessType,
} from "../types/responseTypes.ts";

async function updateFail(
    fail: boolean,
): Promise<BackendSuccessType<boolean> | BackendErrorType> {
    try {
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
    } catch (error) {
        console.error(error);
        const response: BackendErrorType = {
            status: 500,
            description: "Database Error",
        };
        return response;
    }
}

export { updateFail };
