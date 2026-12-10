import type { ProductType } from "../types/data";

export const products: ProductType[] = [
    {
        id: "1",
        name: "Table",
        shortDescription: "A table",
        inStock: 10,
        allowSellingWhenOutOfStock: false,
        category: "furniture",
        priceList: {
            gbpMinor: 100,
        },
    },
    {
        id: "2",
        name: "Desktop",
        shortDescription: "HP Desktop, Core I7, RTX 5060",
        inStock: 10,
        allowSellingWhenOutOfStock: false,
        category: "electronics",
        priceList: {
            gbpMinor: 500,
            eurMinor: 1000
        },
    },
    {
        id: "3",
        name: "Mouse",
        shortDescription: "Ryzen Mouse",
        inStock: 10,
        allowSellingWhenOutOfStock: false,
        category: "electronics",
        priceList: {
            gbpMinor: 20,
            eurMinor: 50
        },
    }
]