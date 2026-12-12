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
    totalMinor: number;
    productId: string;
};

export type AdjustmentItemType = {
    quantity: number;
    productId: string;
};
