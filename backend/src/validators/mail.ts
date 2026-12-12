import { body, param } from "express-validator";

export const mailIdRules = param("id")
    .isString()
    .notEmpty()
    .isUUID()
    .withMessage("Mail ID must be a non empty UUID string");

export const customerEmailRules = param("customerEmail")
    .isString()
    .notEmpty()
    .isEmail()
    .withMessage("Customer email must be a non empty string");

export const postMailRules = [
    body("body")
        .isString()
        .notEmpty()
        .withMessage("Body must be a non empty string"),
    body("orderId")
        .isString()
        .notEmpty()
        .isUUID()
        .withMessage("Order ID must be a non empty UUID string"),
    body("customerEmail")
        .isString()
        .notEmpty()
        .isEmail()
        .withMessage("Customer email must be a non empty string"),
];
