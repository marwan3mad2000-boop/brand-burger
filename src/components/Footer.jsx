import { useState } from 'react';
import { FlameMark } from './Icons.jsx';

export default function Footer({ brand, onTrack }) {
  const [code, setCode] = useState('');
  const submit = (e) => {
    e.preventDefault();
    if (code.trim()) onTrack(code.trim().toUpperCase());
  };
  return (
    <footer className="footer">
      <div className="wrap">
        <div className="footer-grid">
          <div className="footer-brand">
            <div className="brand" style={{ marginBottom: 14 }}>
              <FlameMark className="brand-mark" />
              <span className="brand-word">GAMR<small>جمر</small></span>
            </div>
            <p>برجر لحم بلدي مشوي على الجمر.</p>
            <p>{brand?.city || '٦ أكتوبر'}</p>
          </div>
          <div>
            <h4>الفرع</h4>
            <p>{brand?.address || '٨٠٠ فدان، ٦ أكتوبر'}</p>
            <p>{brand?.hours || 'يوميًا من ١ لـ ٢ بالليل'}</p>
            <a href={`tel:${(brand?.phone || '').replace(/\s/g, '')}`}>{brand?.phone}</a>
          </div>
          <div>
            <h4>الموقع</h4>
            <a href="#menu">المنيو</a>
            <a href="#signature">الأصناف</a>
            <a href="#story">الحكاية</a>
          </div>
          <div>
            <h4>تتبع أوردر</h4>
            <p>اكتب كود الأوردر اللي وصلك.</p>
            <form className="track-form" onSubmit={submit}>
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="GM-XXXXX"
                aria-label="كود الأوردر"
                spellCheck="false"
              />
              <button type="submit">تتبع</button>
            </form>
          </div>
        </div>
        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} GAMR — كل الحقوق محفوظة.</span>
          <span>صور المنتجات من Pexels، التصميم والكود لـ GAMR.</span>
        </div>
      </div>
    </footer>
  );
}
