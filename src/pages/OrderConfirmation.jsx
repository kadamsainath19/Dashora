import { Check, Clock3, MapPin, PackageCheck } from 'lucide-react';
import { useEffect } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { fallbackImage, productImage } from '../data.js';
import { useCart } from '../context/CartContext.jsx';

const currency = (amount) => `₹${amount.toLocaleString('en-IN')}`;

export default function OrderConfirmation() {
  const { state } = useLocation();
  const { clearCart } = useCart();
  const order = state?.order;

  useEffect(() => {
    if (order) clearCart();
  }, [clearCart, order]);

  if (!order) return <Navigate to="/" replace />;

  return (
    <main className="confirmation-page">
      <section className="confirmation-card">
        <div className="success-mark"><Check size={32} strokeWidth={2.5} /></div>
        <span className="eyebrow">THAT WAS QUICK</span>
        <h1>Order <em>in motion.</em></h1>
        <p className="confirmation-intro">Thanks, {order.customer.name.split(' ')[0]}! Your neighbourhood goodies are getting ready.</p>
        <div className="order-id"><span>DEMO ORDER ID</span><strong>{order.id}</strong></div>
        <div className="eta-card"><span className="eta-icon"><Clock3 size={22} /></span><div><small>ESTIMATED ARRIVAL</small><strong>About 10 minutes</strong></div><span className="eta-sparkle">⚡</span></div>
        <div className="confirmation-address"><MapPin size={17} /><div><small>DELIVERING TO</small><strong>{order.customer.address}</strong></div></div>
        <div className="confirmation-items"><h2><PackageCheck size={18} /> Your order <span>{order.items.reduce((sum, item) => sum + item.quantity, 0)} items</span></h2>
          {order.items.map((item) => <div className="confirmation-item" key={item.id}><img src={productImage(item.image)} alt="" onError={(event) => { event.currentTarget.src = fallbackImage(item.name); }} /><span>{item.quantity} × {item.name}</span><strong>{currency(item.price * item.quantity)}</strong></div>)}
          <div className="confirmation-total"><span>Total paid</span><strong>{currency(order.subtotal)}</strong></div>
        </div>
        <div className="demo-warning">This is a demo order. No payment or delivery has been initiated.</div>
        <Link to="/" className="button button-dark confirmation-home">Back to Dashora <span>→</span></Link>
      </section>
    </main>
  );
}
