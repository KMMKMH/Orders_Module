import "dotenv/config";
import express from "express";

const app = express();

app.listen(process.env.PORT, (error) => {
    if (error) {
        console.error(error);
        process.exit(1);
    }

    console.log("Running on port 3000");
})