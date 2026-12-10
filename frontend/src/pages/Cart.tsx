import Header from '../components/Header';
import "../css/Cart.css"

function Cart() {

  return (
    <section>
      <Header />
      <section className='cart page'>
        <section className='details'>
          <h1>Cart</h1>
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