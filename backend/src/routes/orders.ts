import { Router } from "express";
import {
    deleteOrder,
    getOrder,
    getOrdersByCustomer,
    postOrder,
} from "../controllers/orders.ts";

const router = Router();

router.get("/:id", getOrder);
router.get("/customer/:customerId", getOrdersByCustomer);
router.post("/", postOrder);
router.delete("/:id", deleteOrder);

export default router;
