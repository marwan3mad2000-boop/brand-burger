export function FlameMark({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 64 64" aria-hidden="true">
      <path d="M32 6c11 10 17 17 17 25a17 17 0 0 1-34 0c0-8 6-15 17-25Z" fill="var(--ember)" />
      <path d="M32 26c6 6 9 9 9 14a9 9 0 0 1-18 0c0-5 3-8 9-14Z" fill="var(--amber)" />
    </svg>
  );
}

export function Star({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M50 2c4 26 22 44 48 48-26 4-44 22-48 48-4-26-22-44-48-48C28 46 46 28 50 2Z" fill="var(--amber)" />
    </svg>
  );
}

export function Ring({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="40" fill="none" stroke="var(--amber)" strokeWidth="10" opacity="0.9" />
      <circle cx="50" cy="50" r="40" fill="none" stroke="var(--cream)" strokeWidth="2" opacity="0.5" />
    </svg>
  );
}

export function Sesame({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <ellipse cx="34" cy="38" rx="20" ry="10" fill="var(--cream)" opacity="0.9" transform="rotate(-18 34 38)" />
      <ellipse cx="66" cy="56" rx="17" ry="8" fill="var(--amber)" opacity="0.85" transform="rotate(24 66 56)" />
      <ellipse cx="48" cy="76" rx="14" ry="7" fill="var(--cream)" opacity="0.6" transform="rotate(-8 48 76)" />
    </svg>
  );
}

export function Sticker({ className = '' }) {
  return (
    <svg className={className} viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="var(--cream)" />
      <circle cx="50" cy="50" r="46" fill="none" stroke="var(--ink)" strokeWidth="2" strokeDasharray="3 5" opacity="0.4" />
      <text x="50" y="46" textAnchor="middle" fontFamily="Anton, sans-serif" fontSize="30" fill="var(--ink)">GAMR</text>
      <text x="50" y="66" textAnchor="middle" fontFamily="Cairo, sans-serif" fontWeight="800" fontSize="15" fill="var(--ember)">على الجمر</text>
    </svg>
  );
}

export function CartIcon({ className = '' }) {
  return (
    <svg className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M6 6h15l-1.5 9h-12z" />
      <path d="M6 6 5 3H2" />
      <circle cx="9" cy="20" r="1.4" />
      <circle cx="18" cy="20" r="1.4" />
    </svg>
  );
}

export function EmptyBag({ className = '' }) {
  return (
    <svg className={className} width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <path d="M5 8h14l-1.2 12H6.2z" />
      <path d="M9 8V6a3 3 0 0 1 6 0v2" />
    </svg>
  );
}
