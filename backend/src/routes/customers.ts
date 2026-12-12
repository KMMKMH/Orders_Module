import { Router } from "express";
import { getCustomer } from "../controllers/customers.ts";
import { validate } from "../middleware/validation.ts";
import { customerIdRules } from "../validators/customers.ts";

const router = Router();

router.get("/:id", customerIdRules, validate, getCustomer);

export default router;
