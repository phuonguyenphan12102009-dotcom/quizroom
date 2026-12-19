export const fmtAns = (q, a) => {
  if (q.type === 'mcq') return a || '—';
  if (q.type === 'tf') return a === true ? 'Đúng' : a === false ? 'Sai' : '—';
  return q.items.map((i) => `${i.k}: ${a?.[i.k] === true ? 'Đ' : a?.[i.k] === false ? 'S' : '—'}`).join('  ');
};
export const fmtKey = (q) => q.type === 'mcq' ? q.correct : q.type === 'tf' ? (q.correct ? 'Đúng' : 'Sai')
  : q.items.map((i) => `${i.k}: ${i.correct ? 'Đ' : 'S'}`).join('  ');
export const fmtTime = (ms) => { const s = Math.max(0, Math.floor(ms / 1000)); const p = (n) => String(n).padStart(2, '0'); return `${p(Math.floor(s / 3600))}:${p(Math.floor(s / 60) % 60)}:${p(s % 60)}`; };
export async function api(url, opt = {}) {
  const r = await fetch(url, { ...opt, headers: { 'Content-Type': 'application/json' }, body: opt.body ? JSON.stringify(opt.body) : undefined });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(new Error(d.error || 'Có lỗi xảy ra.'), { status: r.status });
  return d;
}
