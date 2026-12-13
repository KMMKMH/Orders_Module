import type { OrderByIdType, OrderType } from "../types/dataTypes";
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
): Promise<FetchSuccess<string> | FetchError> {
    try {
        const result = await fetch(`${base}/orders`, {
            method: "POST",
            body: JSON.stringify(order),
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (result.status === 200) {
            const jsonResponse: BackendSuccess<string> = await result.json();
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

export async function getOrdersByCustomer(
    email: string,
): Promise<FetchSuccess<OrderType[]> | FetchError> {
    try {
        const result = await fetch(`${base}/orders/customer/${email}`);

        if (result.status === 200) {
            const jsonResponse: BackendSuccess<OrderType[]> =
                await result.json();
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

export async function getOrderById(
    id: string,
): Promise<FetchSuccess<OrderByIdType> | FetchError> {
    try {
        const result = await fetch(`${base}/orders/${id}`);

        if (result.status === 200) {
            const jsonResponse: BackendSuccess<OrderByIdType> =
                await result.json();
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

export async function cancelOrder(
    id: string,
): Promise<FetchSuccess<string> | FetchError> {
    try {
        const result = await fetch(`${base}/orders/${id}`, {
            method: "DELETE",
        });

        if (result.status === 200) {
            const jsonResponse: BackendSuccess<string> = await result.json();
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

export async function payOrder(
    id: string,
    fail: boolean,
): Promise<FetchSuccess<string> | FetchError> {
    try {
        const result = await fetch(`${base}/orders/pay`, {
            method: "POST",
            body: JSON.stringify({
                id,
                fail,
            }),
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (result.status === 200) {
            const jsonResponse: BackendSuccess<string> = await result.json();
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

export async function refundOrder(
    id: string,
    fail: boolean,
): Promise<FetchSuccess<string> | FetchError> {
    try {
        const result = await fetch(`${base}/orders/refund`, {
            method: "POST",
            body: JSON.stringify({
                id,
                fail,
            }),
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (result.status === 200) {
            const jsonResponse: BackendSuccess<string> = await result.json();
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
