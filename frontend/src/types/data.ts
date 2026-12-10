export type ProductType = {
    id: string;
    name: string;
    shortDescription: string;
    inStock: number;
    allowSellingWhenOutOfStock: boolean;
    category: "furniture" | "electronics" | null;
    priceList: PiceListType;
}

export type PiceListType = {
    gbpMinor?: number;
    eurMinor?: number;
}