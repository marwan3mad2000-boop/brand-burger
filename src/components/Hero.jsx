import { useEffect, useRef } from 'react';
import { Star, Ring, Sesame, Sticker } from './Icons.jsx';

export default function Hero({ onOrder, onMenu }) {
  const section = useRef(null);
  const stage = useRef(null);

  useEffect(() => {
    const el = section.current;
    const st = stage.current;
    if (!el || !st) return;
    let raf = 0;

    const paint = () => {
      raf = 0;
      const total = el.offsetHeight - window.innerHeight;
      const rect = el.getBoundingClientRect();
      const p = total > 0 ? Math.min(1, Math.max(0, -rect.top / total)) : 0;
      st.style.setProperty('--p', p.toFixed(4));
      st.classList.toggle('is-cta', p > 0.42);
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(paint);
    };

    paint();
    const reveal = setTimeout(() => st.classList.add('is-live'), 180);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      clearTimeout(reveal);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="hero" ref={section} id="top">
      <div className="hero-stage" ref={stage}>
        <div className="hero-glow" />

        <div className="piece p-chili" style={{ '--dur': '8s' }}>
          <div className="piece-inner"><img src="/assets/art/piece-chili.webp" alt="" width="420" height="85" loading="eager" decoding="async" /></div>
        </div>
        <div className="piece p-fries" style={{ '--dur': '9s' }}>
          <div className="piece-inner"><img src="/assets/art/piece-fries.webp" alt="" width="258" height="320" loading="eager" decoding="async" /></div>
        </div>
        <div className="piece p-ring" style={{ '--dur': '7s' }}><div className="piece-inner"><Ring /></div></div>
        <div className="piece p-star" style={{ '--dur': '6s' }}><div className="piece-inner"><Star /></div></div>
        <div className="piece p-star2" style={{ '--dur': '5s' }}><div className="piece-inner"><Star /></div></div>
        <div className="piece p-sesame" style={{ '--dur': '10s' }}><div className="piece-inner"><Sesame /></div></div>
        <div className="piece p-sticker" style={{ '--dur': '11s' }}><div className="piece-inner"><Sticker /></div></div>

        <div className="hero-burger">
          <img
            src="/assets/art/hero.webp"
            alt="جمر دوبل — برجر لحم بلدي مشوي على الجمر"
            width="1153"
            height="866"
            fetchpriority="high"
            decoding="async"
          />
        </div>

        <div className="hero-copy">
          <h1 className="hero-title">
            <span><i>برجر على</i></span>
            <span><i className="amber">الجمر</i></span>
          </h1>
          <p className="hero-sub">لحم بلدي بيتفرم كل يوم، عيش بريوش بنخبزه بنفسنا، وجمر مبيطفيش. توصيل في ٦ أكتوبر في نص ساعة.</p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={onOrder}>اطلب دلوقتي</button>
            <button className="btn btn-ghost" onClick={onMenu}>شوف المنيو</button>
          </div>
        </div>

        <div className="hero-hint">انزل</div>
      </div>
    </section>
  );
}
