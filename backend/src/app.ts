import "dotenv/config";
import express from "express";
import { prisma } from "./database/client.ts";
import productsRoute from "./routes/products.ts";

const app = express();

app.use("/products", productsRoute);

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

main();