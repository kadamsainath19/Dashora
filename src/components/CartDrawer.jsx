import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { fallbackImage, productImage } from '../data.js';
import { useCart } from '../context/CartContext.jsx';

const currency = (amount) => `₹${amount.toLocaleString('en-IN')}`;

export default function CartDrawer({ open, onClose }) {
  const { items, itemCount, subtotal, changeQuantity, removeItem } = useCart();
  return (
    <AnimatePresence>
      {open && <>
        <motion.button className="drawer-backdrop" aria-label="Close cart" onClick={onClose} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
        <motion.aside className="cart-drawer" role="dialog" aria-modal="true" aria-label="Your cart" initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }} transition={{ type: 'tween', duration: 0.28 }}>
          <div className="drawer-header"><div><span className="eyebrow">YOUR BAG</span><h2>Your cart <span>({itemCount})</span></h2></div><button className="icon-button" onClick={onClose} aria-label="Close cart"><X /></button></div>
          {items.length === 0
            ? <div className="empty-cart"><span className="empty-bag"><ShoppingBag size={32} /></span><h3>Your bag is taking a breather</h3><p>Add a few fresh favorites and we’ll be on our way.</p><button className="button button-dark" onClick={onClose}>Explore products</button></div>
            : <>
              <div className="free-delivery-note"><span>✓</span> You’ve unlocked free delivery!</div>
              <div className="drawer-items">{items.map((item) => <div className="drawer-item" key={item.id}>
                <img src={productImage(item.image)} alt="" onError={(event) => { event.currentTarget.src = fallbackImage(item.name); }} />
                <div className="drawer-item-info"><strong>{item.name}</strong><small>{item.detail}</small><b>{currency(item.price * item.quantity)}</b></div>
                <div className="mini-quantity"><button aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)}><Minus size={13} /></button><span>{item.quantity}</span><button aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, 1)}><Plus size={13} /></button></div>
                <button className="remove-item" aria-label={`Remove ${item.name}`} onClick={() => removeItem(item.id)}><Trash2 size={15} /></button>
              </div>)}</div>
              <div className="drawer-checkout"><div className="bill-row"><span>Subtotal · {itemCount} items</span><strong>{currency(subtotal)}</strong></div><div className="bill-row"><span>Delivery</span><strong className="free-label">FREE</strong></div><div className="bill-row bill-total"><span>Total</span><strong>{currency(subtotal)}</strong></div><Link to="/checkout" className="button button-lime checkout-link" onClick={onClose}>Continue to checkout <ArrowRight size={17} /></Link><p className="demo-caption">Demo checkout · No payment required</p></div>
            </>}
        </motion.aside>
      </>}
    </AnimatePresence>
  );
}
