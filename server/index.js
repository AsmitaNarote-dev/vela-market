import express from 'express';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { db, mapProduct } from './db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST_DIR = path.join(__dirname, '..', 'dist');
const PORT = Number(process.env.PORT || 3001);
const FREE_SHIPPING_THRESHOLD_CENTS = 12000;
const SHIPPING_FLAT_CENTS = 1200;

const app = express();
app.use(express.json());

// Health check
app.get('/api/health', (_req, res) => {
  const count = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;
  res.json({ status: 'ok', products: count });
});

// Categories with dynamic counts
app.get('/api/categories', (_req, res) => {
  const rows = db
    .prepare(
      `
      SELECT c.slug, c.name, c.description, c.sort_order,
             COUNT(p.id) AS product_count
      FROM categories c
      LEFT JOIN products p ON p.category_slug = c.slug
      GROUP BY c.slug
      ORDER BY c.sort_order ASC
      `,
    )
    .all();

  const totalProducts = db.prepare('SELECT COUNT(*) AS count FROM products').get().count;

  res.json({
    totalProducts,
    categories: rows.map((r) => ({
      slug: r.slug,
      name: r.name,
      description: r.description,
      count: r.product_count,
    })),
  });
});

// Product catalog with search, multi-facet filters, sorting & pagination
app.get('/api/products', (req, res) => {
  const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
  const categoryParam = typeof req.query.category === 'string' ? req.query.category.trim() : '';
  const categories = categoryParam
    ? categoryParam
        .split(',')
        .map((s) => s.trim())
        .filter((s) => s && s !== 'all')
    : [];

  const minPriceRaw = req.query.minPrice;
  const maxPriceRaw = req.query.maxPrice;
  const minRatingRaw = req.query.minRating;

  const minPrice = minPriceRaw !== undefined && minPriceRaw !== '' ? Number(minPriceRaw) : null;
  const maxPrice = maxPriceRaw !== undefined && maxPriceRaw !== '' ? Number(maxPriceRaw) : null;
  const minRating = minRatingRaw !== undefined && minRatingRaw !== '' ? Number(minRatingRaw) : null;

  const inStock = req.query.inStock === 'true' || req.query.inStock === '1';
  const onSale = req.query.onSale === 'true' || req.query.onSale === '1';
  const featured = req.query.featured === 'true' || req.query.featured === '1';

  const sort = typeof req.query.sort === 'string' ? req.query.sort : 'featured';
  const page = Math.max(1, Number.parseInt(String(req.query.page || '1'), 10) || 1);
  const limit = Math.min(48, Math.max(1, Number.parseInt(String(req.query.limit || '12'), 10) || 12));

  const where = [];
  const params = [];

  if (q) {
    const pattern = `%${q.toLowerCase()}%`;
    where.push(`(
      LOWER(p.title) LIKE ? OR
      LOWER(p.subtitle) LIKE ? OR
      LOWER(p.description) LIKE ? OR
      LOWER(p.brand) LIKE ? OR
      LOWER(p.tags_json) LIKE ? OR
      LOWER(c.name) LIKE ?
    )`);
    params.push(pattern, pattern, pattern, pattern, pattern, pattern);
  }

  if (categories.length > 0) {
    const placeholders = categories.map(() => '?').join(', ');
    where.push(`p.category_slug IN (${placeholders})`);
    params.push(...categories);
  }

  if (minPrice !== null && Number.isFinite(minPrice)) {
    where.push('p.price_cents >= ?');
    params.push(Math.round(minPrice * 100));
  }

  if (maxPrice !== null && Number.isFinite(maxPrice)) {
    where.push('p.price_cents <= ?');
    params.push(Math.round(maxPrice * 100));
  }

  if (minRating !== null && Number.isFinite(minRating)) {
    where.push('p.rating >= ?');
    params.push(minRating);
  }

  if (inStock) {
    where.push('p.stock > 0');
  }

  if (onSale) {
    where.push('p.compare_at_cents IS NOT NULL AND p.compare_at_cents > p.price_cents');
  }

  if (featured) {
    where.push('p.featured = 1');
  }

  const whereSql = where.length > 0 ? `WHERE ${where.join(' AND ')}` : '';

  const sortMap = {
    featured: 'p.featured DESC, p.bestseller DESC, p.rating DESC, p.id ASC',
    price_asc: 'p.price_cents ASC, p.id ASC',
    price_desc: 'p.price_cents DESC, p.id ASC',
    rating_desc: 'p.rating DESC, p.review_count DESC, p.id ASC',
    newest: 'p.created_at DESC, p.id DESC',
    name_asc: 'LOWER(p.title) ASC, p.id ASC',
  };
  const orderBy = sortMap[sort] || sortMap.featured;

  const countRow = db
    .prepare(
      `
      SELECT COUNT(*) AS total
      FROM products p
      JOIN categories c ON c.slug = p.category_slug
      ${whereSql}
      `,
    )
    .get(...params);

  const offset = (page - 1) * limit;
  const rows = db
    .prepare(
      `
      SELECT p.*, c.name AS category_name
      FROM products p
      JOIN categories c ON c.slug = p.category_slug
      ${whereSql}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
      `,
    )
    .all(...params, limit, offset);

  const bounds = db
    .prepare('SELECT MIN(price_cents) AS min_c, MAX(price_cents) AS max_c FROM products')
    .get();

  res.json({
    items: rows.map(mapProduct),
    total: countRow.total,
    page,
    limit,
    totalPages: Math.max(1, Math.ceil(countRow.total / limit)),
    priceRange: {
      min: Math.floor((bounds.min_c ?? 0) / 100),
      max: Math.ceil((bounds.max_c ?? 0) / 100),
    },
  });
});

// Product detail + related products
app.get('/api/products/:slug', (req, res) => {
  const row = db
    .prepare(
      `
      SELECT p.*, c.name AS category_name
      FROM products p
      JOIN categories c ON c.slug = p.category_slug
      WHERE p.slug = ?
      `,
    )
    .get(req.params.slug);

  if (!row) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const relatedRows = db
    .prepare(
      `
      SELECT p.*, c.name AS category_name
      FROM products p
      JOIN categories c ON c.slug = p.category_slug
      WHERE p.id != ?
      ORDER BY (p.category_slug = ?) DESC, p.rating DESC
      LIMIT 4
      `,
    )
    .all(row.id, row.category_slug);

  res.json({
    product: mapProduct(row),
    related: relatedRows.map(mapProduct),
  });
});

// Cart helpers
function getCartPayload() {
  const rows = db
    .prepare(
      `
      SELECT ci.product_id, ci.quantity, p.*, c.name AS category_name
      FROM cart_items ci
      JOIN products p ON p.id = ci.product_id
      JOIN categories c ON c.slug = p.category_slug
      ORDER BY ci.added_at DESC
      `,
    )
    .all();

  let subtotalCents = 0;
  let itemCount = 0;

  const items = rows.map((row) => {
    const product = mapProduct(row);
    const lineCents = row.price_cents * row.quantity;
    subtotalCents += lineCents;
    itemCount += row.quantity;
    return {
      productId: row.product_id,
      quantity: row.quantity,
      lineTotal: lineCents / 100,
      product,
    };
  });

  const shippingCents =
    subtotalCents === 0 || subtotalCents >= FREE_SHIPPING_THRESHOLD_CENTS ? 0 : SHIPPING_FLAT_CENTS;

  return {
    items,
    itemCount,
    subtotal: subtotalCents / 100,
    shipping: shippingCents / 100,
    total: (subtotalCents + shippingCents) / 100,
    freeShippingThreshold: FREE_SHIPPING_THRESHOLD_CENTS / 100,
    amountToFreeShipping: Math.max(0, (FREE_SHIPPING_THRESHOLD_CENTS - subtotalCents) / 100),
  };
}

app.get('/api/cart', (_req, res) => {
  res.json(getCartPayload());
});

app.post('/api/cart', (req, res) => {
  const productId = Number.parseInt(String(req.body?.productId), 10);
  const quantity = Math.max(1, Number.parseInt(String(req.body?.quantity ?? 1), 10) || 1);

  if (!Number.isFinite(productId)) {
    return res.status(400).json({ error: 'Valid productId is required' });
  }

  const product = db.prepare('SELECT id, stock, title FROM products WHERE id = ?').get(productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  if (product.stock <= 0) {
    return res.status(409).json({ error: `${product.title} is currently out of stock` });
  }

  const existing = db.prepare('SELECT quantity FROM cart_items WHERE product_id = ?').get(productId);
  const nextQty = Math.min(product.stock, (existing?.quantity ?? 0) + quantity);

  if (existing) {
    db.prepare('UPDATE cart_items SET quantity = ? WHERE product_id = ?').run(nextQty, productId);
  } else {
    db.prepare('INSERT INTO cart_items (product_id, quantity) VALUES (?, ?)').run(productId, nextQty);
  }

  res.status(200).json(getCartPayload());
});

app.patch('/api/cart/:productId', (req, res) => {
  const productId = Number.parseInt(req.params.productId, 10);
  const quantity = Number.parseInt(String(req.body?.quantity), 10);

  if (!Number.isFinite(productId) || !Number.isFinite(quantity)) {
    return res.status(400).json({ error: 'Valid productId and quantity are required' });
  }

  if (quantity <= 0) {
    db.prepare('DELETE FROM cart_items WHERE product_id = ?').run(productId);
    return res.json(getCartPayload());
  }

  const product = db.prepare('SELECT id, stock FROM products WHERE id = ?').get(productId);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }

  const clamped = Math.min(product.stock, quantity);
  if (clamped <= 0) {
    db.prepare('DELETE FROM cart_items WHERE product_id = ?').run(productId);
  } else {
    const existing = db.prepare('SELECT product_id FROM cart_items WHERE product_id = ?').get(productId);
    if (existing) {
      db.prepare('UPDATE cart_items SET quantity = ? WHERE product_id = ?').run(clamped, productId);
    } else {
      db.prepare('INSERT INTO cart_items (product_id, quantity) VALUES (?, ?)').run(productId, clamped);
    }
  }

  res.json(getCartPayload());
});

app.delete('/api/cart/:productId', (req, res) => {
  const productId = Number.parseInt(req.params.productId, 10);
  if (Number.isFinite(productId)) {
    db.prepare('DELETE FROM cart_items WHERE product_id = ?').run(productId);
  }
  res.json(getCartPayload());
});

app.delete('/api/cart', (_req, res) => {
  db.prepare('DELETE FROM cart_items').run();
  res.json(getCartPayload());
});

// Serve built frontend in production
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, () => {
  console.log(`Vela Market API listening on http://localhost:${PORT}`);
});
