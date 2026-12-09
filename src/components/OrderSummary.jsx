import { useCart } from '../context/CartContext.jsx';

const currency = (amount) => `₹${amount.toLocaleString('en-IN')}`;

export default function OrderSummary({ items, subtotal, compact = false }) {
  const cart = useCart();
  const orderItems = items || cart.items;
  const total = subtotal ?? cart.subtotal;
  return (
    <aside className={`order-summary ${compact ? 'summary-compact' : ''}`}>
      <h2>Order summary <span>{orderItems.reduce((sum, item) => sum + item.quantity, 0)} items</span></h2>
      <div className="summary-products">{orderItems.map((item) => <div className="summary-product" key={item.id}><span>{item.quantity} × {item.name}</span><strong>{currency(item.price * item.quantity)}</strong></div>)}</div>
      <div className="summary-lines"><div><span>Subtotal</span><strong>{currency(total)}</strong></div><div><span>Delivery fee</span><strong className="free-label">FREE</strong></div><div className="summary-total"><span>Total</span><strong>{currency(total)}</strong></div></div>
      <p className="summary-delivery">⚡ Arriving in <b>10 minutes</b>, give or take a happy dance.</p>
    </aside>
  );
}
