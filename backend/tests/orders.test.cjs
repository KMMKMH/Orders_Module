const database = {
    order: {
        delete: jest.fn(),
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
    },
    orderItem: { deleteMany: jest.fn(), createMany: jest.fn() },
    product: { update: jest.fn() },
    customer: { update: jest.fn() },
    paymentService: { create: jest.fn(), update: jest.fn() },
    discountCoupon: { update: jest.fn() },
    mail: { create: jest.fn() },
};

jest.mock("../src/database/client.ts", () => ({
    atomic: (transaction) => transaction(database),
}));
jest.mock("../src/generated/prisma/client.ts", () =>
    require("../src/generated/prisma/enums.ts"),
);

const {
    cancelOrder,
    createOrder,
    payOrder,
    refundOrder,
    expireOrder,
} = require("../src/modules/orders.ts");

const item = {
    productId: "chair",
    product: { name: "Chair", gbpMinor: 1000, eurMinor: 1200 },
    quantity: 3,
    quantityBackordered: 1,
    currency: "GBP",
    totalMinor: 3000,
};

const order = {
    id: "order-1",
    customerId: "customer-1",
    customer: { name: "Alice", email: "alice@example.com" },
    currency: "GBP",
    country: "GB",
    subTotalMinor: 3000,
    totalMinor: 3600,
    items: [item],
};

test("Rejects an item in a different currency without getting to reserving stock", async () => {
    await expect(createOrder({ ...order, currency: "EUR" })).rejects.toThrow(
        "Product and order currencies do not match",
    );
    expect(database.product.update).not.toHaveBeenCalled();
});

test("Rejects an order when reserving stock would make it negative", async () => {
    database.product.update.mockResolvedValueOnce({ inStock: -1 });

    await expect(createOrder(order)).rejects.toThrow("Insufficient stock");
    expect(database.product.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { inStock: { increment: -2 } } }),
    );
});

test("Cannot pay an order that is not PENDING", async () => {
    database.order.findUnique.mockResolvedValueOnce(null);

    await expect(payOrder({ id: order.id, fail: false })).rejects.toThrow(
        "cannot be paid",
    );
    expect(database.order.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: order.id, status: "PENDING" } }),
    );
    expect(database.customer.update).not.toHaveBeenCalled();
});

test("Payment deducts the VAT total from balance and creates a PENDING mail", async () => {
    database.order.findUnique.mockResolvedValueOnce(order);
    database.paymentService.create.mockResolvedValueOnce({ id: "payment-1" });
    await payOrder({ id: order.id, fail: false });

    expect(database.customer.update).toHaveBeenCalledWith({
        where: { id: order.customerId },
        data: { balanceMinor: { increment: -3600 } },
    });
    expect(database.mail.create).toHaveBeenCalledWith({
        data: {
            customerEmail: order.customer.email,
            body: expect.stringContaining("Total (VAT): 36"),
        },
    });
    expect(database.order.update).toHaveBeenLastCalledWith({
        where: { id: order.id },
        data: { status: "PAID" },
    });
});

test("Refund returns the VAT total to balance and releases only reserved stock", async () => {
    database.order.findUnique.mockResolvedValueOnce(order);
    database.paymentService.update.mockResolvedValueOnce({ id: "payment-1" });
    database.product.update.mockResolvedValueOnce({ inStock: 2 });
    await refundOrder({ id: order.id, fail: false });

    expect(database.customer.update).toHaveBeenCalledWith({
        where: { id: order.customerId },
        data: { balanceMinor: { increment: 3600 } },
    });
    expect(database.product.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { inStock: { increment: 2 } } }),
    );
    expect(database.order.update).toHaveBeenLastCalledWith({
        where: { id: order.id },
        data: expect.objectContaining({ status: "REFUNDED" }),
    });
});

test("Expire returns the coupon and releases only reserved stock", async () => {
    database.order.findUnique.mockResolvedValueOnce({
        ...order,
        couponCode: "SAVE",
    });
    database.product.update.mockResolvedValueOnce({ inStock: 2 });
    await expireOrder(order.id);

    expect(database.discountCoupon.update).toHaveBeenCalledWith({
        where: { code: "SAVE" },
        data: { customers: { connect: { id: order.customerId } } },
    });
    expect(database.product.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { inStock: { increment: 2 } } }),
    );
    expect(database.order.update).toHaveBeenCalledWith({
        where: { id: order.id },
        data: { status: "EXPIRED" },
    });
});

test("A new order reserves its coupon, reserves stock and stays PENDING for ten minutes", async () => {
    database.product.update.mockResolvedValueOnce({ inStock: 0 });
    await createOrder({ ...order, couponCode: "SAVE" });
    const { data } = database.order.create.mock.calls[0][0];

    expect(data.status).toBe("PENDING");
    expect(database.discountCoupon.update).toHaveBeenCalledWith({
        where: { code: "SAVE" },
        data: { customers: { disconnect: { id: order.customerId } } },
    });
    expect(database.product.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { inStock: { increment: -2 } } }),
    );
    expect(data.expiresAt.getTime() - data.createdAt.getTime()).toBe(600000);
});

test("Cancelling a PENDING order returns the coupon, releases stock and removes its items", async () => {
    database.order.findUnique.mockResolvedValueOnce({
        ...order,
        couponCode: "SAVE",
    });
    database.product.update.mockResolvedValueOnce({ inStock: 2 });
    await cancelOrder(order.id);

    expect(database.order.findUnique).toHaveBeenCalledWith(
        expect.objectContaining({ where: { id: order.id, status: "PENDING" } }),
    );
    expect(database.discountCoupon.update).toHaveBeenCalledWith({
        where: { code: "SAVE" },
        data: { customers: { connect: { id: order.customerId } } },
    });
    expect(database.product.update).toHaveBeenCalledWith(
        expect.objectContaining({ data: { inStock: { increment: 2 } } }),
    );
    expect(database.orderItem.deleteMany).toHaveBeenCalledWith({
        where: { orderId: order.id },
    });
    expect(database.order.delete).toHaveBeenCalledWith({
        where: { id: order.id },
    });
});

test("A failed payment neither charges the customer nor creates a PENDING mail", async () => {
    database.order.findUnique.mockResolvedValueOnce(order);
    const log = jest.spyOn(console, "error").mockImplementation(() => {});

    try {
        await expect(payOrder({ id: order.id, fail: true })).rejects.toThrow(
            "Failed to complete payment transaction",
        );
    } finally {
        log.mockRestore();
    }

    expect(database.customer.update).not.toHaveBeenCalled();
    expect(database.paymentService.create).not.toHaveBeenCalled();
    expect(database.mail.create).not.toHaveBeenCalled();
});

test("A failed refund neither refunds the customer nor releases stock", async () => {
    database.order.findUnique.mockResolvedValueOnce(order);
    const log = jest.spyOn(console, "error").mockImplementation(() => {});

    try {
        await expect(refundOrder({ id: order.id, fail: true })).rejects.toThrow(
            "Failed to complete refund transaction",
        );
    } finally {
        log.mockRestore();
    }

    expect(database.customer.update).not.toHaveBeenCalled();
    expect(database.paymentService.update).not.toHaveBeenCalled();
    expect(database.product.update).not.toHaveBeenCalled();
});
