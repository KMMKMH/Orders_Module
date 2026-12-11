import { useState } from "react";
import type { ProductType } from "../types/data";

function useProducts() {
    const base = import.meta.env.VITE_BACKEND_BASE;
    const [products, setProducts] = useState<ProductType[] | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<null>(null);


    async function fetchProducts() {
        setError(null);
        setLoading(true);
        try {
            const result = await fetch(`${base}/products`);

            if (result.status === 200) {
                const jsonResponse: ProductType[] = await result.json();
                console.log(jsonResponse)
                setProducts(jsonResponse)
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false);
        }
    }

    return {
        error,
        loading,
        products,
        fetchProducts,
    }
}

export {
    useProducts
}