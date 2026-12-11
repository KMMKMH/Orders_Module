import type { TransactionClient } from "../generated/prisma/internal/prismaNamespace.ts";
import type {
    BackendErrorType,
    BackendSuccessType,
} from "../types/responseTypes.ts";

async function updateCoupon(
    couponCode: string,
    customerid: string,
    transactionClient: TransactionClient,
): Promise<BackendSuccessType<null> | BackendErrorType> {
    try {
        await transactionClient.discountCoupon.update({
            where: {
                code: couponCode,
            },
            data: {
                customers: {
                    disconnect: { id: customerid },
                },
            },
        });

        const response: BackendSuccessType<null> = {
            type: "SUCCESS",
            status: 200,
            data: null,
        };
        return response;
    } catch (error) {
        console.error(error);
        const response: BackendErrorType = {
            type: "ERROR",
            status: 500,
            description: "Database Error",
        };
        return response;
    }
}

export { updateCoupon };
