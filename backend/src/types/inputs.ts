import type { Currency, Country } from "../generated/prisma/enums.ts";

type ConnectIdType = {
    id: string
}

export type OrderInputType = {
    id: string;
    subTotalMinor: number;
    totalMinor: number;
    currency: Currency;
    country: Country;
    customerId: string;
    couponCode: string | undefined;
    itemsIds: ConnectIdType[];
}
