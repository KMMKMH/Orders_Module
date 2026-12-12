import { body } from "express-validator";

export const putMailSettingRule = body("fail")
    .isBoolean()
    .withMessage("Fail must be a boolean");
