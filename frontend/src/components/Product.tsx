import "../css/Product.css";
import useCart from "../hooks/useCart";
import type { ProductType } from "../types/data";

type ProductComponentType = {
    product: ProductType;
};

function Product({ product }: ProductComponentType) {
    const { cart, handleAdd, handleRemove, handleClearItem } = useCart();

    return (
        <div className="product">
            <h3>{product.name}</h3>
            <h5>{product.shortDescription}</h5>
            <h5>Stock: {product.inStock}</h5>
            <h5>
                EUR:{" "}
                {product.eurMinor === undefined
                    ? "NaN"
                    : product.eurMinor / 100}{" "}
                | GBP:{" "}
                {product.gbpMinor === undefined
                    ? "NaN"
                    : product.gbpMinor / 100}
            </h5>
            <div className="actions">
                <button
                    type={"button"}
                    onClick={() => handleRemove(product.id)}
                >
                    -
                </button>
                <span>{cart?.[product.id]?.quantity ?? 0}</span>
                <button type={"button"} onClick={() => handleAdd(product)}>
                    +
                </button>
                <button
                    type={"button"}
                    onClick={() => handleClearItem(product.id)}
                >
                    Clear
                </button>
            </div>
        </div>
    );
}

export default Product;
