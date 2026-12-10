import { useContext } from "react";
import { CartContext } from "../context/CartContext";
import type { ProductType } from "../types/data";
import type { CartType } from "../types/context";

function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error("Cart context is undefined");
    }

    const {cart, setCart} = context;

    function handleAdd(product: ProductType): void {
        setCart((prev) => {
            const current = prev?.[product.id] ?? 0;

            if (current === product.inStock) {
                return prev;
            }

            const next: CartType = { ...prev, [product.id]: current + 1 };
            return next;
        });
    }

    function handleRemove(product: ProductType): void {
        setCart((prev) => {
            const current = prev?.[product.id] ?? 0;
            const next: CartType = { ...prev };

            if (current <= 1) {
                delete next[product.id]
                return next;   
            }

            next[product.id] = current - 1;
            return next;
        });
    }

    function handleClearItem(product: ProductType): void {
        setCart((prev) => {
            const next: CartType = { ...prev };
            delete next[product.id]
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