export type BackendError = {
    type: "ERROR";
    status: number;
    description: string;
}

export type BackendSuccess<T> = {
    type: "SUCCESS";
    status: number;
    data: T;
}