export class BackendError extends Error {
    public status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

export class PaymentError extends BackendError {
    constructor(status: number, message: string) {
        super(status, message);
    }
}
