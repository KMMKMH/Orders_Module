import "dotenv/config";
import express from "express";
import { prisma } from "./config/database.ts";

const app = express();


async function main() {
    console.log("Connecting to Database...");
    await prisma.$connect();
    console.log("Database Connected, starting server...");
    app.listen(process.env.PORT, (error) => {
        if (error) {
            console.error(error);
            process.exit(1);
        }

        console.log("Running on port 3000");
    });
}

main();