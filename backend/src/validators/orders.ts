import { body, param } from "express-validator";

export const orderIdRules = param("id")
    .isString()
    .notEmpty()
    .isUUID()
    .withMessage("Order ID must be a non empty UUID string");

export const customerEmailRules = param("customerEmail")
    .isString()
    .notEmpty()
    .isEmail()
    .withMessage("Customer email must be a non empty string");

export const postOrderRules = [
    body("id")
        .isString()
        .notEmpty()
        .isUUID()
        .withMessage("Order ID must be a non empty UUID string"),
    body("subTotalMinor")
        .isInt({ min: 1 })
        .withMessage("Subtotal must be an int greater than or equal to 1"),
    body("totalMinor")
        .isInt({ min: 1 })
        .withMessage("Total must be an int greater than or equal to 1"),
    body("currency")
        .isString()
        .notEmpty()
        .isIn(["GBP", "EUR"])
        .withMessage("Currency must be either 'GBP' or 'EUR'"),
    body("customerId")
        .isString()
        .notEmpty()
        .isUUID()
        .withMessage("Customer ID must be a non empty UUID string"),
    body("couponCode")
        .optional()
        .isString()
        .notEmpty()
        .withMessage("Coupon code must be a non empty string"),
    body("items")
        .isArray({ min: 1, max: 20 })
        .withMessage("Order items length must be between 1 and 20 inclusive"),
    body("items.*.quantity")
        .isInt({ min: 1 })
        .withMessage("Item quantity must be an int greater than or equal to 1"),
    body("items.*.quantityBackordered")
        .optional()
        .isInt({ min: 1 })
        .withMessage(
            "Backordered quantity must be an int greater than or equal to 1",
        ),
    body("items.*.currency")
        .isString()
        .notEmpty()
        .isIn(["GBP", "EUR"])
        .withMessage("Item currency must be either 'GBP' or 'EUR'"),
    body("items.*.totalMinor")
        .isInt({ min: 1 })
        .withMessage("Item total must be an int greater than or equal to 1"),
    body("items.*.productId")
        .isString()
        .notEmpty()
        .isUUID()
        .withMessage("Item product ID must be a non empty UUID string"),
];

export const paymentOrderRules = [
    body("orderId")
        .isString()
        .notEmpty()
        .isUUID()
        .withMessage("Order ID must be a non empty UUID string"),
    body("fail").isBoolean().withMessage("Fail must be a boolean"),
];
