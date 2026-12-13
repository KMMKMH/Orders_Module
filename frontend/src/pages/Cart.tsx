import { useEffect, useState } from "react";
import Header from "../components/Header";
import "../css/Cart.css";
import { useNavigate } from "react-router";
import { getCustomer } from "../api/customers";
import { createOrder } from "../api/orders";
import { EUR_VAT, GBP_VAT } from "../constants/vat";
import useCart from "../hooks/useCart";
import type { OrderInputType, OrderItemInputType } from "../types/inputTypes";
import type { DisplayError } from "../types/responseTypes";

function Cart() {
    const navigate = useNavigate();
    const [error, setError] = useState<DisplayError | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [orderId, setOrderId] = useState("");
    const { cart, handleAdd, handleRemove, handleClearItem, handleClear } =
        useCart();

    useEffect(() => {
        setOrderId(crypto.randomUUID());
    }, []);

    async function handleCreateOrder(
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

        if (!cart || Object.keys(cart).length === 0) {
            setError({
                title: "Form Error",
                description: "Cart is empty",
            });
            setLoading(false);
            return;
        }

        const customerResponse = await getCustomer(email);
        if (customerResponse.type === "ERROR") {
            setLoading(false);
            setError({
                title: `Error status: ${customerResponse.status}`,
                description: customerResponse.description,
            });
            return;
        }

        const customer = customerResponse.data;
        const vat = customer.orderCurrency === "GBP" ? GBP_VAT : EUR_VAT;
        const items: OrderItemInputType[] = Object.values(cart).map((item) => {
            const difference = item.quantity - item.product.inStock;
            const quantityBackordered = difference > 0 ? difference : undefined;

            const unitPrice: number | undefined =
                customer.orderCurrency === "GBP"
                    ? item.product.gbpMinor
                    : item.product.eurMinor;
            const totalMinor = unitPrice
                ? unitPrice * item.quantity
                : item.quantity;

            return {
                currency: customer.orderCurrency,
                productId: item.product.id,
                quantity: item.quantity,
                quantityBackordered,
                totalMinor,
            };
        });
        const subTotalMinor = Object.values(cart)
            .map((item) => {
                const unitPrice: number | undefined =
                    customer.orderCurrency === "GBP"
                        ? item.product.gbpMinor
                        : item.product.eurMinor;

                if (!unitPrice) {
                    return item.quantity;
                }

                return unitPrice * item.quantity;
            })
            .reduce((prev, curr) => prev + curr, 0);
        const totalMinor = Math.round(subTotalMinor + subTotalMinor * vat);
        const order: OrderInputType = {
            id: orderId,
            currency: customer.orderCurrency,
            country: customer.deliveryCountry,
            customerId: customer.id,
            couponCode: undefined,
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

        navigate(`/orders?id=${order.id}`);
    }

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
                        action={"/orders"}
                        onSubmit={(event) => {
                            handleCreateOrder(event);
                        }}
                    >
                        <label htmlFor="email">Email address</label>
                        <input
                            required
                            id="email"
                            type="email"
                            name="email"
                            placeholder="account@example.com"
                        />
                        <label htmlFor="coupon">Coupon</label>
                        <select defaultValue={"None"} id="coupon" name="coupon">
                            <option value={undefined}>None</option>
                        </select>
                        <button type="submit">Create Order</button>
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
