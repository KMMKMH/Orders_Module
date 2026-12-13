import { Link } from "react-router";

function NotFound() {
    return (
        <body>
            <h1>404</h1>
            <h3>
                <Link to="/">Back home</Link>
            </h3>
        </body>
    );
}

export default NotFound;
