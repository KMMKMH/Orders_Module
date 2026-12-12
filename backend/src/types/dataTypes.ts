import type { MailStatus } from "../generated/prisma/enums.ts";

export type SentMailDataType = {
    status: MailStatus;
    attempts: number;
};
