import { useEffect, useMemo, useState } from "react";
import Header from "../components/Header";
import "../css/Cart.css";
import { useNavigate } from "react-router";
import { getCustomer } from "../api/customers";
import { createOrder } from "../api/orders";
import { EUR_VAT, GBP_VAT } from "../constants/vat";
import useCart from "../hooks/useCart";
import { generateUUID } from "../tools/uuis";
import type { CustomerByEmailtype } from "../types/dataTypes";
import type { OrderInputType, OrderItemInputType } from "../types/inputTypes";
import type { DisplayError } from "../types/responseTypes";

function Cart() {
    const navigate = useNavigate();
    const [error, setError] = useState<DisplayError | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [customer, setCustomer] = useState<CustomerByEmailtype | null>(null);
    const [orderId, setOrderId] = useState("");
    const { cart, handleAdd, handleRemove, handleClearItem, handleClear } =
        useCart();

    const uniqueCategories = useMemo((): string[] => {
        if (!cart || Object.keys(cart).length === 0) {
            return [];
        }

        const uniqueCategories = new Set<string>();
        for (const item of Object.values(cart)) {
            if (item.product.category) {
                uniqueCategories.add(item.product.category);
            }
        }

        return Array.from(uniqueCategories);
    }, [cart]);

    async function handleGetCustomer(
        event: React.SubmitEvent<HTMLFormElement>,
    ) {
        event.preventDefault();
        if (loading) {
            return;
        }

        setError(null);
        setLoading(true);

        const formData = new FormData(event.currentTarget);
        const email = String(formData.get("email"));

        const customerResponse = await getCustomer(email);
        if (customerResponse.type === "ERROR") {
            setLoading(false);
            setError({
                title: `Error status: ${customerResponse.status}`,
                description: customerResponse.description,
            });
            return;
        }

        localStorage.setItem("customerEmail", email);
        setCustomer(customerResponse.data);
        setLoading(false);
    }

    async function handleCreateOrder(
        event: React.SubmitEvent<HTMLFormElement>,
    ) {
        event.preventDefault();
        if (loading) {
            return;
        }

        setError(null);
        setLoading(true);

        if (!cart || Object.keys(cart).length === 0) {
            setError({
                title: "Form Error",
                description: "Cart is empty",
            });
            setLoading(false);
            return;
        }

        if (!customer) {
            setLoading(false);
            setError({
                title: "Unexpected Error",
                description: "Customer is null",
            });
            return;
        }

        const formData = new FormData(event.currentTarget);
        const couponCode = String(formData.get("coupon"));
        const coupon = customer.discountCoupons?.find(
            (discountCoupon) => discountCoupon.code === couponCode,
        );

        const vat = customer.orderCurrency === "GBP" ? GBP_VAT : EUR_VAT;
        const items: OrderItemInputType[] = Object.values(cart).map((item) => {
            const difference = item.quantity - item.product.inStock;
            const quantityBackordered = difference > 0 ? difference : undefined;

            const discountCondition =
                coupon &&
                (!coupon.category || item.product.category === coupon.category);
            const discountPercentage = discountCondition
                ? coupon.discountPercentage / 100
                : 0;

            const unitPrice =
                (customer.orderCurrency === "GBP"
                    ? item.product.gbpMinor
                    : item.product.eurMinor) ?? 1;

            const discountAmount = Math.round(
                unitPrice * item.quantity * discountPercentage,
            );
            const totalMinor = unitPrice * item.quantity - discountAmount;

            const currency = item.product.gbpMinor
                ? item.product.eurMinor
                    ? customer.orderCurrency
                    : "GBP"
                : "EUR";

            return {
                productId: item.product.id,
                quantity: item.quantity,
                quantityBackordered,
                totalMinor,
                currency,
            };
        });
        const subTotalMinor = items
            .map((item) => {
                return item.totalMinor;
            })
            .reduce((prev, curr) => prev + curr, 0);
        const totalMinor = Math.round(subTotalMinor + subTotalMinor * vat);
        const order: OrderInputType = {
            id: orderId,
            currency: customer.orderCurrency,
            country: customer.deliveryCountry,
            customerId: customer.id,
            couponCode: coupon?.code,
            subTotalMinor,
            totalMinor,
            items,
        };

        const orderResponse = await createOrder(order);

        setLoading(false);
        if (orderResponse.type === "ERROR") {
            setError({
                title: `Error status: ${orderResponse.status}`,
                description: orderResponse.description,
            });
            return;
        }

        handleClear();
        navigate(`/orders`);
    }

    useEffect(() => {
        setOrderId(generateUUID());
        const email = localStorage.getItem("customerEmail");
        const submitBtn: HTMLButtonElement | null =
            document.querySelector("#submitBtn");
        if (email && submitBtn) {
            submitBtn.click();
        }
    }, []);

    return (
        <section>
            <Header />
            <section className="cart page">
                <section className="details">
                    <h1>Cart</h1>
                    <button
                        type={"button"}
                        className="clear-cart"
                        onClick={handleClear}
                    >
                        Clear Cart
                    </button>
                    <table>
                        <thead>
                            <tr>
                                <th>Name</th>
                                <th>Description</th>
                                <th>Unit Price</th>
                                <th>Quantity</th>
                            </tr>
                        </thead>
                        {cart ? (
                            <tbody>
                                {Object.entries(cart).map(([id, item]) => {
                                    return (
                                        <tr key={id}>
                                            <td>{item.product.name}</td>
                                            <td>
                                                {item.product.shortDescription}
                                            </td>
                                            <td>
                                                {item.product.eurMinor
                                                    ? `EUR: ${item.product.eurMinor / 100} | `
                                                    : ""}
                                                {item.product.gbpMinor
                                                    ? `GBP: ${item.product.gbpMinor / 100}`
                                                    : ""}
                                            </td>
                                            <td>
                                                <button
                                                    type={"button"}
                                                    onClick={() =>
                                                        handleRemove(id)
                                                    }
                                                >
                                                    -
                                                </button>{" "}
                                                {item.quantity}{" "}
                                                <button
                                                    type={"button"}
                                                    onClick={() =>
                                                        handleAdd(item.product)
                                                    }
                                                >
                                                    +
                                                </button>{" "}
                                                <button
                                                    id="remove-btn"
                                                    type={"button"}
                                                    onClick={() =>
                                                        handleClearItem(id)
                                                    }
                                                >
                                                    Remove
                                                </button>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        ) : (
                            <tbody></tbody>
                        )}
                    </table>
                </section>
                <section className="panel">
                    <form
                        onSubmit={
                            customer ? handleCreateOrder : handleGetCustomer
                        }
                    >
                        <label htmlFor="email">Email address</label>
                        <input
                            required
                            id="email"
                            type="email"
                            name="email"
                            defaultValue={
                                localStorage.getItem("customerEmail") ??
                                undefined
                            }
                            placeholder="account@example.com"
                        />
                        {customer && (
                            <>
                                <label htmlFor="coupon">Coupon</label>
                                <select
                                    defaultValue={"None"}
                                    id="coupon"
                                    name="coupon"
                                >
                                    <option key={"None"} value={undefined}>
                                        None
                                    </option>
                                    {customer.discountCoupons?.map((coupon) => {
                                        const categoryCondition =
                                            !coupon.category ||
                                            uniqueCategories.includes(
                                                coupon.category,
                                            );

                                        if (
                                            !coupon.expired &&
                                            categoryCondition
                                        ) {
                                            return (
                                                <option
                                                    key={coupon.code}
                                                    value={coupon.code}
                                                >
                                                    {coupon.code} |{" "}
                                                    {coupon.category ?? "ALL"} |{" "}
                                                    {coupon.discountPercentage}%
                                                </option>
                                            );
                                        }

                                        return false;
                                    })}
                                </select>
                            </>
                        )}
                        <button id="submitBtn" type="submit">
                            {customer ? "Create Order" : "Submit Email"}
                        </button>
                        {loading && <h3>Loading...</h3>}
                        {error && (
                            <h3>
                                {error.title} | {error.description}
                            </h3>
                        )}
                    </form>
                </section>
            </section>
        </section>
    );
}

export default Cart;
