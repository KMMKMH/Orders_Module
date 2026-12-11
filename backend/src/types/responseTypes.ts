export type BackendErrorType = {
    status: number;
    description: string;
}

export type BackendSuccessType<T> = {
    status: number;
    data: T;
}