export type BackendError = {
    status: number;
    description: string;
}

export type BackendSuccess<T> = {
    status: number;
    data: T;
}