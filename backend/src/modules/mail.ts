import { prisma } from "../database/client.ts";
import { type Mail, MailStatus } from "../generated/prisma/client.ts";
import type { TransactionClient } from "../generated/prisma/internal/prismaNamespace.ts";
import type { MailDataType, MailInputType } from "../types/inputs.ts";
import type { BackendSuccessType } from "../types/responseTypes.ts";
import { BackendError } from "../utils/errors.ts";

async function findMailById(id: string): Promise<BackendSuccessType<Mail>> {
    const result = await prisma.mail.findUnique({
        where: { id },
    });

    if (!result) {
        throw new BackendError(404, `Mail with id: ${id} not found`);
    }

    const response: BackendSuccessType<Mail> = {
        status: 200,
        data: result,
    };
    return response;
}

async function findAllSentMailsByCustomer(
    customerEmail: string,
): Promise<BackendSuccessType<Mail[]>> {
    const result = await prisma.mail.findMany({
        where: {
            customerEmail,
            status: MailStatus.SENT,
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    const response: BackendSuccessType<Mail[]> = {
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

function generateMailBody(mailData: MailDataType) {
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
                return `${item.productId} : ${item.name} : ${item.quantity}${item.quantityBackordered ? ` (${item.quantityBackordered} backordered)` : ``} : ${item.unitPrice} : ${item.total}`;
            })
            .join("\n")}`,
        ``,
        `SubTotal: ${mailData.subTotal}`,
        `VAT: ${mailData.vat}`,
        `Total (VAT): ${mailData.total}`,
        ``,
        `Thank you for your purchase!`,
    ];

    return body.join("\n");
}

export {
    createMail,
    createMailWithPayment,
    findAllPendingMails,
    findAllSentMailsByCustomer,
    findMailById,
    generateMailBody,
};
