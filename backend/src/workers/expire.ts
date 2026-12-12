import { expireOrder, findOrdersToExpire } from "../modules/orders.ts";

export async function expireOrders(): Promise<void> {
    try {
        const now = new Date(Date.now());
        const response = await findOrdersToExpire(now);
        const orders = response.data;

        for (const order of orders) {
            await expireOrder(order.id);
        }
    } catch (error) {
        console.error(`EXPIRE: ${error}`);
    }
}
