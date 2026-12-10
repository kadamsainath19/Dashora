import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { useState } from 'react';
import { fallbackImage, productImage } from '../data.js';
import { useCart } from '../context/CartContext.jsx';

export default function ProductCard({ product, index = 0 }) {
  const { addItem, items, changeQuantity } = useCart();
  const [imageFailed, setImageFailed] = useState(false);
  const quantity = items.find((item) => item.id === product.id)?.quantity || 0;

  return (
    <motion.article className="product-card" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(index * 0.025, 0.2) }}>
      <div className="product-image-wrap">
        {product.originalPrice && <span className="discount-tag">{Math.round((1 - product.price / product.originalPrice) * 100)}% off</span>}
        <img
          src={imageFailed ? fallbackImage(product.name) : productImage(product.image)}
          alt={product.name}
          loading="lazy"
          onError={() => setImageFailed(true)}
        />
        {quantity
          ? <div className="quantity-control" aria-label={`${quantity} in cart`}>
              <button type="button" onClick={() => changeQuantity(product.id, -1)} aria-label={`Remove one ${product.name}`}>−</button>
              <span>{quantity}</span>
              <button type="button" onClick={() => changeQuantity(product.id, 1)} aria-label={`Add one ${product.name}`}>+</button>
            </div>
          : <button className="add-button" type="button" onClick={() => addItem(product)} disabled={product.stock === 0} aria-label={product.stock === 0 ? `${product.name} is out of stock` : `Add ${product.name} to cart`}>{product.stock === 0 ? 'SOLD OUT' : <><Plus size={19} /> ADD</>}</button>}
      </div>
      <div className="product-info">
        <h3>{product.name}</h3>
        <p>{product.detail}</p>
        <div className="product-price"><strong>₹{product.price}</strong>{product.originalPrice && <del>₹{product.originalPrice}</del>}</div>
      </div>
    </motion.article>
  );
}
