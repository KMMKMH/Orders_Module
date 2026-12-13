import { prisma } from "../database/client.ts";
import type { Customer } from "../generated/prisma/client.ts";
import type { TransactionClient } from "../generated/prisma/internal/prismaNamespace.ts";
import type { BackendSuccessType } from "../types/responseTypes.ts";
import { BackendError } from "../utils/errors.ts";

async function findCustomerByEmail(
    email: string,
): Promise<BackendSuccessType<Customer>> {
    const result = await prisma.customer.findUnique({
        where: { email },
        include: {
            discountCoupons: true,
        },
    });

    if (!result) {
        throw new BackendError(404, `Customer with email: ${email} not found`);
    }

    const response: BackendSuccessType<Customer> = {
        status: 200,
        data: result,
    };
    return response;
}

async function updateCustomerBalance(
    id: string,
    adjustment: number,
    transactionClient: TransactionClient,
) {
    await transactionClient.customer.update({
        where: {
            id,
        },
        data: {
            balanceMinor: {
                increment: adjustment,
            },
        },
    });
}

export { findCustomerByEmail, updateCustomerBalance };
