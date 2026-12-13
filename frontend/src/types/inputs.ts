import type { CountryEnum, CurrencyEnum } from "./data";

type ConnectIdType = {
    id: string;
};

export type OrderInputType = {
    id: string;
    subTotalMinor: number;
    totalMinor: number;
    currency: CurrencyEnum;
    country: CountryEnum;
    customerId: string;
    couponCode: string | undefined;
    itemsIds: ConnectIdType[];
};
