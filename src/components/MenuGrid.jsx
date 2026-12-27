import { useState } from 'react';

export default function MenuGrid({ categories, onAdd }) {
  const [tab, setTab] = useState('all');
  const all = categories.flatMap((c) => c.items);
  const shown = tab === 'all' ? all : all.filter((i) => i.category === tab);

  return (
    <section className="menu-section" id="menu">
      <div className="wrap">
        <p className="eyebrow">المنيو كامل</p>
        <h2 className="section-title">كل حاجة <em>على الجمر</em></h2>

        <div className="tabs" role="tablist" aria-label="أقسام المنيو">
          <button role="tab" aria-selected={tab === 'all'} className={`tab${tab === 'all' ? ' is-active' : ''}`} onClick={() => setTab('all')}>
            الكل
          </button>
          {categories.map((c) => (
            <button
              key={c.slug}
              role="tab"
              aria-selected={tab === c.slug}
              className={`tab${tab === c.slug ? ' is-active' : ''}`}
              onClick={() => setTab(c.slug)}
            >
              {c.name_ar}
            </button>
          ))}
        </div>

        <div className="grid">
          {shown.map((item) => (
            <article className={`card${item.available ? '' : ' is-out'}`} key={item.slug}>
              {item.tags[0] && <span className="card-tag">{item.tags[0]}</span>}
              <div className="card-media">
                <img src={`/assets/art/${item.image}`} alt={item.name_ar} width="1153" height="866" loading="lazy" decoding="async" />
              </div>
              <div className="card-body">
                <span className="card-en">{item.name_en}</span>
                <h3 className="card-name">{item.name_ar}</h3>
                <p className="card-desc">{item.desc_ar}</p>
                <div className="card-foot">
                  <span className="card-price">{item.price}<span>ج.م</span></span>
                  <button
                    className="add-btn"
                    aria-label={`ضيف ${item.name_ar} للسلة`}
                    onClick={() => onAdd(item)}
                    disabled={!item.available}
                  >
                    +
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
