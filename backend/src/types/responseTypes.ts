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
    status: 200;
    id: string;
};

export type PaymentFailureType = {
    status: 500 | 409;
    description: string;
};
