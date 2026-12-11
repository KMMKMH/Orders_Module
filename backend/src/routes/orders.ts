import { Router } from "express";
import {
    getOrder,
    getOrdersByCustomer,
    postOrder,
} from "../controllers/orders.ts";

const router = Router();

router.get("/:id", getOrder);
router.get("/:customerId", getOrdersByCustomer);
router.post("/", postOrder);

export default router;
