import type { TransactionClient } from "../generated/prisma/internal/prismaNamespace.ts";

async function updateCoupon(
    couponCode: string,
    customerid: string,
    transactionClient: TransactionClient,
): Promise<void> {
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
}

export { updateCoupon };
