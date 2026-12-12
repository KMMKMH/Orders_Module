import { Router } from "express";
import { getMail, getMailsByCustomer, postMail } from "../controllers/mail.ts";

const router = Router();

router.get("/:id", getMail);
router.get("/customer/:customerEmail", getMailsByCustomer);
router.post("/", postMail);

export default router;
