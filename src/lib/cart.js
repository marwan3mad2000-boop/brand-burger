import { useCallback, useEffect, useMemo, useState } from 'react';

const KEY = 'gamr.cart.v1';

function read() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '[]');
    if (!Array.isArray(raw)) return [];
    return raw.filter((l) => l && typeof l.slug === 'string' && Number.isInteger(l.qty) && l.qty > 0);
  } catch {
    return [];
  }
}

export function useCart(items) {
  const [lines, setLines] = useState(read);

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(lines));
  }, [lines]);

  const bySlug = useMemo(() => new Map(items.map((i) => [i.slug, i])), [items]);

  const add = useCallback((slug, qty = 1) => {
    setLines((prev) => {
      const found = prev.find((l) => l.slug === slug);
      if (found) return prev.map((l) => (l.slug === slug ? { ...l, qty: Math.min(20, l.qty + qty) } : l));
      return [...prev, { slug, qty }];
    });
  }, []);

  const setQty = useCallback((slug, qty) => {
    setLines((prev) => (qty <= 0 ? prev.filter((l) => l.slug !== slug) : prev.map((l) => (l.slug === slug ? { ...l, qty: Math.min(20, qty) } : l))));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const detailed = lines
    .map((l) => ({ ...l, item: bySlug.get(l.slug) }))
    .filter((l) => l.item);

  const count = detailed.reduce((n, l) => n + l.qty, 0);
  const subtotal = detailed.reduce((n, l) => n + l.item.price * l.qty, 0);

  return { lines: detailed, count, subtotal, add, setQty, clear };
}
