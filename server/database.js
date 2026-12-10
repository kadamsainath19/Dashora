import { DatabaseSync } from 'node:sqlite';
import { products as initialProducts } from '../src/data.js';

export function createDatabase(path = process.env.DATABASE_PATH || 'data/dashora.sqlite') {
  const db = new DatabaseSync(path);
  db.exec('PRAGMA foreign_keys = ON');
  db.exec(`
    CREATE TABLE IF NOT EXISTS products (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      detail TEXT NOT NULL,
      category TEXT NOT NULL,
      price REAL NOT NULL CHECK (price > 0),
      original_price REAL,
      image TEXT NOT NULL,
      stock INTEGER NOT NULL DEFAULT 0 CHECK (stock >= 0),
      active INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS orders (
      id TEXT PRIMARY KEY,
      customer_name TEXT NOT NULL,
      customer_phone TEXT NOT NULL,
      customer_address TEXT NOT NULL,
      subtotal REAL NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')),
      placed_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY,
      order_id TEXT NOT NULL REFERENCES orders(id),
      product_id TEXT NOT NULL REFERENCES products(id),
      name TEXT NOT NULL,
      image TEXT NOT NULL,
      price REAL NOT NULL,
      quantity INTEGER NOT NULL CHECK (quantity > 0)
    );
  `);

  const count = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  if (count === 0) {
    const now = new Date().toISOString();
    const insert = db.prepare(`
      INSERT INTO products (id, name, detail, category, price, original_price, image, stock, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    for (const product of initialProducts) {
      insert.run(
        product.id, product.name, product.detail, product.category, product.price,
        product.originalPrice ?? null, product.image, 40, now, now,
      );
    }
  }

  return db;
}

export function mapProduct(row) {
  if (!row) return null;
  return {
    id: row.id,
    name: row.name,
    detail: row.detail,
    category: row.category,
    price: row.price,
    originalPrice: row.original_price,
    image: row.image,
    stock: row.stock,
    active: Boolean(row.active),
    updatedAt: row.updated_at,
  };
}

export function mapOrder(db, row) {
  if (!row) return null;
  const items = db.prepare(`
    SELECT product_id AS id, name, image, price, quantity
    FROM order_items WHERE order_id = ? ORDER BY id
  `).all(row.id);
  return {
    id: row.id,
    customer: {
      name: row.customer_name,
      phone: row.customer_phone,
      address: row.customer_address,
    },
    items,
    subtotal: row.subtotal,
    status: row.status,
    placedAt: row.placed_at,
  };
}
