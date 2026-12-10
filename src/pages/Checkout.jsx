import { ArrowLeft, ShieldCheck } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import OrderSummary from '../components/OrderSummary.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useCart } from '../context/CartContext.jsx';
import { createOrder } from '../services/api.js';

export default function Checkout() {
  const { items, subtotal } = useCart();
  const { user } = useAuth();
  const [form, setForm] = useState(() => ({
    name: user?.name || '',
    phone: user?.phone || '',
    address: user?.address || '',
  }));
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  if (!items.length) return <Navigate to="/" replace />;

  const update = (event) => setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  const submit = async (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2) return setError('Please enter your full name.');
    if (!/^[6-9]\d{9}$/.test(form.phone.trim())) return setError('Enter a valid 10-digit Indian mobile number.');
    if (form.address.trim().length < 10) return setError('Please enter a complete delivery address (at least 10 characters).');
    setSubmitting(true);
    setError('');
    try {
      const order = await createOrder({
        customer: { ...form, name: form.name.trim(), phone: form.phone.trim(), address: form.address.trim() },
        items: items.map((item) => ({ productId: item.id, quantity: item.quantity })),
      });
      navigate('/order-confirmation', { state: { order } });
    } catch (orderError) {
      setError(orderError.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="checkout-page">
      <Link to="/" className="back-link"><ArrowLeft size={16} /> Back to shopping</Link>
      <div className="checkout-heading"><span className="eyebrow">ALMOST THERE</span><h1>Make it <em>yours.</em></h1><p>A few details and your demo order is all set.</p></div>
      <div className="checkout-layout">
        <form className="checkout-form" onSubmit={submit} noValidate>
          <div className="form-section-title"><span>01</span><div><h2>Delivery details</h2><p>Where should we bring the good stuff?</p></div></div>
          <label>Full name<input name="name" autoComplete="name" placeholder="e.g. Aanya Sharma" value={form.name} onChange={update} /></label>
          <label>Mobile number<div className="phone-input"><span>🇮🇳 +91</span><input name="phone" type="tel" inputMode="numeric" autoComplete="tel-national" placeholder="10-digit number" value={form.phone} onChange={update} maxLength={10} /></div></label>
          <label>Delivery address<textarea name="address" autoComplete="street-address" rows="3" placeholder="House / flat, street, landmark, area..." value={form.address} onChange={update} /></label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <div className="demo-notice"><ShieldCheck size={18} /><p><strong>Demo checkout, no surprises.</strong><br />Your order is saved in the local API; no payment or real delivery will be initiated.</p></div>
          <button type="submit" className="button button-lime place-order" disabled={submitting}>{submitting ? 'Placing order…' : 'Place demo order'} <span>→</span></button>
        </form>
        <OrderSummary />
      </div>
    </main>
  );
}
