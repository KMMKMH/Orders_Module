import { useState } from "react";
import { getProducts } from "../api/products";
import type { ProductType } from "../types/dataTypes";
import type { DisplayError } from "../types/responseTypes";

function useProducts() {
    const [products, setProducts] = useState<ProductType[] | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<DisplayError | null>(null);

    async function fetchProducts(): Promise<void> {
        setError(null);
        setLoading(true);
        const result = await getProducts();

        if (result.type === "SUCCESS") {
            setProducts(result.data);
        } else {
            setError({
                title: `Error status: ${result.status}`,
                description: result.description,
            });
        }

        setLoading(false);
    }

    return {
        error,
        loading,
        products,
        fetchProducts,
    };
}

export default useProducts;
