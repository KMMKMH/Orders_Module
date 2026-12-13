export type CountryEnum = "GB" | "IE";

export type CurrencyEnum = "GBP" | "EUR";

export type CategoryEnum = "FURNITURE" | "ELECTRONICS";

export type OrderStatusEnum =
    | "PENDING"
    | "EXPIRED"
    | "PAYING"
    | "PAID"
    | "REFUNDING"
    | "REFUNDED";

export type MailStatusEnum = "PENDING" | "FAILED" | "SENT";

export type ProductType = {
    id: string;
    name: string;
    shortDescription: string;
    inStock: number;
    allowSellingWhenOutOfStock: boolean;
    category: CategoryEnum | null;
    gbpMinor: number | null;
    eurMinor: number | null;
};

export type OrderType = {
    id: string;
    customerId: string;
    couponCode: string | null;
    status: OrderStatusEnum;
    subTotalMinor: number;
    totalMinor: number;
    currency: CurrencyEnum;
    country: CountryEnum;
    createdAt: Date;
    expiresAt: Date;
    paidAt: Date | null;
    refundedAt: Date | null;
};

export type CustomerByEmailtype = {
    discountCoupons: {
        code: string;
        expired: boolean;
        discountPercentage: number;
        category: CategoryEnum | null;
    }[];
} & {
    id: string;
    email: string;
    name: string;
    balanceMinor: number;
    deliveryCountry: CountryEnum;
    orderCurrency: CurrencyEnum;
    completedOrdersCount: number;
    abandonedOrdersCount: number;
};

export type MailsByCustomerType = {
    id: string;
    customerEmail: string;
    body: string;
    status: MailStatusEnum;
    attempts: number;
    createdAt: Date;
}[];

export type MailByIdType = {
    id: string;
    status: MailStatusEnum;
    customerEmail: string;
    body: string;
    attempts: number;
    createdAt: Date;
};

export type OrderByIdType = {
    items: ({
        product: {
            id: string;
            name: string;
            shortDescription: string;
            inStock: number;
            allowSellingWhenOutOfStock: boolean;
            category: CategoryEnum | null;
            gbpMinor: number | null;
            eurMinor: number | null;
        };
    } & {
        id: string;
        totalMinor: number;
        orderId: string;
        productId: string;
        quantity: number;
        quantityBackordered: number | null;
    })[];
    coupon: {
        category: CategoryEnum | null;
        code: string;
        expired: boolean;
        discountPercentage: number;
    } | null;
} & {
    id: string;
    subTotalMinor: number;
    totalMinor: number;
    currency: CurrencyEnum;
    customerId: string;
    couponCode: string | null;
    status: OrderStatusEnum;
    country: CountryEnum;
    createdAt: Date;
    expiresAt: Date;
    paidAt: Date | null;
    refundedAt: Date | null;
};
