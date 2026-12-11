import { useEffect, useState } from 'react';
import Header from './components/Header';
import Product from './components/Product';
import './css/Home.css'
import type { ProductType } from './types/data';

function Home() {
  const base = import.meta.env.VITE_BACKEND_BASE;
  const [products, setProducts] = useState<ProductType[] | null>(null);

  async function fetchProducts() {
    const result = await fetch(`${base}/products`);

    if (result.status === 200) {
      const jsonResponse: ProductType[] = await result.json();
      console.log(jsonResponse)
      setProducts(jsonResponse)
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchProducts()
  }, [])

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