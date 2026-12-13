import { useEffect } from "react";
import Header from "./components/Header";
import Product from "./components/Product";
import "./css/Home.css";
import useProducts from "./hooks/useProducts";

function Home() {
    const { error, loading, products, fetchProducts } = useProducts();

    useEffect(() => {
        fetchProducts();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return (
        <section>
            <Header />
            <section className="home page">
                {loading && !products && <h1>Loading...</h1>}
                {error ? (
                    <div>
                        <h1>{error.title}</h1>
                        <h2>{error.description}</h2>
                    </div>
                ) : products ? (
                    products.map((product) => (
                        <Product key={product.id} product={product} />
                    ))
                ) : (
                    <h1>Empty</h1>
                )}
            </section>
        </section>
    );
}

export default Home;
