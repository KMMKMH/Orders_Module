import { WORKER_INTERVAL } from "../constants/workerInterval.ts";
import { expireOrders } from "./expire.ts";
import { sendMails } from "./mail.ts";

function sleep(interval: number) {
    return new Promise<void>((resolve) => {
        setTimeout(resolve, interval);
    });
}

async function loop(task: () => Promise<void>): Promise<void> {
    while (true) {
        await task();
        await sleep(WORKER_INTERVAL);
    }
}

async function main() {
    console.log("Worker running");
    await Promise.all([loop(expireOrders), loop(sendMails)]);
}

main().catch(async (error) => {
    console.error(error);
});
