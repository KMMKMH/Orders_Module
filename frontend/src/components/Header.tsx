import { Link } from "react-router";
import "../css/Header.css";

function Header() {
    return (
        <section className="header">
            <nav>
                <div className="links">
                    <h2>Order</h2>
                    <Link to={"/"}>Home</Link>
                    <Link to={"/cart"}>Cart</Link>
                    <Link to={"/orders"}>Orders</Link>
                    <Link to={"/mail"}>Mail</Link>
                </div>
                <div className="account">
                    <h3>Money: $1000</h3>
                </div>
            </nav>
        </section>
    );
}

export default Header;
