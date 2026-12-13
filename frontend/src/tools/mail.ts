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
