export type ProductType = {
    id: string;
    name: string;
    shortDescription: string;
    inStock: number;
    allowSellingWhenOutOfStock: boolean;
    category: "furniture" | "electronics" | null;
    gbpMinor?: number;
    eurMinor?: number;
}