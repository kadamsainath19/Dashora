import { useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import CartDrawer from './components/CartDrawer.jsx';
import Footer from './components/Footer.jsx';
import Header from './components/Header.jsx';
import Checkout from './pages/Checkout.jsx';
import Home from './pages/Home.jsx';
import OrderConfirmation from './pages/OrderConfirmation.jsx';

export default function App() {
  const [search, setSearch] = useState('');
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <>
      <Header search={search} setSearch={setSearch} onCartOpen={() => setCartOpen(true)} />
      <Routes>
        <Route path="/" element={<Home search={search} setSearch={setSearch} />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-confirmation" element={<OrderConfirmation />} />
        <Route path="*" element={<Home search={search} setSearch={setSearch} />} />
      </Routes>
      <Footer />
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
