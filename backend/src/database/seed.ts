import "dotenv/config";
import { Category, Country, Currency } from "../generated/prisma/enums.ts";
import type {
    CustomerCreateInput,
    DiscountCouponCreateInput,
    ProductCreateInput,
} from "../generated/prisma/models.ts";
import { prisma } from "./client.ts";

async function main() {
    const customers: CustomerCreateInput[] = [
        {
            id: "alice",
            name: "Alice Morgan",
            email: "alice@example.com",
            balanceMinor: 1000000,
            deliveryCountry: Country.GB,
            orderCurrency: Currency.GBP,
        },
        {
            id: "ciaran",
            name: "Ciaran Kelly",
            email: "ciaran@example.com",
            balanceMinor: 1000000,
            deliveryCountry: Country.IE,
            orderCurrency: Currency.EUR,
        },
    ];
    for (const customer of customers) {
        await prisma.customer.upsert({
            where: { email: customer.email },
            create: customer,
            update: {},
        });
    }

    const products: ProductCreateInput[] = [
        {
            id: "chair",
            name: "Office chair",
            shortDescription: "Adjustable fabric office chair.",
            category: Category.FURNITURE,
            inStock: 8,
            gbpMinor: 12999,
            eurMinor: 14999,
        },
        {
            id: "desk",
            name: "Writing desk",
            shortDescription: "Compact wooden work surface.",
            category: Category.FURNITURE,
            inStock: 3,
            gbpMinor: 15900,
            eurMinor: 18500,
        },
        {
            id: "monitor",
            name: "24-inch monitor",
            shortDescription: "Full HD desktop display.",
            category: Category.ELECTRONICS,
            inStock: 5,
            gbpMinor: 11999,
            eurMinor: 13999,
        },
        {
            id: "keyboard",
            name: "Wireless keyboard",
            shortDescription: "One remaining unit for stock testing.",
            category: Category.ELECTRONICS,
            inStock: 1,
            gbpMinor: 3499,
            eurMinor: 3999,
        },
        {
            id: "headphones",
            name: "Headphones",
            shortDescription: "Backorders accepted.",
            category: Category.ELECTRONICS,
            inStock: 0,
            allowSellingWhenOutOfStock: true,
            gbpMinor: 4999,
            eurMinor: 5999,
        },
        {
            id: "notebook",
            name: "Notebook",
            shortDescription: "Uncategorised everyday stationery.",
            category: null,
            inStock: 20,
            gbpMinor: 499,
            eurMinor: 599,
        },
        {
            id: "lamp",
            name: "Desk lamp",
            shortDescription: "Currently only priced in GBP.",
            category: Category.ELECTRONICS,
            inStock: 4,
            gbpMinor: 2499,
            eurMinor: null,
        },
        {
            id: "shelf",
            name: "Wall shelf",
            shortDescription: "Currently unavailable.",
            category: Category.FURNITURE,
            inStock: 0,
            gbpMinor: 2999,
            eurMinor: 3499,
        },
    ];
    for (const product of products) {
        await prisma.product.upsert({
            where: { id: product.id },
            create: product,
            update: {},
        });
    }

    const coupons: DiscountCouponCreateInput[] = [
        { code: "WELCOME10", discountPercentage: 10, category: null },
        {
            code: "TECH15",
            discountPercentage: 15,
            category: Category.ELECTRONICS,
        },
        {
            code: "HOME20",
            discountPercentage: 20,
            category: Category.FURNITURE,
        },
        {
            code: "OLD25",
            discountPercentage: 25,
            category: null,
            expired: true,
        },
    ];

    const customerIds = customers.map((customer) => ({ id: customer.id }));
    for (const coupon of coupons) {
        await prisma.discountCoupon.upsert({
            where: { code: coupon.code },
            create: { ...coupon, customers: { connect: customerIds } },
            update: {},
        });
    }

    await prisma.mailSetting.upsert({
        where: { id: 1 },
        create: { id: 1 },
        update: {},
    });

    console.log(
        "Seeding completed.\nCustomers: alice@example.com, ciaran@example.com",
    );
}

main()
    .catch((error) => {
        console.error(error);
        process.exitCode = 1;
    })
    .finally(() => prisma.$disconnect());
