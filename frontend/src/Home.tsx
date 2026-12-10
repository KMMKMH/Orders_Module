import Header from './components/Header';
import Product from './components/Product';
import './css/Home.css'
import { products } from './Data/productsData';

function Home() {

  return (
    <section>
      <Header />
      <section className='home page'>
        {products ? 
        <>
        {products.map((product) => (
          <Product key={product.id} product={product}/>
        ))}
        </> : <></>}
      </section>
    </section>
  );
}

export default Home;