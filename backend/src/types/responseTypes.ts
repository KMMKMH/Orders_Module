import type {
    Category,
    Country,
    Currency,
    MailStatus,
    OrderStatus,
} from "../generated/prisma/enums.ts";

export type BackendErrorType = {
    type?: "ERROR";
    status: number;
    description: string;
};

export type BackendSuccessType<T> = {
    type?: "SUCCESS";
    status: number;
    data: T;
};

export type PaymentSuccessType = {
    status: number;
    id: string;
};

export type CustomerByEmailtype = {
    discountCoupons: {
        code: string;
        expired: boolean;
        discountPercentage: number;
        category: Category | null;
    }[];
} & {
    id: string;
    email: string;
    name: string;
    balanceMinor: number;
    deliveryCountry: Country;
    orderCurrency: Currency;
    completedOrdersCount: number;
    abandonedOrdersCount: number;
};

export type MailsByCustomerType = {
    id: string;
    customerEmail: string;
    body: string;
    status: MailStatus;
    attempts: number;
    createdAt: Date;
}[];

export type MailByIdType = {
    id: string;
    status: MailStatus;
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
            category: Category | null;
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
        category: Category | null;
        code: string;
        expired: boolean;
        discountPercentage: number;
    } | null;
} & {
    id: string;
    subTotalMinor: number;
    totalMinor: number;
    currency: Currency;
    customerId: string;
    couponCode: string | null;
    status: OrderStatus;
    country: Country;
    createdAt: Date;
    expiresAt: Date;
    paidAt: Date | null;
    refundedAt: Date | null;
};
