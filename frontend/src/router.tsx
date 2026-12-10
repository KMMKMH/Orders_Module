import { createBrowserRouter } from "react-router";
import Home from "./Home";
import NotFound from "./pages/NotFound";
import Cart from "./pages/Cart";

export const router = createBrowserRouter([
    {
        path: "/",
        Component: Home,
    },
    {
        path: "/cart",
        Component: Cart,
    },
    {
        path: "*",
        Component: NotFound
    }
])