import { useSearchParams } from 'react-router';
import Header from '../components/Header';
import "../css/Orders.css"

function Orders() {
    const [searchParams, setSearchParams] = useSearchParams();
    console.log(Object.fromEntries(searchParams));

    return (
        <section>
            <Header />
            <section className='orders page'>
                <section className='panel'>
                    <h2>Orders</h2>
                    <button>Order</button>
                    <button>Order</button>
                    <button>Order</button>
                    <button>Order</button>
                    <button>Order</button>
                </section>
                <section className='details'>
                    <h2>Details</h2>
                    <p>Lorem ipsum dolor sit amet consectetur, adipisicing elit. Modi dolorem minus odio iure dignissimos, consequuntur nemo perspiciatis in dolore ad delectus nihil cum asperiores autem. Atque modi corrupti quisquam qui!</p>
                </section>
            </section>
        </section>
    );
}

export default Orders;