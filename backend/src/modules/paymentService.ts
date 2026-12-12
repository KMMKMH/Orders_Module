import { atomic, prisma } from "../database/client.ts";
import { PaymentStatus } from "../generated/prisma/enums.ts";
import type { PaymentInputType } from "../types/inputs.ts";
import type {
    BackendErrorType,
    PaymentFailureType,
    PaymentSuccessType,
} from "../types/responseTypes.ts";
import { updateCustomerBalance } from "./customers.ts";

async function createPayment(
    paymentData: PaymentInputType,
    fail: boolean,
): Promise<PaymentSuccessType | PaymentFailureType | BackendErrorType> {
    try {
        if (fail) {
            throw new Error("Simulated failure, no actual errors");
        }

        const exists = await prisma.paymentService.findFirst({
            where: {
                orderId: paymentData.orderId,
                OR: [
                    { status: PaymentStatus.PAID },
                    { status: PaymentStatus.REFUNDED },
                ],
            },
        });

        if (exists) {
            const response: PaymentFailureType = {
                status: 409,
                description: "Payment already done/refunded",
            };
            return response;
        }

        const transactionResponse = atomic<PaymentSuccessType>(
            async (transactionClient): Promise<PaymentSuccessType> => {
                const adjustment = paymentData.amount * -1;
                await updateCustomerBalance(
                    paymentData.customerId,
                    adjustment,
                    transactionClient,
                );

                const payment = await transactionClient.paymentService.create({
                    data: {
                        orderId: paymentData.orderId,
                        status: PaymentStatus.PAID,
                    },
                    select: {
                        id: true,
                    },
                });

                const response: PaymentSuccessType = {
                    status: 200,
                    id: payment.id,
                };
                return response;
            },
        );

        return transactionResponse;
    } catch (error) {
        console.error(error);
        const response: PaymentFailureType = {
            status: 500,
            description: "Failed to complete transaction",
        };
        return response;
    }
}

async function refundPayment(
    refundData: PaymentInputType,
    fail: boolean,
): Promise<PaymentSuccessType | PaymentFailureType | BackendErrorType> {
    try {
        if (fail) {
            throw new Error("Simulated failure, no actual errors");
        }

        const exists = await prisma.paymentService.findFirst({
            where: {
                orderId: refundData.orderId,
                status: PaymentStatus.REFUNDED,
            },
        });

        if (exists) {
            const response: PaymentFailureType = {
                status: 409,
                description: "Refund already done",
            };
            return response;
        }

        const transactionResponse = atomic<PaymentSuccessType>(
            async (transactionClient): Promise<PaymentSuccessType> => {
                await updateCustomerBalance(
                    refundData.customerId,
                    refundData.amount,
                    transactionClient,
                );

                const payment = await transactionClient.paymentService.update({
                    where: {
                        orderId_status: {
                            orderId: refundData.orderId,
                            status: PaymentStatus.REFUNDED,
                        },
                    },
                    data: {
                        orderId: refundData.orderId,
                        status: PaymentStatus.REFUNDED,
                    },
                    select: {
                        id: true,
                    },
                });

                const response: PaymentSuccessType = {
                    status: 200,
                    id: payment.id,
                };
                return response;
            },
        );

        return transactionResponse;
    } catch (error) {
        console.error(error);
        const response: PaymentFailureType = {
            status: 500,
            description: "Failed to complete transaction",
        };
        return response;
    }
}

export { createPayment, refundPayment };
