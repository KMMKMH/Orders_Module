import { useState } from "react";
import { CartContext } from "./CartContext";
import type { CartType } from "../types/context";

type CartProviderType = {
    children: React.ReactNode;
}

function CartProvider({children}: CartProviderType) {
    const [cart, setCart] = useState<CartType>(null);

    return (
        <CartContext.Provider value={{cart, setCart}}>
            {children}
        </CartContext.Provider>
    );
}

export default CartProvider;