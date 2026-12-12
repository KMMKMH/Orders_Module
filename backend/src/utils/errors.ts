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

export class MailError extends BackendError {
    public mailId: string;

    constructor(status: number, mailId: string, message: string) {
        super(status, message);
        this.mailId = mailId;
    }
}
