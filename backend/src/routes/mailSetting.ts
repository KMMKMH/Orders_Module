import { Router } from "express";
import { putFail } from "../controllers/mailSetting.ts";

const router = Router();

router.put("/", putFail);

export default router;
