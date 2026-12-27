import { useEffect, useState } from 'react';
import { getOrder } from '../lib/api.js';

const STEPS = [
  { key: 'received', label: 'استلمنا الأوردر' },
  { key: 'grilling', label: 'على الجمر' },
  { key: 'ready', label: 'جاهز' },
  { key: 'out', label: 'في الطريق ليك' },
  { key: 'done', label: 'وصل، بالهنا والشفا' }
];

const money = (n) => `${n} ج.م`;

export default function OrderTracker({ order: initial, code }) {
  const [order, setOrder] = useState(initial || null);
  const [error, setError] = useState('');
  const activeCode = initial?.code || code;

  useEffect(() => {
    setOrder(initial || null);
  }, [initial]);

  useEffect(() => {
    if (!activeCode) return;
    let alive = true;
    const load = async () => {
      try {
        const data = await getOrder(activeCode);
        if (alive) {
          setOrder(data);
          setError('');
        }
      } catch (e) {
        if (alive) setError(e.message);
      }
    };
    if (!initial) load();
    const id = setInterval(load, 20000);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, [activeCode, initial]);

  if (error && !order) return <p className="form-error">{error}</p>;
  if (!order) return <p className="track-note">بندور على الأوردر…</p>;

  const idx = STEPS.findIndex((s) => s.key === order.status);

  return (
    <div>
      <p className="track-note">كود الأوردر — احتفظ بيه عشان تتابع</p>
      <div className="order-code">{order.code}</div>

      <div className="track">
        {STEPS.map((s, i) => (
          <div key={s.key} className={`step${i < idx ? ' is-done' : i === idx ? ' is-now' : ' is-pending'}`}>
            <span className="step-dot" />
            <span className="step-label">{s.label}</span>
          </div>
        ))}
      </div>

      <div className="totals" style={{ marginTop: 18 }}>
        {order.items.map((l) => (
          <div key={l.slug}><span>{l.name_ar} × {l.qty}</span><span>{money(l.price * l.qty)}</span></div>
        ))}
        <div><span>التوصيل</span><span>{order.delivery_fee === 0 ? 'مجانًا' : money(order.delivery_fee)}</span></div>
        <div className="grand"><span>الإجمالي</span><b>{money(order.total)}</b></div>
      </div>

      <p className="track-note" style={{ marginTop: 12 }}>
        {order.fulfilment === 'pickup'
          ? 'استلام من الفرع — ٨٠٠ فدان، شارع محمد عيد.'
          : `توصيل: ${order.area} — ${order.address}`}
      </p>
      <p className="track-note">الحالة بتتحدث لوحدها كل ٢٠ ثانية.</p>
    </div>
  );
}
