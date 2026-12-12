import { prisma } from "../database/client.ts";
import type { Customer } from "../generated/prisma/client.ts";
import type { TransactionClient } from "../generated/prisma/internal/prismaNamespace.ts";
import type {
    BackendErrorType,
    BackendSuccessType,
} from "../types/responseTypes.ts";

async function findCustomerById(
    id: string,
): Promise<BackendSuccessType<Customer> | BackendErrorType> {
    try {
        const result = await prisma.customer.findFirst({
            where: { id },
        });

        if (!result) {
            const response: BackendErrorType = {
                status: 404,
                description: `Customer with id: ${id} not found`,
            };
            return response;
        }

        const response: BackendSuccessType<Customer> = {
            status: 200,
            data: result,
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

export { findCustomerById, updateCustomerBalance };
