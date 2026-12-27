import { useState } from 'react';

export default function Selector({ items, onAdd }) {
  const list = items.filter((i) => i.featured).slice(0, 5);
  const [active, setActive] = useState(0);
  const [swapKey, setSwapKey] = useState(0);
  if (!list.length) return null;
  const item = list[Math.min(active, list.length - 1)];

  const pick = (i) => {
    setActive(i);
    setSwapKey((k) => k + 1);
  };

  return (
    <section className="selector" id="signature">
      <div className="wrap">
        <div className="selector-head">
          <div>
            <p className="eyebrow">اللي الناس بترجعله</p>
            <h2 className="section-title">اختار <em>اللي على مزاجك</em></h2>
          </div>
          <p className="lead">كل صنف بيتعمل بعد الأوردر، مفيش حاجة معمولة ومسخنة.</p>
        </div>

        <div className="selector-grid">
          <div className="pick-list" role="tablist" aria-label="أصناف جمر">
            {list.map((it, i) => (
              <button
                key={it.slug}
                role="tab"
                aria-selected={i === active}
                className={`pick${i === active ? ' is-active' : ''}`}
                onClick={() => pick(i)}
              >
                <span className="pick-idx">{String(i + 1).padStart(2, '0')}</span>
                <span className="pick-name">{it.name_ar}<small>{it.name_en}</small></span>
                <span className="pick-price">{it.price} ج</span>
              </button>
            ))}
          </div>

          <div className="pick-stage">
            <div className={`pick-photo${swapKey ? ' is-swapping' : ''}`} key={swapKey}>
              <img src={`/assets/art/${item.image}`} alt={item.name_ar} width="1153" height="866" loading="lazy" decoding="async" />
              {item.tags[0] && <span className="pick-badge">{item.tags[0]}</span>}
            </div>
            <div className="pick-info">
              <h3 className="card-name" style={{ fontSize: '1.5rem' }}>{item.name_ar}</h3>
              <p className="pick-desc">{item.desc_ar}</p>
              <div className="pick-meta">
                <span className="chip">{item.kcal} كالوري</span>
                <span className="chip">لحم بلدي</span>
                {item.spicy && <span className="chip hot">حار</span>}
              </div>
              <div className="pick-buy">
                <span className="pick-total">{item.price} <small>ج.م</small></span>
                <button className="btn btn-primary" onClick={() => onAdd(item)}>ضيف للسلة</button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
