import type { MailsByCustomerType } from "../types/dataTypes";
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

export async function getMails(
    email: string,
): Promise<FetchSuccess<MailsByCustomerType[]> | FetchError> {
    try {
        const result = await fetch(`${base}/mails/customer/${email}`);

        if (result.status === 200) {
            const jsonResponse: BackendSuccess<MailsByCustomerType[]> =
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

export async function updateFailMail(
    fail: boolean,
): Promise<FetchSuccess<boolean> | FetchError> {
    try {
        const result = await fetch(`${base}/mail-setting`, {
            method: "PUT",
            body: JSON.stringify({
                fail,
            }),
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (result.status === 200) {
            const jsonResponse: BackendSuccess<boolean> = await result.json();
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

export async function getFailMailStatus(): Promise<
    FetchSuccess<boolean> | FetchError
> {
    try {
        const result = await fetch(`${base}/mail-setting`);

        if (result.status === 200) {
            const jsonResponse: BackendSuccess<boolean> = await result.json();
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
