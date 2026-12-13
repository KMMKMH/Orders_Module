import { useState } from "react";
import Header from "../components/Header";
import "../css/Cart.css";
import useCart from "../hooks/useCart";
import useOrders from "../hooks/useOrders";

function Cart() {
    const [formError, setFormError] = useState("");
    const { cart, handleAdd, handleRemove, handleClearItem, handleClear } =
        useCart();
    const { error, success, loading, createOrder } = useOrders();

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
                                <th>ID</th>
                                <th>Name</th>
                                <th>Quantity</th>
                            </tr>
                        </thead>
                        {cart ? (
                            <tbody>
                                {Object.entries(cart).map(([id, item]) => {
                                    return (
                                        <tr key={id}>
                                            <td>{id}</td>
                                            <td>{item.product.name}</td>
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
                    <form action={"/orders"}>
                        <label htmlFor="email">Email address</label>
                        <input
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
                        {formError && <h3>{formError}</h3>}
                        {error && (
                            <h3>
                                {error.title} | {error.description}
                            </h3>
                        )}
                        {success && <h3>Order created</h3>}
                    </form>
                </section>
            </section>
        </section>
    );
}

export default Cart;
