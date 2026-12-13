import { param } from "express-validator";

export const customerEmailRules = param("customerEmail")
    .isString()
    .notEmpty()
    .isEmail()
    .withMessage("Customer email must be a non empty string");
