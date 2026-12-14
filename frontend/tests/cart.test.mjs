import assert from "node:assert/strict";
import { after, test } from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const vite = await createServer({
    configFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
});
after(() => vite.close());

const { CartContext } = await vite.ssrLoadModule("/src/context/CartContext.ts");
const { default: useCart } = await vite.ssrLoadModule("/src/hooks/useCart.ts");
const { generateMailBody } = await vite.ssrLoadModule("/src/tools/mail.ts");
const { createOrder, payOrder } =
    await vite.ssrLoadModule("/src/api/orders.ts");

const chair = { id: "chair", inStock: 1, allowSellingWhenOutOfStock: false };

function setupCart() {
    let actions;
    const context = {
        cart: null,
        setCart(update) {
            context.cart = update(context.cart);
        },
    };

    function CartTest() {
        actions = useCart();
        return null;
    }

    renderToStaticMarkup(
        createElement(
            CartContext.Provider,
            { value: context },
            createElement(CartTest),
        ),
    );
    return { context, actions };
}

test("Stops at available stock when backorders are disabled", () => {
    const { context, actions } = setupCart();

    actions.handleAdd(chair);
    actions.handleAdd(chair);

    assert.equal(context.cart.chair.quantity, 1);
});

test("Allows adding beyond stock when backorders are enabled", () => {
    const { context, actions } = setupCart();

    actions.handleAdd({
        ...chair,
        inStock: 0,
        allowSellingWhenOutOfStock: true,
    });

    assert.equal(context.cart.chair.quantity, 1);
});

test("Removes an item leaving other items untouched", () => {
    const { context, actions } = setupCart();

    actions.handleAdd(chair);
    actions.handleAdd({ ...chair, id: "desk" });
    actions.handleRemove(chair.id);

    assert.equal(context.cart.chair, undefined);
    assert.equal(context.cart.desk.quantity, 1);
});

test("Keeps one line per item on addition and removes one item per subtraction", () => {
    const { context, actions } = setupCart();
    const desk = { id: "desk", inStock: 5, allowSellingWhenOutOfStock: false };

    actions.handleAdd(desk);
    actions.handleAdd(desk);

    assert.equal(context.cart.desk.quantity, 2);

    actions.handleRemove(desk.id);

    assert.equal(context.cart.desk.quantity, 1);
});

test("Returns the server's currency error when checkout is rejected", async (t) => {
    const description = "Product and order currencies do not match";
    const request = t.mock.method(globalThis, "fetch", async () =>
        Response.json({ status: 400, description }, { status: 400 }),
    );

    const result = await createOrder({
        currency: "EUR",
        items: [{ productId: "lamp", currency: "GBP" }],
    });
    const body = JSON.parse(request.mock.calls[0].arguments[1].body);

    assert.equal(body.currency, "EUR");
    assert.equal(body.items[0].currency, "GBP");
    assert.deepEqual(result, { type: "ERROR", status: 400, description });
});

test("Reports a connection error without retrying on payment response loss", async (t) => {
    t.mock.method(console, "error", () => {});
    const request = t.mock.method(globalThis, "fetch", async () => {
        throw new TypeError("Connection lost");
    });

    const result = await payOrder("order-1", false);

    assert.equal(request.mock.callCount(), 1);
    assert.deepEqual(result, {
        type: "ERROR",
        status: 504,
        description: "Connection Error",
    });
});

test("Shows backorders and converts minor euro units to euros on a resent mail", () => {
    const body = generateMailBody({
        orderId: "order-1",
        name: "Ciaran",
        currency: "EUR",
        items: [
            {
                productId: "desk",
                name: "Desk",
                quantity: 2,
                quantityBackordered: 1,
                unitPrice: 1299,
                total: 2598,
            },
        ],
        subTotal: 2598,
        vat: 598,
        total: 3196,
    });

    assert.ok(body.includes("unitPrice (EUR)"));
    assert.ok(body.includes("Desk : 2 (1 backordered) : 12.99 : 25.98"));
    assert.ok(body.includes("VAT: 5.98"));
    assert.ok(body.includes("Total (VAT): 31.96"));
});
