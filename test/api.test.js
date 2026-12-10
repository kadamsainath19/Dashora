import assert from 'node:assert/strict';
import { afterEach, beforeEach, test } from 'node:test';
import { createApp } from '../server/app.js';
import { createDatabase } from '../server/database.js';

let db;
let server;
let baseUrl;

beforeEach(async () => {
  db = createDatabase(':memory:');
  server = createApp(db).listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

afterEach(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
  db.close();
});

async function api(path, options) {
  const response = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
      ...options?.headers,
    },
  });
  return {
    status: response.status,
    body: response.status === 204 ? null : await response.json(),
  };
}

test('product API lists seed catalogue and validates product creation', async () => {
  const listed = await api('/api/products');
  assert.equal(listed.status, 200);
  assert.equal(listed.body.length, 24);
  assert.equal(listed.body[0].stock, 40);

  const created = await api('/api/products', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Test Pears', detail: '3 pcs', category: 'Fruits', price: 99,
      originalPrice: null, image: 'pear-photo', stock: 8,
    }),
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.id, 'test-pears');
  assert.equal(created.body.stock, 8);

  const duplicate = await api('/api/products', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Test Pears', detail: '3 pcs', category: 'Fruits', price: 99,
      originalPrice: null, image: 'pear-photo', stock: 8,
    }),
  });
  assert.equal(duplicate.status, 409);

  const invalid = await api('/api/products', {
    method: 'POST',
    body: JSON.stringify({
      name: 'Bad Product', detail: 'Test', category: 'Fruits', price: 0,
      originalPrice: null, image: 'pear-photo', stock: -1,
    }),
  });
  assert.equal(invalid.status, 400);
});

test('products can be updated and archived without losing their stored record', async () => {
  const updated = await api('/api/products/bananas', {
    method: 'PUT',
    body: JSON.stringify({
      name: 'Fresh Bananas', detail: '6 pcs · farm fresh', category: 'Fruits',
      price: 45, originalPrice: 55, image: 'banana-photo',
    }),
  });
  assert.equal(updated.status, 200);
  assert.equal(updated.body.price, 45);

  const archived = await api('/api/products/bananas', { method: 'DELETE' });
  assert.equal(archived.status, 204);
  const active = await api('/api/products');
  assert.equal(active.body.some((product) => product.id === 'bananas'), false);
  const allProducts = await api('/api/products?includeInactive=true');
  assert.equal(allProducts.body.find((product) => product.id === 'bananas').active, false);
});

test('inventory adjustments reject stock below zero', async () => {
  const response = await api('/api/products/bananas/inventory', {
    method: 'PATCH',
    body: JSON.stringify({ adjustment: -41 }),
  });
  assert.equal(response.status, 409);
  assert.match(response.body.error, /below zero/);
});

test('orders use server prices, decrement stock atomically, and reject overselling', async () => {
  const created = await api('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      customer: { name: 'Aanya Sharma', phone: '9876543210', address: '12 Market Street, Bengaluru' },
      items: [{ productId: 'bananas', quantity: 2 }],
    }),
  });
  assert.equal(created.status, 201);
  assert.equal(created.body.subtotal, 84);
  assert.equal(created.body.items[0].price, 42);
  assert.equal(db.prepare('SELECT stock FROM products WHERE id = ?').get('bananas').stock, 38);

  const excessive = await api('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      customer: { name: 'Aanya Sharma', phone: '9876543210', address: '12 Market Street, Bengaluru' },
      items: [{ productId: 'bananas', quantity: 100 }],
    }),
  });
  assert.equal(excessive.status, 409);
  assert.equal(db.prepare('SELECT stock FROM products WHERE id = ?').get('bananas').stock, 38);
});

test('cancelling an order restores stock once and completed orders cannot be changed', async () => {
  const created = await api('/api/orders', {
    method: 'POST',
    body: JSON.stringify({
      customer: { name: 'Aanya Sharma', phone: '9876543210', address: '12 Market Street, Bengaluru' },
      items: [{ productId: 'bananas', quantity: 3 }],
    }),
  });
  const cancelled = await api(`/api/orders/${created.body.id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'cancelled' }),
  });
  assert.equal(cancelled.status, 200);
  assert.equal(db.prepare('SELECT stock FROM products WHERE id = ?').get('bananas').stock, 40);

  const repeated = await api(`/api/orders/${created.body.id}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status: 'cancelled' }),
  });
  assert.equal(repeated.status, 409);
  assert.equal(db.prepare('SELECT stock FROM products WHERE id = ?').get('bananas').stock, 40);
});
