import { param } from "express-validator";

export const customerIdRules = param("id")
    .isString()
    .notEmpty()
    .isUUID()
    .withMessage("Customer ID must be a non empty UUID string");
