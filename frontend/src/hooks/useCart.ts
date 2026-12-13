import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import type { CartItemType, CartType } from "../types/contextTypes";
import type { ProductType } from "../types/dataTypes";

function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error("Cart context is undefined");
    }

    const { cart, setCart } = context;

    function handleAdd(product: ProductType): void {
        setCart((prev) => {
            let item = prev?.[product.id];
            if (!item) {
                item = {
                    quantity: 0,
                    product,
                };
            }

            const currentQuantity = item.quantity;
            if (
                !item.product.allowSellingWhenOutOfStock &&
                currentQuantity === item.product.inStock
            ) {
                return prev;
            }

            const updatedItem: CartItemType = {
                ...item,
                quantity: currentQuantity + 1,
            };
            const next: CartType = { ...prev, [product.id]: updatedItem };
            return next;
        });
    }

    function handleRemove(productId: string): void {
        setCart((prev) => {
            const item = prev?.[productId];
            if (!item) {
                return prev;
            }

            const currentQuantity = item.quantity;
            const next: CartType = { ...prev };
            if (currentQuantity <= 1) {
                delete next[productId];
                return next;
            }

            const updatedItem: CartItemType = {
                ...item,
                quantity: currentQuantity - 1,
            };
            next[productId] = updatedItem;
            return next;
        });
    }

    function handleClearItem(productId: string): void {
        setCart((prev) => {
            const next: CartType = { ...prev };
            delete next[productId];
            return next;
        });
    }

    function handleClear(): void {
        setCart({});
    }

    return {
        cart,
        handleAdd,
        handleRemove,
        handleClearItem,
        handleClear,
    };
}

export default useCart;
