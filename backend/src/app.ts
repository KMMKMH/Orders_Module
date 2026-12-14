import "dotenv/config";
import cors from "cors";
import express from "express";
import { env } from "process";
import { prisma } from "./database/client.ts";
import errorMiddleware from "./middleware/error.ts";
import customersRouter from "./routes/customers.ts";
import mailSettingRouter from "./routes/mailSetting.ts";
import mailsRouter from "./routes/mails.ts";
import ordersRouter from "./routes/orders.ts";
import productsRouter from "./routes/products.ts";

const app = express();

const allowedOrigins = [env.FRONTEND_ORIGIN, env.FRONTEND_LOCALHOST_ORIGIN];

app.use(
    cors({
        origin: (origin, callback) => {
            if (!origin) return callback(null, true);

            if (allowedOrigins.includes(origin)) {
                return callback(null, true);
            }

            callback(null, false);
        },
    }),
);
app.use(express.json());
app.use("/products", productsRouter);
app.use("/orders", ordersRouter);
app.use("/customers", customersRouter);
app.use("/mails", mailsRouter);
app.use("/mail-setting", mailSettingRouter);

app.use(errorMiddleware);

async function main() {
    console.log("Connecting to Database...");
    await prisma.$connect();
    console.log("Database Connected, starting server...");
    app.listen(process.env.PORT, (error) => {
        if (error) {
            console.error(error);
            process.exit(1);
        }

        console.log(`Running on port ${process.env.PORT}`);
    });
}

main().catch(async (error) => {
    await prisma.$disconnect();
    console.error(error);
});
