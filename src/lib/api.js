const json = (res) => res.json().catch(() => ({}));

export async function getMenu() {
  const res = await fetch('/api/menu');
  if (!res.ok) throw new Error('مش قادرين نجيب المنيو دلوقتي');
  return json(res);
}

export async function placeOrder(payload) {
  const res = await fetch('/api/orders', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await json(res);
  if (!res.ok) {
    const err = new Error(data.error || 'الأوردر مترفض');
    err.field = data.field;
    throw err;
  }
  return data;
}

export async function getOrder(code) {
  const res = await fetch(`/api/orders/${encodeURIComponent(code)}`);
  const data = await json(res);
  if (!res.ok) throw new Error(data.error || 'مفيش أوردر بالكود ده');
  return data;
}
