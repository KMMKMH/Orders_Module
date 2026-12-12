import { prisma } from "../database/client.ts";
import type { BackendSuccessType } from "../types/responseTypes.ts";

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

export { updateFail };
