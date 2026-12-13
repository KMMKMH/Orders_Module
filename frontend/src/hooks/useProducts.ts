import { useState } from "react";
import type { ProductType } from "../types/dataTypes";
import type {
    BackendError,
    BackendSuccess,
    DisplayError,
} from "../types/responseTypes";

function useProducts() {
    const base = import.meta.env.VITE_BACKEND_BASE;
    const [products, setProducts] = useState<ProductType[] | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<DisplayError | null>(null);

    async function fetchProducts(): Promise<void> {
        setError(null);
        setLoading(true);
        try {
            const result = await fetch(`${base}/products`);

            if (result.status === 200) {
                const jsonResponse: BackendSuccess<ProductType[]> =
                    await result.json();
                setProducts(jsonResponse.data);
            } else {
                const jsonResponse: BackendError = await result.json();
                setError({
                    title: `Backend Error, status: ${jsonResponse.status}`,
                    description: jsonResponse.description,
                });
            }
        } catch (error) {
            console.error(error);

            setError({
                title: "Connection Error",
                description:
                    "Failed to connect to the backend. Please check the console for the error",
            });
        } finally {
            setLoading(false);
        }
    }

    return {
        error,
        loading,
        products,
        fetchProducts,
    };
}

export default useProducts;
