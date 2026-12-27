const WORDS = ['مشوي على الجمر', 'لحم بلدي', 'عيش بنخبزه', '٦ أكتوبر', 'GAMR', 'توصيل في نص ساعة'];

export default function Marquee({ alt = false }) {
  const row = (
    <div className="marquee-track" aria-hidden="true">
      {[...WORDS, ...WORDS, ...WORDS, ...WORDS].map((w, i) => (
        <span className="marquee-item" key={i}>{w}</span>
      ))}
    </div>
  );
  return <div className={`marquee${alt ? ' alt' : ''}`}>{row}</div>;
}
