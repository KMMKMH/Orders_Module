import { Router } from "express";
import { putFail } from "../controllers/mailSetting.ts";
import { validate } from "../middleware/validation.ts";
import { putMailSettingRule } from "../validators/mailSetting.ts";

const router = Router();

router.put("/", putMailSettingRule, validate, putFail);

export default router;
