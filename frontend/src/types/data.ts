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

export type PaymentStatusEnum = "PENDING" | "FAILED" | "PAID" | "REFUNDED";

export type MailStatusEnum = "PENDING" | "FAILED" | "SENT";

export type CustomerType = {
    id: string;
    name: string;
    email: string;
    deliveryCountry: CountryEnum;
    orderCurrency: CurrencyEnum;
    completedOrdersCount: number;
    abandonedOrdersCount: number;
    discountCoupons: DiscountCouponType[] | undefined;
    orders: OrderType[] | undefined;
    mails: MailType[] | undefined;
};

export type DiscountCouponType = {
    code: string;
    expired: boolean;
    discountPercentage: number;
    category: CategoryEnum;
    customers: CustomerType[] | undefined;
    orders: OrderType[] | undefined;
};

export type ProductType = {
    id: string;
    name: string;
    shortDescription: string;
    inStock: number;
    allowSellingWhenOutOfStock: boolean;
    category: CategoryEnum;
    gbpMinor?: number;
    eurMinor?: number;
};

export type OrderType = {
    id: string;
    customer: CustomerType | undefined;
    customerId: string;
    coupon: DiscountCouponType | undefined;
    couponCode: string;
    status: OrderStatusEnum;
    subTotalMinor: number;
    totalMinor: number;
    currency: CurrencyEnum;
    country: CountryEnum;
    items: OrderItemType[] | undefined;
    mails: MailType[] | undefined;
    payments: PaymentServiceType[] | undefined;
    createdAt: Date;
    expiresAt: Date;
    paidAt: Date | null;
    refundedAt: Date | null;
};

type OrderItemType = {
    id: string;
    order: OrderType | undefined;
    orderId: string;
    product: ProductType | undefined;
    productId: string;
    quantity: number;
    totalMinor: number;
};

export type MailType = {
    id: string;
    status: MailStatusEnum;
    order: OrderType | undefined;
    orderId: string;
    customer: CustomerType | undefined;
    customerId: string;
    body: string;
    attempts: number;
    createdAt: Date;
};

export type MailSettingType = {
    id: number;
    fail: boolean;
};

export type PaymentServiceType = {
    id: string;
    status: PaymentStatusEnum;
    order: OrderType | undefined;
    orderId: string;
    createdAt: Date;
};
