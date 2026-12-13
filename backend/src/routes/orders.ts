import { Router } from "express";
import {
    deleteOrder,
    getOrder,
    getOrdersByCustomer,
    postOrder,
    postOrderPayment,
    postOrderRefund,
} from "../controllers/orders.ts";
import { validate } from "../middleware/validation.ts";
import {
    customerEmailRules,
    orderIdRules,
    paymentOrderRules,
    postOrderRules,
} from "../validators/orders.ts";

const router = Router();

router.get("/:id", orderIdRules, validate, getOrder);
router.get(
    "/customer/:customerEmail",
    customerEmailRules,
    validate,
    getOrdersByCustomer,
);
router.post("/", postOrderRules, validate, postOrder);
router.post("/pay", paymentOrderRules, validate, postOrderPayment);
router.post("/refund", paymentOrderRules, validate, postOrderRefund);
router.delete("/:id", orderIdRules, validate, deleteOrder);

export default router;
