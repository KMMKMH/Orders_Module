import "../css/Product.css"
import useCart from "../hooks/useCart";
import type { ProductType } from "../types/data";

type ProductComponentType = {
    product: ProductType,
}

function Product({ product }: ProductComponentType) {
    const { cart, handleAdd, handleRemove, handleClearItem } = useCart();

    return (
        <div className="product">
            <h3>{product.name}</h3>
            <h5>{product.shortDescription}</h5>
            <h5>{product.inStock}</h5>
            <h5>{product.eurMinor === undefined ? "No eur" : product.eurMinor / 100} | {product.gbpMinor === undefined ? "No gbp" : product.gbpMinor / 100}</h5>
            <div className="actions">
                <button onClick={() => handleRemove(product)}>-</button>
                <span>{cart?.[product.id] ?? 0}</span>
                <button onClick={() => handleAdd(product)}>+</button>
                <button onClick={() => handleClearItem(product)}>Clear</button>
            </div>
        </div>
    );
}

export default Product;