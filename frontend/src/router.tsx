import { createBrowserRouter } from "react-router";
import Home from "./Home";
import NotFound from "./pages/NotFound";
import Cart from "./pages/Cart";
import Orders from "./pages/Orders";
import Mail from "./pages/Mail";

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
        path: "/orders",
        Component: Orders,
    },
    {
        path: "/mail",
        Component: Mail,
    },
    {
        path: "*",
        Component: NotFound
    }
])