export type BackendErrorType = {
    type?: "ERROR";
    status: number;
    description: string;
};

export type BackendSuccessType<T> = {
    type?: "SUCCESS";
    status: number;
    data: T;
};

export type PaymentSuccessType = {
    status: number;
    id: string;
};
