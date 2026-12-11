import { useEffect } from 'react';
import Header from './components/Header';
import Product from './components/Product';
import './css/Home.css'
import { useProducts } from './hooks/useProducts';

function Home() {
  const { loading, products, fetchProducts } = useProducts();

  useEffect(() => {
    fetchProducts()
  }, [])

  return (
    <section>
      <Header />
      <section className='home page'>
        {loading && !products ? (<h1>Loading...</h1>) : (<></>)}
        {products ?
          <>
            {products.map((product) => (
              <Product key={product.id} product={product} />
            ))}
          </> : <h1>Empty</h1>}
      </section>
    </section>
  );
}

export default Home;