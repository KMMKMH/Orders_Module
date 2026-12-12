import { failMail, findAllPendingMails, sendMail } from "../modules/mail.ts";
import { findFail } from "../modules/mailSetting.ts";
import { MailError } from "../utils/errors.ts";

export async function sendMails(): Promise<void> {
    try {
        const response = await findAllPendingMails();
        const mails = response.data;
        const fail = await findFail();

        for (const mail of mails) {
            await sendMail(mail.id, fail.data);
        }
    } catch (error) {
        console.error(`MAIL: ${error}`);
        if (error instanceof MailError) {
            try {
                await failMail(error.mailId);
            } catch (failError) {
                console.error(`failMail error: ${failError}`);
            }
        }
    }
}
