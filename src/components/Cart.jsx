import { useState } from 'react';
import { EmptyBag } from './Icons.jsx';
import OrderTracker from './OrderTracker.jsx';

const AREAS = ['٨٠٠ فدان', 'الحي الأول', 'الحي الثاني', 'الحي السابع', 'الحي الحادي عشر', 'المنطقة الصناعية', 'حدائق أكتوبر'];

const money = (n) => `${n} ج.م`;

export default function CartDrawer({
  open, view, onClose, onView, cart, brand, activeOrder, trackCode,
  onSubmit, submitting, error
}) {
  const [form, setForm] = useState({ name: '', phone: '', area: AREAS[0], address: '', notes: '', fulfilment: 'delivery' });
  const [errors, setErrors] = useState({});

  const fee = Number(brand?.delivery_fee ?? 15);
  const freeOver = Number(brand?.free_delivery_over ?? 350);
  const minOrder = Number(brand?.min_order ?? 60);
  const delivery = form.fulfilment === 'pickup' || (freeOver && cart.subtotal >= freeOver) ? 0 : fee;
  const total = cart.subtotal + delivery;
  const belowMin = cart.subtotal > 0 && cart.subtotal < minOrder;

  const set = (k) => (e) => {
    setForm((f) => ({ ...f, [k]: e.target.value }));
    setErrors((x) => ({ ...x, [k]: undefined }));
  };

  const validate = () => {
    const next = {};
    if (form.name.trim().length < 3) next.name = 'اكتب اسمك كامل';
    if (!/^01[0125]\d{8}$/.test(form.phone.replace(/[\s-]/g, ''))) next.phone = 'رقم موبايل مصري: ١١ رقم يبدأ بـ 010/011/012/015';
    if (form.fulfilment === 'delivery' && form.address.trim().length < 8) next.address = 'اكتب الشارع ورقم العمارة';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit({
      ...form,
      phone: form.phone.replace(/[\s-]/g, ''),
      items: cart.lines.map((l) => ({ slug: l.slug, qty: l.qty }))
    });
  };

  const title = view === 'order' ? 'أوردرك' : view === 'checkout' ? 'بيانات التوصيل' : 'السلة';

  return (
    <>
      <div className={`scrim${open ? ' is-open' : ''}`} onClick={onClose} />
      <aside className={`drawer${open ? ' is-open' : ''}`} aria-hidden={!open} aria-label="السلة">
        <div className="drawer-head">
          <h3>{title}</h3>
          <button className="icon-btn" onClick={onClose} aria-label="قفل">✕</button>
        </div>

        <div className="drawer-body">
          {view === 'order' ? (
            <OrderTracker order={activeOrder} code={trackCode} />
          ) : view === 'checkout' ? (
            <form id="checkout-form" onSubmit={submit} className="drawer-body" style={{ padding: 0, overflow: 'visible' }}>
              <div className="seg" role="group" aria-label="طريقة الاستلام">
                <button type="button" className={form.fulfilment === 'delivery' ? 'is-on' : ''} onClick={() => setForm((f) => ({ ...f, fulfilment: 'delivery' }))}>توصيل</button>
                <button type="button" className={form.fulfilment === 'pickup' ? 'is-on' : ''} onClick={() => setForm((f) => ({ ...f, fulfilment: 'pickup' }))}>استلام من الفرع</button>
              </div>

              <div className={`field${errors.name ? ' has-error' : ''}`}>
                <label htmlFor="f-name">الاسم</label>
                <input id="f-name" value={form.name} onChange={set('name')} placeholder="مروان عماد" autoComplete="name" />
                {errors.name && <span className="err">{errors.name}</span>}
              </div>

              <div className={`field${errors.phone ? ' has-error' : ''}`}>
                <label htmlFor="f-phone">الموبايل</label>
                <input id="f-phone" value={form.phone} onChange={set('phone')} placeholder="01012345678" inputMode="tel" autoComplete="tel" dir="ltr" />
                {errors.phone && <span className="err">{errors.phone}</span>}
              </div>

              {form.fulfilment === 'delivery' && (
                <>
                  <div className="field">
                    <label htmlFor="f-area">المنطقة</label>
                    <select id="f-area" value={form.area} onChange={set('area')}>
                      {AREAS.map((a) => <option key={a} value={a}>{a}</option>)}
                    </select>
                  </div>
                  <div className={`field${errors.address ? ' has-error' : ''}`}>
                    <label htmlFor="f-address">العنوان</label>
                    <textarea id="f-address" rows="2" value={form.address} onChange={set('address')} placeholder="شارع محمد عيد، عمارة ١٢، الدور التالت" />
                    {errors.address && <span className="err">{errors.address}</span>}
                  </div>
                </>
              )}

              <div className="field">
                <label htmlFor="f-notes">ملاحظات (اختياري)</label>
                <input id="f-notes" value={form.notes} onChange={set('notes')} placeholder="من غير مخلل، الصوص لوحده" />
              </div>

              {error && <p className="form-error">{error}</p>}
            </form>
          ) : cart.lines.length === 0 ? (
            <div className="empty">
              <EmptyBag />
              <p>السلة فاضية. اختار حاجة من المنيو.</p>
              <button className="btn btn-ghost" style={{ marginTop: 12 }} onClick={onClose}>شوف المنيو</button>
            </div>
          ) : (
            cart.lines.map((l) => (
              <div className="line" key={l.slug}>
                <div className="line-img"><img src={`/assets/art/${l.item.image}`} alt="" width="1153" height="866" loading="lazy" /></div>
                <div>
                  <div className="line-name">{l.item.name_ar}</div>
                  <div className="line-price">{money(l.item.price)}</div>
                </div>
                <div className="qty">
                  <button onClick={() => cart.setQty(l.slug, l.qty - 1)} aria-label="قلل">−</button>
                  <span>{l.qty}</span>
                  <button onClick={() => cart.setQty(l.slug, l.qty + 1)} aria-label="زود">+</button>
                </div>
              </div>
            ))
          )}
        </div>

        {view !== 'order' && cart.lines.length > 0 && (
          <div className="drawer-foot">
            <div className="totals">
              <div><span>المجموع</span><span>{money(cart.subtotal)}</span></div>
              <div><span>التوصيل</span><span>{delivery === 0 ? 'مجانًا' : money(delivery)}</span></div>
              <div className="grand"><span>الإجمالي</span><b>{money(total)}</b></div>
            </div>
            {belowMin && <p className="form-error" style={{ marginBottom: 8 }}>أقل أوردر {minOrder} ج</p>}
            {view === 'cart' ? (
              <button className="btn btn-primary submit" onClick={() => onView('checkout')} disabled={belowMin}>
                كمّل الأوردر
              </button>
            ) : (
              <button className="btn btn-primary submit" type="submit" form="checkout-form" disabled={submitting || belowMin}>
                {submitting ? 'بنبعت…' : `أكد الأوردر — ${money(total)}`}
              </button>
            )}
          </div>
        )}
      </aside>
    </>
  );
}
