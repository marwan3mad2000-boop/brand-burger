import { useCallback, useEffect, useRef, useState } from 'react';
import Hero from './components/Hero.jsx';
import Marquee from './components/Marquee.jsx';
import Selector from './components/Selector.jsx';
import MenuGrid from './components/MenuGrid.jsx';
import Story from './components/Story.jsx';
import Footer from './components/Footer.jsx';
import CartDrawer from './components/Cart.jsx';
import { FlameMark, CartIcon } from './components/Icons.jsx';
import { getMenu, placeOrder } from './lib/api.js';
import { useCart } from './lib/cart.js';

export default function App() {
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [stuck, setStuck] = useState(false);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState('cart');
  const [activeOrder, setActiveOrder] = useState(null);
  const [trackCode, setTrackCode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const toastTimer = useRef(0);

  const items = data ? data.categories.flatMap((c) => c.items) : [];
  const cart = useCart(items);

  useEffect(() => {
    getMenu().then(setData).catch((e) => setLoadError(e.message));
  }, []);

  useEffect(() => {
    const onScroll = () => setStuck(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const flash = useCallback((msg) => {
    setToast(msg);
    clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(''), 2200);
  }, []);

  const addItem = (item) => {
    cart.add(item.slug);
    flash(`${item.name_ar} اتضاف للسلة`);
  };

  const openCart = () => { setView('cart'); setError(''); setOpen(true); };
  const scrollTo = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });

  const submitOrder = async (payload) => {
    setSubmitting(true);
    setError('');
    try {
      const order = await placeOrder(payload);
      setActiveOrder(order);
      setTrackCode('');
      setView('order');
      cart.clear();
      flash('الأوردر وصل للمطبخ');
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  };

  const track = (code) => {
    setActiveOrder(null);
    setTrackCode(code);
    setView('order');
    setOpen(true);
  };

  return (
    <>
      <header className={`topbar${stuck ? ' is-stuck' : ''}`}>
        <a className="brand" href="#top" aria-label="GAMR">
          <FlameMark className="brand-mark" />
          <span className="brand-word">GAMR<small>جمر</small></span>
        </a>
        <nav className="nav">
          <a href="#menu">المنيو</a>
          <a href="#signature">الأصناف</a>
          <a href="#story">الحكاية</a>
        </nav>
        <button className="cart-btn" onClick={openCart}>
          <CartIcon />
          السلة
          {cart.count > 0 && <span className="count">{cart.count}</span>}
        </button>
      </header>

      <main>
        <Hero onOrder={() => scrollTo('menu')} onMenu={() => scrollTo('menu')} />

        <Marquee />
        {loadError ? (
          <div className="wrap" style={{ padding: '80px 0' }}>
            <p className="form-error">{loadError}</p>
          </div>
        ) : !data ? (
          <div className="wrap" style={{ padding: '80px 0', color: 'var(--muted)' }}>بنحضر المنيو…</div>
        ) : (
          <>
            <Selector items={items} onAdd={addItem} />
            <Marquee alt />
            <MenuGrid categories={data.categories} onAdd={addItem} />
            <Story />
          </>
        )}
      </main>

      <Footer brand={data?.brand} onTrack={track} />

      <CartDrawer
        open={open}
        view={view}
        onClose={() => setOpen(false)}
        onView={setView}
        cart={cart}
        brand={data?.brand}
        activeOrder={activeOrder}
        trackCode={trackCode}
        onSubmit={submitOrder}
        submitting={submitting}
        error={error}
      />

      <div className={`toast${toast ? ' is-on' : ''}`}>{toast}</div>
    </>
  );
}
