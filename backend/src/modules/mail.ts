import { prisma } from "../database/client.ts";
import { type Mail, MailStatus } from "../generated/prisma/client.ts";
import type { MailDataType, MailInputType } from "../types/inputs.ts";
import type {
    BackendErrorType,
    BackendSuccessType,
} from "../types/responseTypes.ts";

async function findMailById(
    id: string,
): Promise<BackendSuccessType<Mail> | BackendErrorType> {
    try {
        const result = await prisma.mail.findFirst({
            where: { id },
        });

        if (!result) {
            const response: BackendErrorType = {
                status: 404,
                description: `Mail with id: ${id} not found`,
            };
            return response;
        }

        const response: BackendSuccessType<Mail> = {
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

async function findAllSentMailsByCustomer(
    customerEmail: string,
): Promise<BackendSuccessType<Mail[]> | BackendErrorType> {
    try {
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
    } catch (error) {
        console.error(error);
        const response: BackendErrorType = {
            status: 500,
            description: "Database Error",
        };
        return response;
    }
}

async function findAllPendingMails(): Promise<
    BackendSuccessType<Mail[]> | BackendErrorType
> {
    try {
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
    } catch (error) {
        console.error(error);
        const response: BackendErrorType = {
            status: 500,
            description: "Database Error",
        };
        return response;
    }
}

async function createMail(
    mail: MailInputType,
): Promise<BackendSuccessType<string> | BackendErrorType> {
    try {
        const exists = await prisma.mail.findFirst({
            where: { id: mail.id },
        });

        if (exists) {
            const response: BackendErrorType = {
                status: 409,
                description: `Mail with id: ${mail.id} already exists`,
            };
            return response;
        }

        await prisma.mail.create({
            data: mail,
        });

        const response: BackendSuccessType<string> = {
            status: 200,
            data: mail.id,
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

async function createMailWithPayment(
    mail: Omit<MailInputType, "id">,
): Promise<void> {
    await prisma.mail.create({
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
