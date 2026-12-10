async function request(path, options = {}) {
  const response = await fetch(`/api${path}`, {
    ...options,
    headers: {
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error || `Request failed (${response.status}).`);
  }
  return response.status === 204 ? null : response.json();
}

const json = (body) => JSON.stringify(body);

export const getProducts = (includeInactive = false) =>
  request(`/products${includeInactive ? '?includeInactive=true' : ''}`);

export const createProduct = (product) =>
  request('/products', { method: 'POST', body: json(product) });

export const updateProduct = (id, product) =>
  request(`/products/${encodeURIComponent(id)}`, { method: 'PUT', body: json(product) });

export const deactivateProduct = (id) =>
  request(`/products/${encodeURIComponent(id)}`, { method: 'DELETE' });

export const adjustInventory = (id, adjustment) =>
  request(`/products/${encodeURIComponent(id)}/inventory`, { method: 'PATCH', body: json({ adjustment }) });

export const getOrders = () => request('/orders');

export const createOrder = (order) =>
  request('/orders', { method: 'POST', body: json(order) });

export const updateOrderStatus = (id, status) =>
  request(`/orders/${encodeURIComponent(id)}/status`, { method: 'PATCH', body: json({ status }) });
