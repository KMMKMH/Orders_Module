import Header from '../components/Header';
import "../css/Cart.css"
import useCart from '../hooks/useCart';

function Cart() {
  const { cart, handleAdd, handleRemove, handleClearItem, handleClear } = useCart();

  return (
    <section>
      <Header />
      <section className='cart page'>
        <section className='details'>
          <h1>Cart</h1>
          <button className="clear-cart" onClick={handleClear}>Clear Cart</button>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Quantity</th>
              </tr>
            </thead>
            {cart ? (
              <tbody>
                {Object.entries(cart).map(([id, item]) => {
                  return (
                    <tr key={id}>
                      <td>{id}</td>
                      <td>{item.product.name}</td>
                      <td><button onClick={() => handleRemove(id)}>-</button> {item.quantity} <button onClick={() => handleAdd(item.product)}>+</button> <button onClick={() => handleClearItem(id)}>Remove</button></td>
                    </tr>
                  );
                })}
              </tbody>
            ) : (<tbody></tbody>)}
          </table>
        </section>
        <section className='panel'>
          <form action={"/orders"}>
            <label htmlFor='email'>Email address</label>
            <input id='email' type='email' name='email' placeholder='account@example.com' />
            <label htmlFor='coupon'>Coupon</label>
            <select defaultValue={"None"} id='coupon' name="coupon">
              <option value={"None"}>None</option>
              <option value={"1"}>1</option>
              <option value={"2"}>2</option>
            </select>
            <button type='submit'>Create Order</button>
          </form>
        </section>
      </section>
    </section>
  );
}

export default Cart;