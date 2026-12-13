import type { MailDataInputType } from "../types/inputTypes";

export function generateMailBody(mailData: MailDataInputType) {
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
