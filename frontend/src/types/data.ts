type Country = "GB" | "IE";

type Currency = "GBP" | "EUR";

type Category = "FURNITURE" | "ELECTRONICS";

type OrderStatus = "PENDING" | "EXPIRED" | "PAYING" | "PAID" | "REFUNDING" | "REFUNDED";

type PaymentStatus = "PENDING" | "FAILED" | "PAID" | "REFUNDED";

type MailStatus = "PENDING" | "FAILED" | "SENT";

export type CustomerType = {
    id: string;
    name: string;
    email: string;
    deliveryCountry: Country;
    orderCurrency: Currency;
    completedOrdersCount: number;
    abandonedOrdersCount: number;
    discountCoupons: DiscountCouponType[] | undefined;
    orders: OrderType[] | undefined;
    mails: MailType[] | undefined;
}

export type DiscountCouponType = {
    code: string;
    expired: boolean;
    discountPercentage: number,
    category: Category;
    customers: CustomerType[] | undefined;
    orders: OrderType[] | undefined;
}

export type ProductType = {
    id: string;
    name: string;
    shortDescription: string;
    inStock: number;
    allowSellingWhenOutOfStock: boolean;
    category: Category;
    gbpMinor?: number;
    eurMinor?: number;
}

export type OrderType = {
    id: string;
    customer: CustomerType | undefined;
    customerId: string;
    coupon: DiscountCouponType | undefined;
    couponCode: string;
    status: OrderStatus;
    subTotalMinor: number;
    totalMinor: number;
    currency: Currency;
    country: Country;
    items: OrderItemType[] | undefined;
    mails: MailType[] | undefined;
    payments: PaymentServiceType[] | undefined;
    createdAt: Date;
    expiresAt: Date;
    paidAt: Date | null;
    refundedAt: Date | null;
}

type OrderItemType = {
    id: string;
    order: OrderType | undefined;
    orderId: string;
    product: ProductType | undefined;
    productId: string;
    quantity: number;
    totalMinor: number;
}

export type MailType = {
    id: string;
    status: MailStatus;
    order: OrderType | undefined;
    orderId: string;
    customer: CustomerType | undefined;
    customerId: string;
    body: string;
    attempts: number;
    createdAt: Date;
}

export type MailSettingType = {
    id: number;
    fail: boolean;
}

export type PaymentServiceType = {
    id: string;
    status: PaymentStatus;
    order: OrderType | undefined;
    orderId: string;
    createdAt: Date;
}