import { Router } from "express";
import { getOrder, postOrder } from "../controllers/orders.ts";

const router = Router();

router.get("/:id", getOrder);
router.post("/", postOrder);

export default router;
