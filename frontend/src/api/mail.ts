import type {
    BackendError,
    BackendSuccess,
    FetchError,
    FetchSuccess,
} from "../types/responseTypes";

const base = import.meta.env.VITE_BACKEND_BASE;

export async function createMail(
    body: string,
    customerEmail: string,
): Promise<FetchSuccess<string> | FetchError> {
    try {
        const result = await fetch(`${base}/mails`, {
            method: "POST",
            body: JSON.stringify({
                body,
                customerEmail,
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
