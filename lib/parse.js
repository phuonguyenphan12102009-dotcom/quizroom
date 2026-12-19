// Nhận diện đề từ .docx/.pdf/.txt/.md. Chữ gạch dưới được đánh dấu bằng \u0001...\u0002.
const U1 = '\u0001', U2 = '\u0002';
const plain = (s) => s.replace(/[\u0001\u0002]/g, '');
const segs = (s) => [...s.matchAll(/\u0001([^\u0002]*)\u0002/g)].map((m) => m[1].trim()).filter(Boolean);
const hasU = (s) => s.includes(U1);
const uid = () => 'q' + Math.random().toString(36).slice(2, 8);
const TAIL = /\s*[(\[]?\s*(Đúng|Sai)\s*(?:\/|,|hoặc)?\s*(Đúng|Sai)?\s*[)\]]?\s*$/i;
const pick = (ss) => { const j = ss.join(' ').toLowerCase(); const d = /đúng/.test(j), s = /\bsai\b/.test(j); return d && !s ? true : s && !d ? false : null; };

function htmlToLines(html) {
  return html.replace(/<u>/g, U1).replace(/<\/u>/g, U2).replace(/<\/(p|li|h\d|tr)>|<br\s*\/?>/g, '\n').replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
    .split('\n').map((l) => l.trim()).filter(Boolean);
}
const textToLines = (t) => t.replace(/<u>/g, U1).replace(/<\/u>/g, U2).replace(/__([^_]+)__/g, U1 + '$1' + U2).split(/\r?\n/).map((l) => l.trim()).filter(Boolean);

function finalize(c, noUnderline) {
  const flags = []; const q = { id: uid(), text: plain(c.stem).trim(), explanation: c.expl || '' };
  if (hasU(c.stem) && c.opts.length) flags.push('Phần đề bài có chữ gạch dưới, có thể gạch nhầm');
  if (c.opts.length >= 2) {
    q.type = 'mcq'; q.options = c.opts.map((o) => ({ k: o.k, text: plain(o.text).trim() }));
    const u = c.opts.filter((o) => o.u);
    if (u.length === 1) q.correct = u[0].k;
    else if (c.ans && /^[A-D]$/i.test(c.ans.trim())) q.correct = c.ans.trim().toUpperCase();
    else { q.correct = c.opts[0].k; flags.push(u.length === 0 ? (noUnderline ? 'Không có gạch dưới trong định dạng này, hãy chọn đáp án' : 'Không có đáp án nào được gạch dưới') : 'Có nhiều hơn 1 đáp án gạch dưới'); }
  } else if (c.items.length >= 2) {
    q.type = 'tfm'; const pairs = {};
    if (c.ans) for (const m of c.ans.matchAll(/([a-d])\s*[-:=)]?\s*(Đúng|Sai)/gi)) pairs[m[1].toLowerCase()] = /đúng/i.test(m[2]);
    q.items = c.items.map((i) => {
      let v = pick(segs(i.text)); if (v === null && i.u) v = true; if (v === null) v = pairs[i.k];
      if (v === undefined || v === null) { flags.push(`Ý ${i.k} chưa xác định Đúng/Sai`); v = false; }
      return { k: i.k, text: plain(i.text).replace(TAIL, '').trim(), correct: v };
    });
  } else {
    q.type = 'tf'; let v = pick(segs(c.stem)); if (v === null) v = c.pick ?? null;
    if (v === null && c.ans) v = /đúng/i.test(c.ans) ? true : /sai/i.test(c.ans) ? false : null;
    if (v === null) { v = true; flags.push('Chưa xác định Đúng/Sai'); }
    q.text = q.text.replace(TAIL, '').trim(); q.correct = v;
  }
  q.flag = flags.join('; '); return q;
}

export function parseLines(lines, noUnderline = false) {
  const out = []; let c = null; let last = null;
  const flush = () => { if (c && c.stem.trim()) out.push(finalize(c, noUnderline)); c = null; last = null; };
  for (const raw of lines) {
    const p = plain(raw); let m;
    if ((m = /^(?:Câu|Bài)\s*\d+\s*[.:)]\s*(.*)$/i.exec(p))) { flush(); c = { stem: raw.replace(/^\u0001?(?:Câu|Bài)\s*\d+\s*[.:)]\s*/i, ''), opts: [], items: [], expl: '' }; last = 'stem'; continue; }
    if (!c) continue;
    if ((m = /^(?:Đáp án|ĐA)\s*[:.]\s*(.+)$/i.exec(p))) { c.ans = m[1]; continue; }
    if ((m = /^(?:Giải thích|Lời giải)\s*[:.]\s*(.*)$/i.exec(p))) { c.expl = m[1]; last = 'expl'; continue; }
    if ((m = /^([A-D])\s*[.)]\s*(.*)$/.exec(p))) { c.opts.push({ k: m[1], text: raw.replace(/^\u0001?[A-D]\u0002?\s*[.)]\u0002?\s*/, ''), u: hasU(raw) }); last = 'opt'; continue; }
    if ((m = /^([a-d])\s*[.)]\s*(.*)$/.exec(p))) { c.items.push({ k: m[1], text: raw.replace(/^\u0001?[a-d]\u0002?\s*[.)]\u0002?\s*/, ''), u: hasU(raw) }); last = 'item'; continue; }
    if (/^(Đúng|Sai)$/i.test(p) && !c.opts.length && !c.items.length) { if (hasU(raw)) c.pick = /đúng/i.test(p); continue; }
    if (last === 'expl') c.expl += ' ' + p;
    else if (last === 'opt') c.opts.at(-1).text += ' ' + raw;
    else if (last === 'item') c.items.at(-1).text += ' ' + raw;
    else c.stem += ' ' + raw;
  }
  flush(); return out;
}

export async function parseFile(name, buf) {
  const ext = name.split('.').pop().toLowerCase(); let lines, warning = '', noU = false;
  if (ext === 'docx') {
    const mammoth = (await import('mammoth')).default;
    const { value } = await mammoth.convertToHtml({ buffer: buf }, { styleMap: ['u => u'] });
    lines = htmlToLines(value);
  } else if (ext === 'pdf') {
    const pdf = (await import('pdf-parse/lib/pdf-parse.js')).default;
    const { text } = await pdf(buf);
    if (!text || text.trim().length < 50) throw new Error('PDF này là bản scan, không có lớp chữ để đọc. Hãy dùng file .docx hoặc nhập tay.');
    lines = textToLines(text); noU = true;
    warning = 'PDF không giữ được chữ gạch dưới nên hãy kiểm tra và chọn lại đáp án đúng ở bước xem trước. Nên dùng .docx để nhận diện tự động.';
  } else if (ext === 'txt' || ext === 'md') { lines = textToLines(buf.toString('utf8')); noU = true; }
  else throw new Error('Chỉ hỗ trợ file .docx, .pdf, .txt, .md.');
  const questions = parseLines(lines, noU);
  if (!questions.length) throw new Error('Không nhận diện được câu hỏi nào. Mỗi câu cần bắt đầu bằng "Câu 1." và đáp án bằng "A.", "B."…');
  return { questions, warning };
}
