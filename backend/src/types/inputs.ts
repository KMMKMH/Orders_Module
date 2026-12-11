import type { Currency, Country } from "../generated/prisma/enums.ts";

type IdObject = {
    id: string
}

export type OrderInput = {
    id: string;
    subTotalMinor: number;
    totalMinor: number;
    currency: Currency;
    country: Country;
    customerId: string;
    couponCode: string | undefined;
    itemsIds: IdObject[];
}
