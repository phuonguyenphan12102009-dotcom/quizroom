// Trộn câu hỏi và đáp án cho từng bài làm. Cùng seed (attemptId) luôn ra cùng thứ tự,
// nên tải lại trang hoặc xem kết quả vẫn thấy đúng thứ tự lúc làm bài.
// Đáp án vẫn lưu theo mã gốc (k), chỉ chữ cái hiển thị (d) là theo vị trí mới.
function hash(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  h = Math.imul(h ^ (h >>> 16), 2246822507); h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function shuffled(arr, seed) {
  const a = [...arr], r = rng(seed);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
// opt = { questions: trộn thứ tự câu, options: trộn đáp án / các ý }. Chữ cái hiển thị (d) luôn có.
export function shuffleExam(questions, seed, opt = {}) {
  const sq = !!(seed && opt.questions), so = !!(seed && opt.options);
  const list = sq ? [...questions].sort((x, y) => hash(seed + ':o:' + x.id) - hash(seed + ':o:' + y.id)) : [...questions];
  return list.map((q) => {
    if (q.type === 'mcq') return { ...q, options: (so ? shuffled(q.options, hash(seed + ':' + q.id)) : q.options).map((o, i) => ({ ...o, d: String.fromCharCode(65 + i) })) };
    if (q.type === 'tfm') return { ...q, items: (so ? shuffled(q.items, hash(seed + ':' + q.id)) : q.items).map((it, i) => ({ ...it, d: String.fromCharCode(97 + i) })) };
    return q;
  });
}
// Hiển thị đáp án theo chữ cái mới (d) của câu đã trộn
export const fmtAnsV = (q, a) => {
  if (q.type === 'mcq') return q.options.find((o) => o.k === a)?.d || '—';
  if (q.type === 'tf') return a === true ? 'Đúng' : a === false ? 'Sai' : '—';
  return q.items.map((i) => `${i.d}: ${a?.[i.k] === true ? 'Đ' : a?.[i.k] === false ? 'S' : '—'}`).join('  ');
};
export const fmtKeyV = (q) => q.type === 'mcq' ? q.options.find((o) => o.k === q.correct)?.d
  : q.type === 'tf' ? (q.correct ? 'Đúng' : 'Sai') : q.items.map((i) => `${i.d}: ${i.correct ? 'Đ' : 'S'}`).join('  ');
