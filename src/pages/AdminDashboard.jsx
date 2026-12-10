import { useEffect, useState } from 'react';
import { ArrowLeft, Boxes, ClipboardList, PackagePlus, Pencil, Plus, RefreshCw, ShieldAlert, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  adjustInventory, createProduct, deactivateProduct, getOrders, getProducts, updateOrderStatus, updateProduct,
} from '../services/api.js';

const blankProduct = {
  name: '', detail: '', category: 'Fruits', price: '', originalPrice: '', image: '', stock: '0',
};
const statuses = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
const currency = (amount) => `₹${Number(amount).toLocaleString('en-IN')}`;

export default function AdminDashboard() {
  const [entered, setEntered] = useState(false);
  const [section, setSection] = useState('catalogue');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [productForm, setProductForm] = useState(blankProduct);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  const refresh = async () => {
    setLoading(true);
    setError('');
    try {
      const [catalogue, orderList] = await Promise.all([getProducts(true), getOrders()]);
      setProducts(catalogue);
      setOrders(orderList);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (entered) refresh();
  }, [entered]);

  const startEdit = (product) => {
    setEditingId(product.id);
    setProductForm({
      name: product.name,
      detail: product.detail,
      category: product.category,
      price: String(product.price),
      originalPrice: product.originalPrice == null ? '' : String(product.originalPrice),
      image: product.image,
      stock: String(product.stock),
    });
    setNotice('');
  };

  const resetForm = () => {
    setEditingId(null);
    setProductForm(blankProduct);
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    setError('');
    setNotice('');
    const payload = {
      ...productForm,
      price: Number(productForm.price),
      originalPrice: productForm.originalPrice === '' ? null : Number(productForm.originalPrice),
      stock: Number(productForm.stock),
    };
    try {
      if (editingId) {
        await updateProduct(editingId, payload);
      } else {
        await createProduct(payload);
      }
      resetForm();
      setNotice(editingId ? 'Catalogue item updated.' : 'Product added to the catalogue.');
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const adjustStock = async (product, amount) => {
    setError('');
    setNotice('');
    try {
      await adjustInventory(product.id, amount);
      setNotice(`Inventory updated for ${product.name}.`);
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const archiveProduct = async (product) => {
    if (!window.confirm(`Remove ${product.name} from the active storefront catalogue?`)) return;
    setError('');
    try {
      await deactivateProduct(product.id);
      setNotice(`${product.name} is no longer active in the storefront.`);
      if (editingId === product.id) resetForm();
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  const changeStatus = async (orderId, status) => {
    setError('');
    try {
      await updateOrderStatus(orderId, status);
      setNotice(`Order ${orderId} updated.`);
      await refresh();
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  if (!entered) {
    return (
      <main className="admin-page">
        <section className="admin-demo-gate">
          <span className="admin-gate-icon"><ShieldAlert size={25} /></span>
          <span className="eyebrow">LOCAL DEMO ACCESS</span>
          <h1>Dashora <em>admin.</em></h1>
          <p>This demo dashboard manages the local API catalogue, inventory, and orders. There is no admin authentication; do not expose this service publicly or use it for production data.</p>
          <button type="button" className="button button-dark" onClick={() => setEntered(true)}>Enter local demo dashboard <span>→</span></button>
          <Link className="admin-back-link" to="/"><ArrowLeft size={14} /> Back to storefront</Link>
        </section>
      </main>
    );
  }

  const activeProducts = products.filter((product) => product.active);

  return (
    <main className="admin-page">
      <div className="admin-heading">
        <div><span className="eyebrow">DASHORA OPERATIONS</span><h1>Catalogue & <em>orders.</em></h1><p>Manage products, stock, and demo orders from the local API.</p></div>
        <button type="button" className="admin-refresh" onClick={refresh} disabled={loading}><RefreshCw size={15} /> Refresh</button>
      </div>
      <div className="admin-demo-warning"><ShieldAlert size={16} /><span>Local demo only — no authentication is configured. Never expose the admin API to the public internet.</span></div>
      <div className="admin-stats">
        <div><Boxes size={18} /><span>Active products</span><strong>{activeProducts.length}</strong></div>
        <div><PackagePlus size={18} /><span>Low stock (≤ 5)</span><strong>{activeProducts.filter((product) => product.stock <= 5).length}</strong></div>
        <div><ClipboardList size={18} /><span>Total orders</span><strong>{orders.length}</strong></div>
      </div>
      <nav className="admin-tabs" aria-label="Admin sections">
        <button type="button" className={section === 'catalogue' ? 'admin-tab-active' : ''} onClick={() => setSection('catalogue')}><Boxes size={15} /> Catalogue & inventory</button>
        <button type="button" className={section === 'orders' ? 'admin-tab-active' : ''} onClick={() => setSection('orders')}><ClipboardList size={15} /> Order management <span>{orders.length}</span></button>
      </nav>
      {error && <p className="admin-feedback admin-error" role="alert">{error}</p>}
      {notice && <p className="admin-feedback admin-success" role="status">{notice}</p>}
      {loading && <p className="admin-loading" role="status">Loading dashboard data…</p>}

      {section === 'catalogue' ? (
        <div className="admin-content">
          <form className="admin-product-form" onSubmit={saveProduct}>
            <div className="admin-form-heading"><div><span className="eyebrow">{editingId ? 'EDIT CATALOGUE ITEM' : 'NEW CATALOGUE ITEM'}</span><h2>{editingId ? 'Update product' : 'Add a product'}</h2></div>{editingId && <button type="button" className="admin-icon-button" onClick={resetForm} aria-label="Cancel editing"><X size={17} /></button>}</div>
            <div className="admin-form-grid">
              <label>Product name<input required minLength={2} value={productForm.name} onChange={(event) => setProductForm({ ...productForm, name: event.target.value })} /></label>
              <label>Category<input required value={productForm.category} onChange={(event) => setProductForm({ ...productForm, category: event.target.value })} /></label>
              <label>Short description<input required value={productForm.detail} onChange={(event) => setProductForm({ ...productForm, detail: event.target.value })} /></label>
              <label>Image ID or URL<input required value={productForm.image} onChange={(event) => setProductForm({ ...productForm, image: event.target.value })} placeholder="Unsplash photo ID (existing format)" /></label>
              <label>Price (₹)<input required type="number" min="0.01" step="0.01" value={productForm.price} onChange={(event) => setProductForm({ ...productForm, price: event.target.value })} /></label>
              <label>Original price (₹)<input type="number" min="0.01" step="0.01" value={productForm.originalPrice} onChange={(event) => setProductForm({ ...productForm, originalPrice: event.target.value })} /></label>
              {!editingId && <label>Opening stock<input required type="number" min="0" step="1" value={productForm.stock} onChange={(event) => setProductForm({ ...productForm, stock: event.target.value })} /></label>}
            </div>
            <button type="submit" className="button button-dark"><Plus size={16} /> {editingId ? 'Save changes' : 'Add product'}</button>
          </form>

          <section className="admin-table-card">
            <div className="admin-table-heading"><div><span className="eyebrow">LIVE CATALOGUE</span><h2>Products <span>{products.length}</span></h2></div><p>Inventory adjustments apply immediately.</p></div>
            {products.length === 0 && !loading ? <p className="admin-empty">No catalogue items found.</p> : (
              <div className="admin-table-scroll"><table className="admin-table">
                <thead><tr><th>Product</th><th>Category</th><th>Price</th><th>Stock</th><th>State</th><th>Actions</th></tr></thead>
                <tbody>{products.map((product) => (
                  <tr key={product.id} className={!product.active ? 'admin-row-inactive' : ''}>
                    <td><strong>{product.name}</strong><small>{product.id}</small></td>
                    <td>{product.category}</td><td>{currency(product.price)}</td>
                    <td><div className="admin-stock-controls"><button type="button" onClick={() => adjustStock(product, -1)} disabled={!product.active || product.stock <= 0} aria-label={`Decrease ${product.name} stock`}>−</button><strong>{product.stock}</strong><button type="button" onClick={() => adjustStock(product, 1)} disabled={!product.active} aria-label={`Increase ${product.name} stock`}>+</button></div></td>
                    <td><span className={`admin-state ${product.active ? 'admin-state-active' : 'admin-state-inactive'}`}>{product.active ? (product.stock <= 5 ? 'Low stock' : 'Active') : 'Archived'}</span></td>
                    <td><div className="admin-row-actions"><button type="button" onClick={() => startEdit(product)} disabled={!product.active} aria-label={`Edit ${product.name}`}><Pencil size={14} /></button>{product.active && <button type="button" onClick={() => archiveProduct(product)} aria-label={`Archive ${product.name}`}><X size={15} /></button>}</div></td>
                  </tr>
                ))}</tbody>
              </table></div>
            )}
          </section>
        </div>
      ) : (
        <section className="admin-table-card admin-orders-card">
          <div className="admin-table-heading"><div><span className="eyebrow">FULFILMENT</span><h2>Orders <span>{orders.length}</span></h2></div><p>New checkout orders start as pending.</p></div>
          {!orders.length && !loading ? <p className="admin-empty">No orders yet. Place a demo order from the storefront to see it here.</p> : orders.map((order) => (
            <article className="admin-order" key={order.id}>
              <div className="admin-order-main"><strong>{order.id}</strong><span>{new Date(order.placedAt).toLocaleString()}</span><p>{order.customer.name} · {order.customer.phone}</p><small>{order.items.map((item) => `${item.quantity} × ${item.name}`).join(' · ')}</small><address>{order.customer.address}</address></div>
              <div className="admin-order-total"><strong>{currency(order.subtotal)}</strong><label>Status<select value={order.status} disabled={order.status === 'delivered' || order.status === 'cancelled'} onChange={(event) => changeStatus(order.id, event.target.value)}>{statuses.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}</select></label></div>
            </article>
          ))}
        </section>
      )}
      <Link to="/" className="admin-back-link"><ArrowLeft size={14} /> Back to storefront</Link>
    </main>
  );
}
