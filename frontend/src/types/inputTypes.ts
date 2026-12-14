import type { CountryEnum, CurrencyEnum } from "./dataTypes";

export type OrderInputType = {
    id: string;
    subTotalMinor: number;
    totalMinor: number;
    currency: CurrencyEnum;
    country: CountryEnum;
    customerId: string;
    couponCode: string | undefined;
    items: OrderItemInputType[];
};

export type OrderItemInputType = {
    quantity: number;
    quantityBackordered?: number;
    currency: CurrencyEnum;
    totalMinor: number;
    productId: string;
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
    name: string;
    currency: CurrencyEnum;
    items: MailItemsType[];
    subTotal: number;
    vat: number;
    total: number;
};
