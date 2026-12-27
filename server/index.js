import express from 'express';
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { db, menuTree, hydrate, settings } from './db.js';

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, '..', 'dist');
const PORT = Number(process.env.PORT || 4173);
const KITCHEN_KEY = process.env.KITCHEN_KEY || 'gamr-kitchen';

const app = express();
app.use(express.json({ limit: '64kb' }));

const STATUSES = ['received', 'grilling', 'ready', 'out', 'done'];
const AREAS = ['٨٠٠ فدان', 'الحي الأول', 'الحي الثاني', 'الحي السابع', 'الحي الحادي عشر', 'المنطقة الصناعية', 'حدائق أكتوبر'];

function bad(res, code, message, field) {
  return res.status(code).json({ error: message, field });
}

function orderCode() {
  const alphabet = 'ACDEFGHJKLMNPQRTUVWXY34679';
  const bytes = randomBytes(5);
  let out = '';
  for (const b of bytes) out += alphabet[b % alphabet.length];
  return `GM-${out}`;
}

function orderPayload(code) {
  const order = db.prepare('SELECT * FROM orders WHERE code = ?').get(code);
  if (!order) return null;
  const items = db.prepare('SELECT slug, name_ar, price, qty FROM order_items WHERE order_id = ? ORDER BY id').all(order.id);
  return {
    code: order.code,
    name: order.name,
    phone: order.phone,
    area: order.area,
    address: order.address,
    notes: order.notes,
    fulfilment: order.fulfilment,
    subtotal: order.subtotal,
    delivery_fee: order.delivery_fee,
    total: order.total,
    status: order.status,
    status_index: STATUSES.indexOf(order.status),
    created_at: order.created_at,
    updated_at: order.updated_at,
    items
  };
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, items: db.prepare('SELECT COUNT(*) AS n FROM items').get().n, uptime: process.uptime() });
});

app.get('/api/menu', (_req, res) => {
  res.json({ brand: settings(), categories: menuTree() });
});

app.get('/api/menu/:slug', (req, res) => {
  const item = hydrate(db.prepare('SELECT * FROM items WHERE slug = ?').get(req.params.slug));
  if (!item) return bad(res, 404, 'الصنف مش موجود');
  res.json(item);
});

app.post('/api/orders', (req, res) => {
  const body = req.body ?? {};
  const conf = settings();
  const minOrder = Number(conf.min_order || 0);
  const fee = Number(conf.delivery_fee || 0);
  const freeOver = Number(conf.free_delivery_over || 0);

  const name = String(body.name ?? '').trim();
  const phone = String(body.phone ?? '').replace(/[\s-]/g, '');
  const area = String(body.area ?? '').trim();
  const address = String(body.address ?? '').trim();
  const notes = String(body.notes ?? '').trim().slice(0, 240);
  const fulfilment = body.fulfilment === 'pickup' ? 'pickup' : 'delivery';

  if (name.length < 3) return bad(res, 400, 'اكتب اسمك كامل', 'name');
  if (!/^01[0125]\d{8}$/.test(phone)) return bad(res, 400, 'رقم الموبايل لازم يبقى ١١ رقم ويبدأ بـ 010 أو 011 أو 012 أو 015', 'phone');
  if (!Array.isArray(body.items) || body.items.length === 0) return bad(res, 400, 'السلة فاضية', 'items');
  if (body.items.length > 30) return bad(res, 400, 'عدد الأصناف كبير أوي', 'items');

  const priced = [];
  for (const raw of body.items) {
    const slug = String(raw?.slug ?? '');
    const qty = Number(raw?.qty);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20) return bad(res, 400, 'كمية غير صحيحة', 'items');
    const row = db.prepare('SELECT * FROM items WHERE slug = ?').get(slug);
    if (!row) return bad(res, 400, `صنف مش موجود: ${slug}`, 'items');
    if (!row.available) return bad(res, 409, `${row.name_ar} خلص دلوقتي`, 'items');
    priced.push({ slug: row.slug, name_ar: row.name_ar, price: row.price, qty });
  }

  if (fulfilment === 'delivery') {
    if (!AREAS.includes(area)) return bad(res, 400, 'اختار منطقة التوصيل من القايمة', 'area');
    if (address.length < 8) return bad(res, 400, 'اكتب العنوان بالتفصيل (شارع ورقم عمارة)', 'address');
  }

  const subtotal = priced.reduce((sum, i) => sum + i.price * i.qty, 0);
  if (subtotal < minOrder) return bad(res, 400, `أقل أوردر ${minOrder} ج`, 'items');
  const deliveryFee = fulfilment === 'pickup' ? 0 : freeOver && subtotal >= freeOver ? 0 : fee;
  const total = subtotal + deliveryFee;
  const now = new Date().toISOString();

  let code = orderCode();
  for (let i = 0; i < 5 && db.prepare('SELECT 1 FROM orders WHERE code = ?').get(code); i += 1) code = orderCode();

  const insert = db.prepare(`INSERT INTO orders
    (code, name, phone, area, address, notes, fulfilment, subtotal, delivery_fee, total, status, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'received', ?, ?)`);
  const info = insert.run(code, name, phone, area, address, notes, fulfilment, subtotal, deliveryFee, total, now, now);
  const orderId = Number(info.lastInsertRowid);
  const insertItem = db.prepare('INSERT INTO order_items (order_id, slug, name_ar, price, qty) VALUES (?, ?, ?, ?, ?)');
  for (const i of priced) insertItem.run(orderId, i.slug, i.name_ar, i.price, i.qty);

  res.status(201).json(orderPayload(code));
});

app.get('/api/orders/:code', (req, res) => {
  const order = orderPayload(String(req.params.code).toUpperCase());
  if (!order) return bad(res, 404, 'مفيش أوردر بالكود ده');
  res.json(order);
});

app.patch('/api/orders/:code/status', (req, res) => {
  if (req.get('x-kitchen-key') !== KITCHEN_KEY) return bad(res, 401, 'مش مسموح');
  const status = String(req.body?.status ?? '');
  if (!STATUSES.includes(status)) return bad(res, 400, `الحالة لازم تكون واحدة من: ${STATUSES.join(', ')}`);
  const code = String(req.params.code).toUpperCase();
  const exists = db.prepare('SELECT 1 FROM orders WHERE code = ?').get(code);
  if (!exists) return bad(res, 404, 'مفيش أوردر بالكود ده');
  db.prepare('UPDATE orders SET status = ?, updated_at = ? WHERE code = ?').run(status, new Date().toISOString(), code);
  res.json(orderPayload(code));
});

if (existsSync(dist)) {
  app.use(express.static(dist, { maxAge: '1h', index: false }));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(join(dist, 'index.html'));
  });
}

app.use((req, res) => bad(res, 404, 'مش موجود'));

app.listen(PORT, () => {
  console.log(`GAMR running on http://localhost:${PORT}`);
});
