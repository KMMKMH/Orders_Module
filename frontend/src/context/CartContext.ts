import { createContext } from "react";
import type { CartType } from "../types/contextTypes";

export type CartContextType = {
    cart: CartType;
    setCart: React.Dispatch<React.SetStateAction<CartType>>;
};

export const CartContext = createContext<CartContextType | null>(null);
