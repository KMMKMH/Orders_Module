import { createBrowserRouter } from "react-router";
import Home from "./Home";
import Cart from "./pages/Cart";
import Mail from "./pages/Mail";
import NotFound from "./pages/NotFound";
import Orders from "./pages/Orders";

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
        Component: NotFound,
    },
]);
