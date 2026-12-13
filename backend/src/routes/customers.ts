import { Router } from "express";
import { getCustomer } from "../controllers/customers.ts";
import { validate } from "../middleware/validation.ts";
import { customerEmailRules } from "../validators/customers.ts";

const router = Router();

router.get("/:customerEmail", customerEmailRules, validate, getCustomer);

export default router;
