import express from 'express';
import { randomBytes } from 'node:crypto';
import { mapOrder, mapProduct } from './database.js';

const ORDER_STATUSES = new Set([
  'pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled',
]);

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function requiredText(value, field, minimum = 1) {
  if (typeof value !== 'string' || value.trim().length < minimum) {
    throw new HttpError(400, `${field} must be at least ${minimum} characters.`);
  }
  return value.trim();
}

function objectInput(value) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new HttpError(400, 'Request body must be a JSON object.');
  }
  return value;
}

function productInput(body, partial = false) {
  body = objectInput(body);
  const fields = {};
  const textFields = ['name', 'detail', 'category', 'image'];
  for (const field of textFields) {
    if (partial && body[field] === undefined) continue;
    fields[field] = requiredText(body[field], field);
  }
  if (!partial || body.price !== undefined) {
    if (!Number.isFinite(body.price) || body.price <= 0) {
      throw new HttpError(400, 'price must be a number greater than zero.');
    }
    fields.price = body.price;
  }
  if (!partial || body.originalPrice !== undefined) {
    if (body.originalPrice === null || body.originalPrice === '') {
      fields.originalPrice = null;
    } else if (Number.isFinite(body.originalPrice) && body.originalPrice > 0) {
      fields.originalPrice = body.originalPrice;
    } else {
      throw new HttpError(400, 'originalPrice must be a positive number or null.');
    }
  }
  return fields;
}

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

function listProducts(db, includeInactive) {
  const rows = includeInactive
    ? db.prepare('SELECT * FROM products ORDER BY category, name').all()
    : db.prepare('SELECT * FROM products WHERE active = 1 ORDER BY category, name').all();
  return rows.map(mapProduct);
}

export function createApp(db) {
  const app = express();
  app.use(express.json({ limit: '100kb' }));

  app.get('/api/health', (_request, response) => response.json({ status: 'ok' }));

  app.get('/api/products', (request, response) => {
    response.json(listProducts(db, request.query.includeInactive === 'true'));
  });

  app.post('/api/products', (request, response, next) => {
    try {
      const body = objectInput(request.body);
      const fields = productInput(body);
      if (!Number.isInteger(body.stock) || body.stock < 0) {
        throw new HttpError(400, 'stock must be a non-negative integer.');
      }
      if (body.id !== undefined && typeof body.id !== 'string') {
        throw new HttpError(400, 'id must be a string.');
      }
      const baseId = slugify(body.id || fields.name);
      if (!baseId) throw new HttpError(400, 'A valid product id or name is required.');
      const now = new Date().toISOString();
      db.prepare(`
        INSERT INTO products (id, name, detail, category, price, original_price, image, stock, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        baseId, fields.name, fields.detail, fields.category, fields.price,
        fields.originalPrice, fields.image, body.stock, now, now,
      );
      response.status(201).json(mapProduct(db.prepare('SELECT * FROM products WHERE id = ?').get(baseId)));
    } catch (error) {
      if (error.errcode === 1555 || error.errcode === 2067) {
        next(new HttpError(409, 'A product with this id already exists.'));
        return;
      }
      next(error);
    }
  });

  app.put('/api/products/:id', (request, response, next) => {
    try {
      const current = db.prepare('SELECT * FROM products WHERE id = ?').get(request.params.id);
      if (!current) throw new HttpError(404, 'Product not found.');
      const fields = productInput(request.body);
      db.prepare(`
        UPDATE products
        SET name = ?, detail = ?, category = ?, price = ?, original_price = ?, image = ?, updated_at = ?
        WHERE id = ?
      `).run(
        fields.name, fields.detail, fields.category, fields.price, fields.originalPrice,
        fields.image, new Date().toISOString(), request.params.id,
      );
      response.json(mapProduct(db.prepare('SELECT * FROM products WHERE id = ?').get(request.params.id)));
    } catch (error) {
      next(error);
    }
  });

  app.delete('/api/products/:id', (request, response, next) => {
    try {
      const result = db.prepare('UPDATE products SET active = 0, updated_at = ? WHERE id = ? AND active = 1')
        .run(new Date().toISOString(), request.params.id);
      if (result.changes === 0) throw new HttpError(404, 'Active product not found.');
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  });

  app.patch('/api/products/:id/inventory', (request, response, next) => {
    try {
      const { adjustment } = objectInput(request.body);
      if (!Number.isInteger(adjustment) || adjustment === 0) {
        throw new HttpError(400, 'adjustment must be a non-zero integer.');
      }
      const product = db.prepare('SELECT * FROM products WHERE id = ? AND active = 1').get(request.params.id);
      if (!product) throw new HttpError(404, 'Active product not found.');
      const stock = product.stock + adjustment;
      if (stock < 0) throw new HttpError(409, 'Inventory cannot be reduced below zero.');
      db.prepare('UPDATE products SET stock = ?, updated_at = ? WHERE id = ?')
        .run(stock, new Date().toISOString(), request.params.id);
      response.json(mapProduct(db.prepare('SELECT * FROM products WHERE id = ?').get(request.params.id)));
    } catch (error) {
      next(error);
    }
  });

  app.get('/api/orders', (_request, response) => {
    const rows = db.prepare('SELECT * FROM orders ORDER BY placed_at DESC').all();
    response.json(rows.map((row) => mapOrder(db, row)));
  });

  app.post('/api/orders', (request, response, next) => {
    try {
      const body = objectInput(request.body);
      const customer = objectInput(body.customer);
      const name = requiredText(customer?.name, 'customer.name', 2);
      const phone = requiredText(customer?.phone, 'customer.phone');
      const address = requiredText(customer?.address, 'customer.address', 10);
      if (!/^[6-9]\d{9}$/.test(phone)) throw new HttpError(400, 'customer.phone must be a valid 10-digit Indian mobile number.');
      if (!Array.isArray(body.items) || body.items.length === 0) {
        throw new HttpError(400, 'An order must contain at least one item.');
      }

      const quantities = new Map();
      for (const item of body.items) {
        const id = requiredText(item?.productId || item?.id, 'item.productId');
        if (!Number.isInteger(item.quantity) || item.quantity < 1) {
          throw new HttpError(400, 'Each item quantity must be a positive integer.');
        }
        quantities.set(id, (quantities.get(id) || 0) + item.quantity);
      }

      const id = `DA-${Date.now().toString(36).toUpperCase()}-${randomBytes(3).toString('hex').toUpperCase()}`;
      const placedAt = new Date().toISOString();
      const orderItems = [];
      let subtotal = 0;
      db.exec('BEGIN IMMEDIATE');
      try {
        for (const [productId, quantity] of quantities) {
          const product = db.prepare('SELECT * FROM products WHERE id = ? AND active = 1').get(productId);
          if (!product) throw new HttpError(409, `Product "${productId}" is unavailable.`);
          if (product.stock < quantity) throw new HttpError(409, `Not enough inventory for ${product.name}.`);
          subtotal += product.price * quantity;
          orderItems.push({ product, quantity });
        }
        db.prepare(`
          INSERT INTO orders (id, customer_name, customer_phone, customer_address, subtotal, status, placed_at)
          VALUES (?, ?, ?, ?, ?, 'pending', ?)
        `).run(id, name, phone, address, subtotal, placedAt);
        const insertItem = db.prepare(`
          INSERT INTO order_items (order_id, product_id, name, image, price, quantity)
          VALUES (?, ?, ?, ?, ?, ?)
        `);
        const updateStock = db.prepare('UPDATE products SET stock = stock - ?, updated_at = ? WHERE id = ?');
        for (const { product, quantity } of orderItems) {
          insertItem.run(id, product.id, product.name, product.image, product.price, quantity);
          updateStock.run(quantity, placedAt, product.id);
        }
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
      response.status(201).json(mapOrder(db, db.prepare('SELECT * FROM orders WHERE id = ?').get(id)));
    } catch (error) {
      next(error);
    }
  });

  app.patch('/api/orders/:id/status', (request, response, next) => {
    try {
      const { status } = objectInput(request.body);
      if (!ORDER_STATUSES.has(status)) throw new HttpError(400, 'Invalid order status.');
      const current = db.prepare('SELECT * FROM orders WHERE id = ?').get(request.params.id);
      if (!current) throw new HttpError(404, 'Order not found.');
      if (current.status === 'cancelled' || current.status === 'delivered') {
        throw new HttpError(409, `A ${current.status} order cannot be changed.`);
      }
      db.exec('BEGIN IMMEDIATE');
      try {
        if (status === 'cancelled') {
          const items = db.prepare('SELECT product_id, quantity FROM order_items WHERE order_id = ?').all(current.id);
          const restoreStock = db.prepare('UPDATE products SET stock = stock + ?, updated_at = ? WHERE id = ?');
          const now = new Date().toISOString();
          for (const item of items) restoreStock.run(item.quantity, now, item.product_id);
        }
        db.prepare('UPDATE orders SET status = ? WHERE id = ?').run(status, current.id);
        db.exec('COMMIT');
      } catch (error) {
        db.exec('ROLLBACK');
        throw error;
      }
      response.json(mapOrder(db, db.prepare('SELECT * FROM orders WHERE id = ?').get(current.id)));
    } catch (error) {
      next(error);
    }
  });

  app.use((error, _request, response, _next) => {
    if (error instanceof SyntaxError && 'body' in error) {
      response.status(400).json({ error: 'Request body must be valid JSON.' });
      return;
    }
    const status = error instanceof HttpError ? error.status : 500;
    if (status === 500) console.error('Dashora API request failed:', error);
    response.status(status).json({ error: status === 500 ? 'An unexpected server error occurred.' : error.message });
  });

  return app;
}
