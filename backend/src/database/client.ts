import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { Prisma, PrismaClient } from "../generated/prisma/client.ts";
import { BackendError } from "../utils/errors.ts";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
    throw new Error("DATABASE_URL not found in env");
}

const adapter = new PrismaPg({
    connectionString: connectionString,
});

export const prisma = new PrismaClient({ adapter });

export async function atomic<T>(
    transaction: (transactionClient: Prisma.TransactionClient) => Promise<T>,
): Promise<T> {
    for (let attempt = 0; attempt < 4; attempt++) {
        try {
            return await prisma.$transaction(transaction, {
                isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
            });
        } catch (error) {
            if (
                !(error instanceof Prisma.PrismaClientKnownRequestError) ||
                error.code !== "P2034"
            ) {
                throw new BackendError(500, "Atomic Transaction Error");
            }

            //Generate a random time interval to prevent another conflict in case of more than 2 connections
            await new Promise((resolve) =>
                setTimeout(resolve, 20 * (attempt + 1) + Math.random() * 30),
            );
        }
    }

    throw new BackendError(500, "Retries exhausted. Please try again later");
}
