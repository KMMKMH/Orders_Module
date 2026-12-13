import { atomic, prisma } from "../database/client.ts";
import { type Mail, MailStatus } from "../generated/prisma/client.ts";
import type { TransactionClient } from "../generated/prisma/internal/prismaNamespace.ts";
import type { SentMailDataType } from "../types/dataTypes.ts";
import type { MailDataInputType, MailInputType } from "../types/inputTypes.ts";
import type {
    BackendSuccessType,
    MailByIdType,
    MailsByCustomerType,
} from "../types/responseTypes.ts";
import { BackendError, MailError } from "../utils/errors.ts";

async function findMailById(
    id: string,
): Promise<BackendSuccessType<MailByIdType>> {
    const result = await prisma.mail.findUnique({
        where: { id },
    });

    if (!result) {
        throw new BackendError(404, `Mail with id: ${id} not found`);
    }

    const response: BackendSuccessType<MailByIdType> = {
        status: 200,
        data: result,
    };
    return response;
}

async function findAllSentMailsByCustomer(
    customerEmail: string,
): Promise<BackendSuccessType<MailsByCustomerType>> {
    const result = await prisma.mail.findMany({
        where: {
            customerEmail,
            status: MailStatus.SENT,
        },
        orderBy: {
            createdAt: "desc",
        },
        take: 10,
    });

    const response: BackendSuccessType<MailsByCustomerType> = {
        status: 200,
        data: result,
    };
    return response;
}

async function findAllPendingMails(): Promise<BackendSuccessType<Mail[]>> {
    const result = await prisma.mail.findMany({
        where: {
            status: MailStatus.PENDING,
        },
        orderBy: {
            createdAt: "asc",
        },
    });

    const response: BackendSuccessType<Mail[]> = {
        status: 200,
        data: result,
    };
    return response;
}

async function sendMail(
    id: string,
    fail: boolean,
): Promise<BackendSuccessType<SentMailDataType>> {
    const transactionResponse = await atomic<
        BackendSuccessType<SentMailDataType>
    >(
        async (
            transactionClient,
        ): Promise<BackendSuccessType<SentMailDataType>> => {
            const mail = await transactionClient.mail.update({
                where: {
                    id,
                },
                data: {
                    status: fail ? MailStatus.PENDING : MailStatus.SENT,
                    attempts: {
                        increment: 1,
                    },
                },
                select: {
                    attempts: true,
                    status: true,
                },
            });

            const response: BackendSuccessType<SentMailDataType> = {
                status: 200,
                data: mail,
            };
            return response;
        },
    );

    const sentMail = transactionResponse.data;
    if (sentMail.attempts > 3 && sentMail.status === MailStatus.PENDING) {
        throw new MailError(
            500,
            id,
            "Retries exhausted. Mail will be set to FAILED",
        );
    }

    return transactionResponse;
}

async function failMail(id: string): Promise<BackendSuccessType<string>> {
    const transactionResponse = await atomic<BackendSuccessType<string>>(
        async (transactionClient): Promise<BackendSuccessType<string>> => {
            await transactionClient.mail.update({
                where: {
                    id,
                },
                data: {
                    status: MailStatus.FAILED,
                },
            });

            const response: BackendSuccessType<string> = {
                status: 200,
                data: id,
            };
            return response;
        },
    );

    return transactionResponse;
}

async function createMail(
    mail: MailInputType,
): Promise<BackendSuccessType<string>> {
    const createdMail = await prisma.mail.create({
        data: mail,
        select: { id: true },
    });

    const response: BackendSuccessType<string> = {
        status: 200,
        data: createdMail.id,
    };
    return response;
}

async function createMailWithPayment(
    mail: MailInputType,
    transactionClient: TransactionClient,
): Promise<void> {
    await transactionClient.mail.create({
        data: mail,
    });
}

function generateMailBody(mailData: MailDataInputType) {
    const body = [
        `Order: ${mailData.orderId}`,
        ``,
        `Dear ${mailData.userEmail},`,
        ``,
        `Your order has been paid successfully. This email contains the receipt of your order.`,
        ``,
        `id : itemName : quantity (n backordered) : unitPrice (${mailData.currency}) : subTotal`,
        `${mailData.items
            .map((item) => {
                return `${item.productId} : ${item.name} : ${item.quantity}${item.quantityBackordered ? ` (${item.quantityBackordered} backordered)` : ``} : ${item.unitPrice / 100} : ${item.total / 100}`;
            })
            .join("\n")}`,
        ``,
        `SubTotal: ${mailData.subTotal / 100}`,
        `VAT: ${mailData.vat / 100}`,
        `Total (VAT): ${mailData.total / 100}`,
        ``,
        `Thank you for your purchase!`,
    ];

    return body.join("\n");
}

export {
    createMail,
    createMailWithPayment,
    failMail,
    findAllPendingMails,
    findAllSentMailsByCustomer,
    findMailById,
    generateMailBody,
    sendMail,
};
