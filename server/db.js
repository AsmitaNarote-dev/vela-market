import { DatabaseSync } from 'node:sqlite';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DB_PATH = path.join(__dirname, 'vela.db');

export const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

db.exec(`
  CREATE TABLE IF NOT EXISTS categories (
    slug TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT NOT NULL,
    sort_order INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT UNIQUE NOT NULL,
    title TEXT NOT NULL,
    subtitle TEXT NOT NULL,
    description TEXT NOT NULL,
    brand TEXT NOT NULL,
    category_slug TEXT NOT NULL REFERENCES categories(slug),
    price_cents INTEGER NOT NULL,
    compare_at_cents INTEGER,
    rating REAL NOT NULL,
    review_count INTEGER NOT NULL DEFAULT 0,
    stock INTEGER NOT NULL DEFAULT 0,
    image_url TEXT NOT NULL,
    tags_json TEXT NOT NULL DEFAULT '[]',
    specs_json TEXT NOT NULL DEFAULT '[]',
    featured INTEGER NOT NULL DEFAULT 0,
    is_new INTEGER NOT NULL DEFAULT 0,
    bestseller INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS cart_items (
    product_id INTEGER PRIMARY KEY REFERENCES products(id) ON DELETE CASCADE,
    quantity INTEGER NOT NULL CHECK (quantity > 0),
    added_at TEXT NOT NULL DEFAULT (datetime('now'))
  );
`);

const SEED_CATEGORIES = [
  {
    slug: 'home-living',
    name: 'Home & Living',
    description: 'Warm lighting, woven textiles, and quiet objects for daily rooms.',
    sort_order: 1,
  },
  {
    slug: 'tech-audio',
    name: 'Tech & Audio',
    description: 'Tactile hardware designed for listening, travel, and calm focus.',
    sort_order: 2,
  },
  {
    slug: 'apparel',
    name: 'Apparel & Carry',
    description: 'Enduring layers and structured bags made for years of wear.',
    sort_order: 3,
  },
  {
    slug: 'kitchen',
    name: 'Kitchen & Dining',
    description: 'Morning coffee objects and hand-finished ceramics built to last.',
    sort_order: 4,
  },
];

const SEED_PRODUCTS = [
  {
    slug: 'woven-belgian-linen-throw',
    title: 'Woven Belgian Linen Throw',
    subtitle: 'Stonewashed oatmeal & sage herringbone',
    description:
      'Loomed in small batches from long-staple Belgian flax and garment-washed for an immediate, lived-in drape. Breathable enough for summer evenings yet generous enough to layer across a sofa or bed.',
    brand: 'Korsholm Textile',
    category_slug: 'home-living',
    price_cents: 4600,
    compare_at_cents: 6400,
    rating: 4.9,
    review_count: 142,
    stock: 18,
    image_url: '/images/linen-throw-blanket.jpg',
    tags: ['linen', 'throw', 'blanket', 'sofa', 'sage', 'oatmeal', 'flax'],
    specs: [
      { label: 'Dimensions', value: '52" × 72"' },
      { label: 'Material', value: '100% Belgian flax linen (260 gsm)' },
      { label: 'Care', value: 'Machine wash cold, line dry' },
      { label: 'Origin', value: 'Woven in Flanders, Belgium' },
    ],
    featured: 1,
    is_new: 0,
    bestseller: 1,
    created_at: '2026-10-12',
  },
  {
    slug: 'fluted-stoneware-table-lamp',
    title: 'Fluted Stoneware Table Lamp',
    subtitle: 'Wheel-thrown ceramic base with linen shade',
    description:
      'An architectural bedside or sideboard lamp finished in a speckled raw-chalk matte glaze. Paired with an unbleached linen drum shade and a cloth-wrapped cord with inline brass dimmer.',
    brand: 'Sora Studio',
    category_slug: 'home-living',
    price_cents: 14500,
    compare_at_cents: null,
    rating: 4.8,
    review_count: 64,
    stock: 9,
    image_url: '/images/ceramic-table-lamp.jpg',
    tags: ['lamp', 'lighting', 'ceramic', 'stoneware', 'bedside', 'dimmer'],
    specs: [
      { label: 'Height', value: '18.5" total (10" shade diameter)' },
      { label: 'Materials', value: 'Glazed stoneware, Belgian linen, brass' },
      { label: 'Bulb', value: 'Warm LED E26 included (2700K)' },
      { label: 'Cord', value: '7 ft braided cotton with rotary dimmer' },
    ],
    featured: 1,
    is_new: 1,
    bestseller: 0,
    created_at: '2026-12-01',
  },
  {
    slug: 'studio-matte-wireless-headphones',
    title: 'Studio Matte Wireless Headphones',
    subtitle: 'Active noise cancellation & 40-hour battery',
    description:
      'Engineered with custom 40 mm dynamic drivers for balanced studio clarity, wrapped in anodized aluminum yokes and supple memory-foam ear cushions. Switches seamlessly between laptop and phone.',
    brand: 'Auralis Audio',
    category_slug: 'tech-audio',
    price_cents: 22900,
    compare_at_cents: 27900,
    rating: 4.7,
    review_count: 218,
    stock: 14,
    image_url: '/images/wireless-headphones.jpg',
    tags: ['headphones', 'wireless', 'bluetooth', 'anc', 'audio', 'olive', 'music'],
    specs: [
      { label: 'Battery Life', value: 'Up to 40 hrs (ANC on) / 55 hrs (off)' },
      { label: 'Connectivity', value: 'Bluetooth 5.4, USB-C audio, 3.5 mm jack' },
      { label: 'Weight', value: '268 g' },
      { label: 'Included', value: 'Waxed travel pouch & braided USB-C cable' },
    ],
    featured: 1,
    is_new: 0,
    bestseller: 1,
    created_at: '2026-09-18',
  },
  {
    slug: 'oak-brass-bluetooth-speaker',
    title: 'Oak & Brass Bluetooth Speaker',
    subtitle: 'Portable room-filling acoustics in solid oak',
    description:
      'A compact bookshelf companion milled from FSC-certified white oak with an acoustic woven front and a weighted knurled brass volume knob. Built for kitchens, reading nooks, and weekend trips.',
    brand: 'Auralis Audio',
    category_slug: 'tech-audio',
    price_cents: 16500,
    compare_at_cents: null,
    rating: 4.2,
    review_count: 53,
    stock: 3,
    image_url: '/images/portable-speaker.jpg',
    tags: ['speaker', 'bluetooth', 'oak', 'brass', 'portable', 'audio', 'wood'],
    specs: [
      { label: 'Battery Life', value: '18 hours playback per charge' },
      { label: 'Output', value: '24 W stereo with passive radiator' },
      { label: 'Dimensions', value: '8.2" × 4.1" × 3.4"' },
      { label: 'Enclosure', value: 'Solid white oak, brushed brass dial' },
    ],
    featured: 0,
    is_new: 0,
    bestseller: 0,
    created_at: '2026-10-02',
  },
  {
    slug: 'heavyweight-waxed-canvas-tote',
    title: 'Heavyweight Waxed Canvas Tote',
    subtitle: 'Weather-resistant forest canvas & saddle leather',
    description:
      'Cut from 18 oz water-repellent waxed cotton duck with reinforced vegetable-tanned bridle leather straps and copper rivets. Fits a 16-inch laptop, bottle, and daily essentials with room to spare.',
    brand: 'Fieldwork Goods',
    category_slug: 'apparel',
    price_cents: 7400,
    compare_at_cents: null,
    rating: 4.8,
    review_count: 189,
    stock: 22,
    image_url: '/images/canvas-tote.jpg',
    tags: ['tote', 'bag', 'canvas', 'leather', 'carry', 'forest', 'green', 'commute'],
    specs: [
      { label: 'Capacity', value: '21 liters (fits 16" laptop)' },
      { label: 'Fabric', value: '18 oz Scottish waxed cotton canvas' },
      { label: 'Handles', value: 'Full-grain vegetable-tanned leather (10" drop)' },
      { label: 'Pockets', value: 'Interior zip sleeve & 2 slip pockets' },
    ],
    featured: 0,
    is_new: 0,
    bestseller: 1,
    created_at: '2026-08-25',
  },
  {
    slug: 'speckled-mug-walnut-tray-set',
    title: 'Speckled Mug & Walnut Tray Set',
    subtitle: 'Hand-glazed stoneware mug with carved walnut tray',
    description:
      'Pair your morning pour-over with our satin-glazed 12 oz speckled stoneware mug resting on a solid American black walnut serving tray with gently chamfered edges.',
    brand: 'Sora Studio',
    category_slug: 'kitchen',
    price_cents: 5800,
    compare_at_cents: 7200,
    rating: 3.9,
    review_count: 47,
    stock: 0,
    image_url: '/images/walnut-tray-set.jpg',
    tags: ['mug', 'ceramic', 'stoneware', 'walnut', 'tray', 'coffee', 'tea', 'kitchen'],
    specs: [
      { label: 'Set Includes', value: '12 oz speckled mug & 11" × 6.5" tray' },
      { label: 'Materials', value: 'High-fire stoneware, oiled black walnut' },
      { label: 'Mug Care', value: 'Dishwasher and microwave safe' },
      { label: 'Tray Care', value: 'Wipe clean with a damp cloth' },
    ],
    featured: 0,
    is_new: 1,
    bestseller: 0,
    created_at: '2026-12-05',
  },
];

function seedIfNeeded() {
  const existing = db.prepare('SELECT COUNT(*) AS count FROM categories').get();
  if (existing.count > 0) return;

  const insertCategory = db.prepare(`
    INSERT INTO categories (slug, name, description, sort_order)
    VALUES (?, ?, ?, ?)
  `);

  const insertProduct = db.prepare(`
    INSERT INTO products (
      slug, title, subtitle, description, brand, category_slug,
      price_cents, compare_at_cents, rating, review_count, stock,
      image_url, tags_json, specs_json, featured, is_new, bestseller, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.exec('BEGIN');
  try {
    for (const c of SEED_CATEGORIES) {
      insertCategory.run(c.slug, c.name, c.description, c.sort_order);
    }
    for (const p of SEED_PRODUCTS) {
      insertProduct.run(
        p.slug,
        p.title,
        p.subtitle,
        p.description,
        p.brand,
        p.category_slug,
        p.price_cents,
        p.compare_at_cents,
        p.rating,
        p.review_count,
        p.stock,
        p.image_url,
        JSON.stringify(p.tags),
        JSON.stringify(p.specs),
        p.featured,
        p.is_new,
        p.bestseller,
        p.created_at,
      );
    }
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

seedIfNeeded();

export function mapProduct(row) {
  if (!row) return null;
  const price = row.price_cents / 100;
  const compareAtPrice = row.compare_at_cents != null ? row.compare_at_cents / 100 : null;
  const discountPercent =
    compareAtPrice && compareAtPrice > price
      ? Math.round(((compareAtPrice - price) / compareAtPrice) * 100)
      : 0;

  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle,
    description: row.description,
    brand: row.brand,
    categorySlug: row.category_slug,
    categoryName: row.category_name ?? row.category_slug,
    price,
    compareAtPrice,
    discountPercent,
    rating: row.rating,
    reviewCount: row.review_count,
    stock: row.stock,
    inStock: row.stock > 0,
    onSale: compareAtPrice !== null && compareAtPrice > price,
    imageUrl: row.image_url,
    tags: JSON.parse(row.tags_json || '[]'),
    specs: JSON.parse(row.specs_json || '[]'),
    featured: Boolean(row.featured),
    isNew: Boolean(row.is_new),
    bestseller: Boolean(row.bestseller),
    createdAt: row.created_at,
  };
}
