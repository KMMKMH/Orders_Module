import { useState } from "react";
import type { OrderInputType } from "../types/inputs";
import type { BackendError, DisplayError } from "../types/responseTypes";

function useOrders() {
    const base = import.meta.env.VITE_BACKEND_BASE;
    const [loading, setLoading] = useState<boolean>(false);
    const [success, setSuccess] = useState<boolean>(false);
    const [error, setError] = useState<DisplayError | null>(null);

    async function createOrder(order: OrderInputType): Promise<void> {
        setError(null);
        setLoading(true);
        try {
            const result = await fetch(`${base}/orders`, {
                method: "POST",
                body: JSON.stringify(order),
                headers: {
                    "Content-Type": "application/json",
                },
            });

            if (result.status === 200) {
                setSuccess(true);
                setTimeout(() => {
                    setSuccess(false);
                }, 2000);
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
        success,
        loading,
        createOrder,
    };
}

export default useOrders;
