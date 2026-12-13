import { useEffect, useState } from "react";
import Header from "../components/Header";
import "../css/Orders.css";
import { getCustomer } from "../api/customers";
import {
    cancelOrder,
    getOrderById,
    getOrdersByCustomer,
    payOrder,
    refundOrder,
} from "../api/orders";
import { EUR_VAT, GBP_VAT } from "../constants/vat";
import type {
    CustomerByEmailtype,
    OrderByIdType,
    OrderType,
} from "../types/dataTypes";
import type { DisplayError } from "../types/responseTypes";

function Orders() {
    const [error, setError] = useState<DisplayError | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [orders, setOrders] = useState<OrderType[] | null>(null);
    const [detailsError, setDetailsError] = useState<DisplayError | null>(null);
    const [actionLoading, setActionLoading] = useState<boolean>(false);
    const [detailsLoading, setDetailsLoading] = useState<boolean>(false);
    const [customer, setCustomer] = useState<CustomerByEmailtype | null>(null);
    const [order, setOrder] = useState<OrderByIdType | null>(null);

    async function hanldeGetOrdersByEmail(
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

        const ordersResponse = await getOrdersByCustomer(email);
        if (ordersResponse.type === "ERROR") {
            setLoading(false);
            setError({
                title: `Error status: ${ordersResponse.status}`,
                description: ordersResponse.description,
            });
            return;
        }

        localStorage.setItem("customerEmail", email);
        setOrders(ordersResponse.data);
        setLoading(false);
        handleGetOrder(ordersResponse.data[0].id);
        hanldeGetCustomer(email);
    }

    async function hanldeGetCustomer(email: string) {
        setError(null);
        setLoading(true);

        const customerResponse = await getCustomer(email);
        if (customerResponse.type === "ERROR") {
            setLoading(false);
            setError({
                title: `Error status: ${customerResponse.status}`,
                description: customerResponse.description,
            });
            return;
        }

        setCustomer(customerResponse.data);
        setLoading(false);
    }

    async function handleGetOrder(id: string) {
        if (detailsLoading) {
            return;
        }

        setDetailsError(null);
        setDetailsLoading(true);

        const orderResponse = await getOrderById(id);
        if (orderResponse.type === "ERROR") {
            setDetailsLoading(false);
            setDetailsError({
                title: `Error status: ${orderResponse.status}`,
                description: orderResponse.description,
            });
            return;
        }

        setOrder(orderResponse.data);
        setDetailsLoading(false);
    }

    async function hanldeCancelOrder(id: string) {
        if (detailsLoading || actionLoading) {
            return;
        }

        const sure = await confirm(
            "Are you sure you want to cancel the order?",
        );

        if (!sure) {
            return;
        }

        setDetailsError(null);
        setActionLoading(true);

        const orderResponse = await cancelOrder(id);
        if (orderResponse.type === "ERROR") {
            setActionLoading(false);
            setDetailsError({
                title: `Error status: ${orderResponse.status}`,
                description: orderResponse.description,
            });
            return;
        }

        setActionLoading(false);
        const email = localStorage.getItem("customerEmail");
        const submitBtn: HTMLButtonElement | null =
            document.querySelector("#submitBtn");
        if (email && submitBtn) {
            submitBtn.click();
        }
    }

    async function hanldePayOrder(id: string) {
        if (detailsLoading || actionLoading) {
            return;
        }

        const sure = await confirm("Are you sure you want to pay?");

        if (!sure) {
            return;
        }

        const fail = await confirm("Fail payment?");

        setDetailsError(null);
        setActionLoading(true);

        const orderResponse = await payOrder(id, fail);
        if (orderResponse.type === "ERROR") {
            setActionLoading(false);
            setDetailsError({
                title: `Error status: ${orderResponse.status}`,
                description: orderResponse.description,
            });
            return;
        }

        setActionLoading(false);
        const email = localStorage.getItem("customerEmail");
        const submitBtn: HTMLButtonElement | null =
            document.querySelector("#submitBtn");
        if (email && submitBtn) {
            submitBtn.click();
        }
    }

    async function hanldeRefundOrder(id: string) {
        if (detailsLoading || actionLoading) {
            return;
        }

        const sure = await confirm("Are you sure you want to refund?");

        if (!sure) {
            return;
        }

        const fail = await confirm("Fail refund?");

        setDetailsError(null);
        setActionLoading(true);

        const orderResponse = await refundOrder(id, fail);
        if (orderResponse.type === "ERROR") {
            setActionLoading(false);
            setDetailsError({
                title: `Error status: ${orderResponse.status}`,
                description: orderResponse.description,
            });
            return;
        }

        setActionLoading(false);
        const email = localStorage.getItem("customerEmail");
        const submitBtn: HTMLButtonElement | null =
            document.querySelector("#submitBtn");
        if (email && submitBtn) {
            submitBtn.click();
        }
    }

    useEffect(() => {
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
            <section className="orders page">
                <section className="panel">
                    <h2>Orders</h2>
                    <form onSubmit={hanldeGetOrdersByEmail}>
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
                        <button id="submitBtn" type={"submit"}>
                            Submit Email
                        </button>
                    </form>

                    <div className="balance">
                        <strong>Balance:</strong>
                        {customer ? (
                            <strong>
                                {customer.balanceMinor / 100}{" "}
                                {customer.orderCurrency}
                            </strong>
                        ) : (
                            <strong>No data</strong>
                        )}
                    </div>
                    <div className="spacer"></div>
                    {loading && <h3>Loading...</h3>}
                    {error && (
                        <h3>
                            {error.title} | {error.description}
                        </h3>
                    )}
                    {orders?.map((orderMap) => {
                        const date = new Date(orderMap.createdAt);
                        return (
                            <button
                                key={orderMap.id}
                                type="button"
                                onClick={() => {
                                    handleGetOrder(orderMap.id);
                                }}
                                disabled={orderMap.id === order?.id}
                                className="order"
                            >
                                <h3>{date.toLocaleString()}</h3>
                                <h4>{`${orderMap.id} | ${orderMap.status}`}</h4>
                            </button>
                        );
                    })}
                    {(!orders || orders.length === 0) && <h3>Empty</h3>}
                </section>
                <section className="details">
                    <h2>Details</h2>
                    {detailsLoading && <h3>Loading...</h3>}
                    {detailsError && (
                        <h3>
                            {detailsError.title} | {detailsError.description}
                        </h3>
                    )}
                    {order && (
                        <div>
                            <h3>{`Order: ${order.id}`}</h3>
                            <h4>
                                {order.status === "PENDING"
                                    ? `EXPIRES: ${new Date(order.expiresAt).toLocaleString()}`
                                    : order.status === "EXPIRED"
                                      ? " | Just a reference"
                                      : order.status === "PAID"
                                        ? `PAID: at ${new Date(order.paidAt ?? 0).toLocaleString()}`
                                        : order.status === "REFUNDED"
                                          ? `REFUNDED: at ${new Date(order.refundedAt ?? 0).toLocaleString()}`
                                          : order.status}
                            </h4>
                            <table>
                                <thead>
                                    <tr>
                                        <th>Name</th>
                                        <th>Description</th>
                                        <th>Unit Price ({order.currency})</th>
                                        <th>Quantity</th>
                                        {order.coupon && <th>Coupon</th>}
                                        <th>Total</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {order.items.map((item) => {
                                        return (
                                            <tr key={item.id}>
                                                <td>{item.product.name}</td>
                                                <td>
                                                    {
                                                        item.product
                                                            .shortDescription
                                                    }
                                                </td>
                                                <td>
                                                    {order.currency === "EUR"
                                                        ? (item.product
                                                              .eurMinor ?? 0) /
                                                          100
                                                        : (item.product
                                                              .gbpMinor ?? 0) /
                                                          100}
                                                </td>
                                                <td>
                                                    {item.quantity}
                                                    {item.quantityBackordered
                                                        ? ` (Backordered: ${item.quantityBackordered})`
                                                        : ""}
                                                </td>
                                                {order.coupon && (
                                                    <td>
                                                        {!order.coupon
                                                            .category ||
                                                        order.coupon
                                                            .category ===
                                                            item.product
                                                                .category
                                                            ? `${order.coupon.code} | ${order.coupon.discountPercentage}%`
                                                            : "-"}
                                                    </td>
                                                )}
                                                <td>{item.totalMinor / 100}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                            <h3>
                                Subtotal: {order.subTotalMinor / 100}{" "}
                                {order.currency}
                            </h3>
                            <h3>
                                VAT (
                                {(order.currency === "EUR"
                                    ? EUR_VAT
                                    : GBP_VAT) * 100}
                                %):{" "}
                                {Math.round(
                                    order.subTotalMinor *
                                        (order.currency === "EUR"
                                            ? EUR_VAT
                                            : GBP_VAT),
                                ) / 100}{" "}
                                {order.currency}
                            </h3>
                            <h3>
                                Total: {order.totalMinor / 100} {order.currency}
                            </h3>
                            <section className="order-actions">
                                {order.status === "PENDING" && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                hanldeCancelOrder(order.id);
                                            }}
                                        >
                                            Cancel Order
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                hanldePayOrder(order.id);
                                            }}
                                        >
                                            Pay
                                        </button>
                                    </>
                                )}
                                {order.status === "PAID" && (
                                    <>
                                        <button
                                            type="button"
                                            onClick={() => {}}
                                        >
                                            Resend Mail
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                hanldeRefundOrder(order.id);
                                            }}
                                        >
                                            Refund
                                        </button>
                                    </>
                                )}
                            </section>
                        </div>
                    )}
                </section>
            </section>
        </section>
    );
}

export default Orders;
