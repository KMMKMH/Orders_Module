import type { ProductType } from "./data";

export type CartItemType = {
    quantity: number;
    product: ProductType;
};

export type CartType = {
    [item: string]: CartItemType;
} | null;
