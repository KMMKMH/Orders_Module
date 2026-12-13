import type { OrderType } from "../types/dataTypes";
import type { OrderInputType } from "../types/inputTypes";
import type {
    BackendError,
    BackendSuccess,
    FetchError,
    FetchSuccess,
} from "../types/responseTypes";

const base = import.meta.env.VITE_BACKEND_BASE;

export async function createOrder(
    order: OrderInputType,
): Promise<FetchSuccess<OrderType> | FetchError> {
    try {
        const result = await fetch(`${base}/orders`, {
            method: "POST",
            body: JSON.stringify(order),
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (result.status === 200) {
            const jsonResponse: BackendSuccess<OrderType> = await result.json();
            return {
                type: "SUCCESS",
                status: 200,
                data: jsonResponse.data,
            };
        } else {
            const jsonResponse: BackendError = await result.json();
            return {
                type: "ERROR",
                status: jsonResponse.status,
                description: jsonResponse.description,
            };
        }
    } catch (error) {
        console.error(error);
        return {
            type: "ERROR",
            status: 504,
            description: "Connection Error",
        };
    }
}
