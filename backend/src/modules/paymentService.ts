import { atomic } from "../database/client.ts";
import { PaymentStatus } from "../generated/prisma/enums.ts";
import type { PaymentInputType } from "../types/inputTypes.ts";
import type { PaymentSuccessType } from "../types/responseTypes.ts";
import { PaymentError } from "../utils/errors.ts";
import { updateCustomerBalance } from "./customers.ts";

async function createPayment(
    paymentData: PaymentInputType,
    fail: boolean,
): Promise<PaymentSuccessType> {
    try {
        if (fail) {
            throw new PaymentError(500, "Simulated failure, no actual errors");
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
        throw new PaymentError(500, "Failed to complete payment transaction");
    }
}

async function refundPayment(
    refundData: PaymentInputType,
    fail: boolean,
): Promise<PaymentSuccessType> {
    try {
        if (fail) {
            throw new PaymentError(500, "Simulated failure, no actual errors");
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
        throw new PaymentError(500, "Failed to complete refund transaction");
    }
}

export { createPayment, refundPayment };
