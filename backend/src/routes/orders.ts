import { Router } from "express";
import {
    deleteOrder,
    getOrder,
    getOrdersByCustomer,
    postOrder,
    postOrderPayment,
    postOrderRefund,
} from "../controllers/orders.ts";

const router = Router();

router.get("/:id", getOrder);
router.get("/customer/:customerId", getOrdersByCustomer);
router.post("/", postOrder);
router.post("/pay", postOrderPayment);
router.post("/refund", postOrderRefund);
router.delete("/:id", deleteOrder);

export default router;
