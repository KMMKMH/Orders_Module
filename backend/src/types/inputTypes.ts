import type { Country, Currency } from "../generated/prisma/enums.ts";

export type ConnectIdType = {
    id: string;
};

export type OrderInputType = {
    id: string;
    subTotalMinor: number;
    totalMinor: number;
    currency: Currency;
    country: Country;
    customerId: string;
    couponCode: string | undefined;
    items: OrderItemInputType[];
};

export type OrderItemInputType = {
    quantity: number;
    quantityBackordered?: number;
    currency: Currency;
    totalMinor: number;
    productId: string;
};

export type AdjustmentItemType = {
    quantity: number;
    quantityBackordered: number | null;
    productId: string;
};

export type MailInputType = {
    body: string;
    orderId: string;
    customerEmail: string;
};

export type MailItemsType = {
    productId: string;
    name: string;
    quantity: number;
    quantityBackordered: number | null;
    unitPrice: number;
    total: number;
};

export type MailDataInputType = {
    orderId: string;
    userEmail: string;
    currency: Currency;
    items: MailItemsType[];
    subTotal: number;
    vat: number;
    total: number;
};

export type PaymentInputType = {
    orderId: string;
    customerId: string;
    amount: number;
};

export type RefundInputType = PaymentInputType;

export type PaymentDataInputType = {
    orderId: string;
    fail: boolean;
};

export type RefundDataInputType = PaymentDataInputType;
