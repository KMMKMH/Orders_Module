import type { TransactionClient } from "../generated/prisma/internal/prismaNamespace.ts";

async function disconnectCoupon(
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

async function connectCoupon(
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
                connect: { id: customerid },
            },
        },
    });
}

export { connectCoupon, disconnectCoupon };
