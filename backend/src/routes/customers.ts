import { Router } from "express";
import { getCustomer } from "../controllers/customers.ts";

const router = Router();

router.get("/:id", getCustomer);

export default router;
