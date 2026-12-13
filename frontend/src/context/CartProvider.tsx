import { useState } from "react";
import type { CartType } from "../types/contextTypes";
import { CartContext } from "./CartContext";

type CartProviderType = {
    children: React.ReactNode;
};

function CartProvider({ children }: CartProviderType) {
    const [cart, setCart] = useState<CartType>(null);

    return (
        <CartContext.Provider value={{ cart, setCart }}>
            {children}
        </CartContext.Provider>
    );
}

export default CartProvider;
