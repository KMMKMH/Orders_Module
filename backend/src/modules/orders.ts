import { prisma } from "../database/client.ts";
import { OrderStatus, type Order } from "../generated/prisma/client.ts";
import type { OrderCreateInput } from "../generated/prisma/models.ts";
import type { OrderInputType } from "../types/inputs.ts";
import type { BackendErrorType, BackendSuccessType } from "../types/responseTypes.ts";

async function findOrderById(id: string): Promise<BackendSuccessType<Order> | BackendErrorType> {
    try {
        const result = await prisma.order.findFirst({
            where: { id }
        });

        if (!result) {
            const response: BackendErrorType = {
                status: 404,
                description: `Order with id: ${id} not found`,
            }
            return response;
        }

        const response: BackendSuccessType<Order> = {
            status: 200,
            data: result,
        }
        return response;
    } catch (error) {
        console.error(error);
        const response: BackendErrorType = {
            status: 500,
            description: "Database Error",
        }
        return response;
    }
}

async function createOrder(order: OrderInputType): Promise<BackendSuccessType<string> | BackendErrorType> {
    try {
        const exists = await prisma.order.findFirst({
            where: { id: order.id }
        });

        if (exists) {
            const response: BackendErrorType = {
                status: 409,
                description: `Order with id: ${order.id} already exists`,
            }
            return response;
        }

        const now = Date.now();
        const createdAt = new Date(now);
        // Add 10 minutes to now
        const expiresAt = new Date(now + 10 * 60 * 1000);
        const couponConnect = order.couponCode ? { code: order.couponCode } : undefined;
        const result: OrderCreateInput = {
            id: order.id,
            subTotalMinor: order.subTotalMinor,
            totalMinor: order.totalMinor,
            currency: order.currency,
            country: order.country,
            status: OrderStatus.PENDING,
            createdAt,
            expiresAt,
            customer: {
                connect: { id: order.customerId }
            },
            items: {
                connect: order.itemsIds
            },
            coupon: {
                connect: couponConnect
            }
        }

        await prisma.order.create({
            data: result
        })

        const response: BackendSuccessType<string> = {
            status: 200,
            data: order.id,
        }
        return response;
    } catch (error) {
        console.error(error);
        const response: BackendErrorType = {
            status: 500,
            description: "Database Error",
        }
        return response;
    }
}

export {
    findOrderById,
    createOrder,
}