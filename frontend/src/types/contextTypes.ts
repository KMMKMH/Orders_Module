import type { ProductType } from "./dataTypes";

export type CartItemType = {
    quantity: number;
    product: ProductType;
};

export type CartType = {
    [item: string]: CartItemType;
} | null;
