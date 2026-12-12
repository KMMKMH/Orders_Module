import { Router } from "express";
import { getMail, getMailsByCustomer, postMail } from "../controllers/mail.ts";
import { validate } from "../middleware/validation.ts";
import {
    customerEmailRules,
    mailIdRules,
    postMailRules,
} from "../validators/mail.ts";

const router = Router();

router.get("/:id", mailIdRules, validate, getMail);
router.get(
    "/customer/:customerEmail",
    customerEmailRules,
    validate,
    getMailsByCustomer,
);
router.post("/", postMailRules, validate, postMail);

export default router;
