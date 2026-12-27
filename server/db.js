import { DatabaseSync } from 'node:sqlite';
import { readFileSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const dataDir = join(here, '..', 'data');
mkdirSync(dataDir, { recursive: true });

const menu = JSON.parse(readFileSync(join(dataDir, 'menu.json'), 'utf8'));

export const db = new DatabaseSync(join(dataDir, 'gamr.db'));

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS categories (
    slug      TEXT PRIMARY KEY,
    name_ar   TEXT NOT NULL,
    sort      INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS items (
    slug       TEXT PRIMARY KEY,
    name_ar    TEXT NOT NULL,
    name_en    TEXT NOT NULL,
    desc_ar    TEXT NOT NULL,
    price      INTEGER NOT NULL,
    category   TEXT NOT NULL REFERENCES categories(slug),
    image      TEXT NOT NULL,
    kcal       INTEGER NOT NULL DEFAULT 0,
    spicy      INTEGER NOT NULL DEFAULT 0,
    tags       TEXT NOT NULL DEFAULT '[]',
    featured   INTEGER NOT NULL DEFAULT 0,
    available  INTEGER NOT NULL DEFAULT 1,
    sort       INTEGER NOT NULL DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS orders (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    code          TEXT NOT NULL UNIQUE,
    name          TEXT NOT NULL,
    phone         TEXT NOT NULL,
    area          TEXT NOT NULL,
    address       TEXT NOT NULL,
    notes         TEXT NOT NULL DEFAULT '',
    fulfilment    TEXT NOT NULL DEFAULT 'delivery',
    subtotal      INTEGER NOT NULL,
    delivery_fee  INTEGER NOT NULL,
    total         INTEGER NOT NULL,
    status        TEXT NOT NULL DEFAULT 'received',
    created_at    TEXT NOT NULL,
    updated_at    TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS order_items (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    order_id  INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    slug      TEXT NOT NULL,
    name_ar   TEXT NOT NULL,
    price     INTEGER NOT NULL,
    qty       INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key   TEXT PRIMARY KEY,
    value TEXT NOT NULL
  );
`);

const count = db.prepare('SELECT COUNT(*) AS n FROM items').get().n;
if (count === 0) {
  const insertCat = db.prepare('INSERT OR REPLACE INTO categories (slug, name_ar, sort) VALUES (?, ?, ?)');
  for (const c of menu.categories) insertCat.run(c.slug, c.name_ar, c.order);

  const insertItem = db.prepare(`INSERT INTO items
    (slug, name_ar, name_en, desc_ar, price, category, image, kcal, spicy, tags, featured, available, sort)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)`);
  menu.items.forEach((it, i) => insertItem.run(
    it.slug, it.name_ar, it.name_en, it.desc_ar, it.price, it.category, it.image,
    it.kcal ?? 0, it.spicy ? 1 : 0, JSON.stringify(it.tags ?? []), it.featured ? 1 : 0, i
  ));

  const insertSetting = db.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
  for (const [k, v] of Object.entries(menu.brand)) insertSetting.run(k, String(v));
  console.log(`seeded ${menu.items.length} items`);
}

export function settings() {
  const rows = db.prepare('SELECT key, value FROM settings').all();
  return Object.fromEntries(rows.map((r) => [r.key, r.value]));
}

export function menuTree() {
  const cats = db.prepare('SELECT slug, name_ar AS name_ar, sort FROM categories ORDER BY sort').all();
  const items = db.prepare('SELECT * FROM items ORDER BY sort').all().map(hydrate);
  return cats.map((c) => ({ ...c, items: items.filter((i) => i.category === c.slug) }));
}

export function hydrate(row) {
  if (!row) return null;
  return {
    slug: row.slug,
    name_ar: row.name_ar,
    name_en: row.name_en,
    desc_ar: row.desc_ar,
    price: row.price,
    category: row.category,
    image: row.image,
    kcal: row.kcal,
    spicy: !!row.spicy,
    tags: JSON.parse(row.tags),
    featured: !!row.featured,
    available: !!row.available
  };
}
