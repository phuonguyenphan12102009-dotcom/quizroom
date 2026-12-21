'use client';
import { use, useEffect, useState } from 'react';
import AdminShell from '@/components/AdminShell';
import { api } from '@/lib/fmt';
const uid = () => 'q' + Math.random().toString(36).slice(2, 8);
const mk = (type) => type === 'mcq' ? { id: uid(), type, text: '', options: ['A', 'B', 'C', 'D'].map((k) => ({ k, text: '' })), correct: 'A', explanation: '' }
  : type === 'tf' ? { id: uid(), type, text: '', correct: true, explanation: '' }
  : { id: uid(), type, text: '', items: ['a', 'b', 'c', 'd'].map((k) => ({ k, text: '', correct: true })), explanation: '' };
const Seg = ({ v, set }) => <div className="seg"><button type="button" className={v ? 'on' : ''} onClick={() => set(true)}>Đúng</button><button type="button" className={!v ? 'on' : ''} onClick={() => set(false)}>Sai</button></div>;

function QEditor({ q, i, up, del }) {
  const set = (p) => up({ ...q, ...p });
  return (<div className={'card' + (q.flag ? ' flag' : '')}>
    <div className="row"><b>Câu {i + 1}</b><span className="pill">{q.type === 'mcq' ? 'Trắc nghiệm' : q.type === 'tf' ? 'Đúng/Sai' : 'Đúng/Sai nhiều ý'}</span>
      {q.flag && <span className="pill warn">Cần kiểm tra lại: {q.flag}</span>}<span className="grow" />
      {q.flag && <button className="btn ghost sm" onClick={() => set({ flag: '' })}>Đã kiểm tra</button>}
      <button className="btn ghost sm danger" onClick={del}>Xóa câu</button></div>
    <textarea aria-label={`Nội dung câu ${i + 1}`} value={q.text} onChange={(e) => set({ text: e.target.value })} placeholder="Nội dung câu hỏi" style={{ marginTop: 10 }} />
    {q.type === 'mcq' && q.options.map((o, j) => <label key={o.k} className={'opt' + (q.correct === o.k ? ' ok' : '')}>
      <input type="radio" name={q.id} checked={q.correct === o.k} onChange={() => set({ correct: o.k })} aria-label={`Đáp án đúng là ${o.k}`} /><span className="k">{o.k}</span>
      <input type="text" value={o.text} placeholder={`Phương án ${o.k}`} onChange={(e) => set({ options: q.options.map((x, n) => n === j ? { ...x, text: e.target.value } : x) })} /></label>)}
    {q.type === 'tf' && <div style={{ marginTop: 10 }}><span className="muted">Đáp án đúng: </span><Seg v={q.correct} set={(v) => set({ correct: v })} /></div>}
    {q.type === 'tfm' && q.items.map((o, j) => <div key={o.k} className={'opt' + (o.correct ? ' ok' : '')}><span className="k">{o.k}</span>
      <input type="text" value={o.text} placeholder={`Ý ${o.k}`} onChange={(e) => set({ items: q.items.map((x, n) => n === j ? { ...x, text: e.target.value } : x) })} />
      <Seg v={o.correct} set={(v) => set({ items: q.items.map((x, n) => n === j ? { ...x, correct: v } : x) })} /></div>)}
    <input className="input" style={{ marginTop: 10 }} value={q.explanation || ''} onChange={(e) => set({ explanation: e.target.value })} placeholder="Giải thích (không bắt buộc)" aria-label="Giải thích" />
  </div>);
}

function Editor({ id }) {
  const isNew = id === 'new';
  const [e, setE] = useState({ title: '', description: '', status: 'open', category: '', listed: true, time_limit_min: '', show_explanations: true, shuffle_questions: true, shuffle_options: true, questions: [] });
  const [msg, setMsg] = useState(''); const [err, setErr] = useState(''); const [busy, setBusy] = useState(false); const [regrade, setRegrade] = useState(true); const [slug, setSlug] = useState('');
  useEffect(() => { if (!isNew) api('/api/admin/exams/' + id).then((d) => { setE({ ...d, time_limit_min: d.time_limit_min || '' }); setSlug(d.slug); }).catch((x) => setErr(x.message)); }, [id]);
  const upQ = (i, q) => setE((s) => ({ ...s, questions: s.questions.map((x, n) => n === i ? q : x) }));
  const upload = async (file) => {
    if (!file) return; setErr(''); setMsg('Đang đọc file…');
    const fd = new FormData(); fd.append('file', file);
    const r = await fetch('/api/admin/import', { method: 'POST', body: fd }); const d = await r.json();
    if (!r.ok) { setMsg(''); return setErr(d.error); }
    setE((s) => ({ ...s, title: s.title || file.name.replace(/\.[^.]+$/, ''), questions: [...s.questions, ...d.questions] }));
    const fl = d.questions.filter((q) => q.flag).length;
    setMsg(`Đã nhận diện ${d.questions.length} câu${fl ? `, ${fl} câu cần kiểm tra lại` : ''}. ${d.warning || ''} Hãy xem trước bên dưới rồi bấm Lưu.`);
  };
  const save = async () => {
    setErr(''); const fl = e.questions.filter((q) => q.flag).length;
    if (fl && !confirm(`Còn ${fl} câu đang gắn cờ “Cần kiểm tra lại”. Vẫn lưu?`)) return;
    setBusy(true);
    try {
      const body = { ...e, time_limit_min: Number(e.time_limit_min) || null };
      if (isNew) { const d = await api('/api/admin/exams', { method: 'POST', body }); location.href = '/admin/exam/' + d.id; }
      else { const d = await api('/api/admin/exams/' + id, { method: 'PUT', body: { ...body, regrade } }); setMsg(`Đã lưu. Link làm bài không đổi.${regrade ? ` Đã tính lại điểm cho ${d.regraded} bài đã nộp.` : ''}`); }
    } catch (x) { setErr(x.message); } setBusy(false);
  };
  return (<>
    <h1>{isNew ? 'Tạo đề mới' : 'Sửa đề thi'}</h1>
    {slug && <p className="muted">Link làm bài: <b>{typeof location !== 'undefined' ? location.origin : ''}/q/{slug}</b></p>}
    <div className="banner"><div><h2>Nhập từ file</h2><span className="muted">.docx (khuyên dùng), .pdf có chữ, .txt, .md. Đáp án đúng là phần được gạch dưới.</span></div>
      <label className="btn" style={{ cursor: 'pointer' }}>Chọn file<input type="file" hidden accept=".docx,.pdf,.txt,.md" onChange={(x) => { upload(x.target.files[0]); x.target.value = ''; }} /></label></div>
    {msg && <p role="status" style={{ color: 'var(--green-d)' }}>{msg}</p>}{err && <p className="err" role="alert">{err}</p>}
    <label className="f" htmlFor="t">Tên đề thi</label><input id="t" className="input" value={e.title} onChange={(x) => setE({ ...e, title: x.target.value })} />
    <label className="f" htmlFor="d">Mô tả</label><textarea id="d" value={e.description} onChange={(x) => setE({ ...e, description: x.target.value })} />
    <div className="row" style={{ marginTop: 6 }}>
      <div><label className="f" htmlFor="tm">Thời gian (phút, bỏ trống nếu không giới hạn)</label><input id="tm" className="input" type="number" min="1" value={e.time_limit_min} onChange={(x) => setE({ ...e, time_limit_min: x.target.value })} /></div>
      <div><label className="f" htmlFor="st">Trạng thái</label><select id="st" value={e.status} onChange={(x) => setE({ ...e, status: x.target.value })}><option value="open">Mở</option><option value="closed">Đóng</option></select></div>
      <div><label className="f" htmlFor="cg">Phân loại (ví dụ: Toán 12)</label><input id="cg" className="input" value={e.category || ''} onChange={(x) => setE({ ...e, category: x.target.value })} /></div>
      <label className="row" style={{ marginTop: 24 }}><input type="checkbox" checked={e.listed !== false} onChange={(x) => setE({ ...e, listed: x.target.checked })} />Hiện trên trang chủ</label>
      <label className="row" style={{ marginTop: 24 }}><input type="checkbox" checked={e.show_explanations} onChange={(x) => setE({ ...e, show_explanations: x.target.checked })} />Hiện giải thích sau khi nộp</label>
      <label className="row" style={{ marginTop: 24 }}><input type="checkbox" checked={!!e.shuffle_questions} onChange={(x) => setE({ ...e, shuffle_questions: x.target.checked })} />Trộn thứ tự câu hỏi</label>
      <label className="row" style={{ marginTop: 24 }}><input type="checkbox" checked={!!e.shuffle_options} onChange={(x) => setE({ ...e, shuffle_options: x.target.checked })} />Trộn đáp án (A, B, C, D)</label></div>
    <h2 style={{ marginTop: 26 }}>Câu hỏi ({e.questions.length})</h2>
    {!e.questions.length && <div className="empty"><b>Chưa có câu hỏi</b><p className="muted">Tải file lên hoặc thêm câu bằng các nút bên dưới.</p></div>}
    {e.questions.map((q, i) => <QEditor key={q.id} q={q} i={i} up={(v) => upQ(i, v)} del={() => setE({ ...e, questions: e.questions.filter((_, n) => n !== i) })} />)}
    <div className="row">{[['mcq', 'Trắc nghiệm'], ['tf', 'Đúng/Sai'], ['tfm', 'Đúng/Sai nhiều ý']].map(([t, l]) => <button key={t} className="btn ghost" onClick={() => setE({ ...e, questions: [...e.questions, mk(t)] })}>Thêm câu {l}</button>)}</div>
    <div className="row" style={{ margin: '24px 0' }}>
      <button className="btn" disabled={busy} onClick={save}>{isNew ? 'Lưu và xuất bản đề' : 'Lưu thay đổi'}</button>
      {!isNew && <label className="row"><input type="checkbox" checked={regrade} onChange={(x) => setRegrade(x.target.checked)} />Tính lại điểm cho toàn bộ bài đã nộp</label>}</div>
  </>);
}
export default function Page({ params }) { const { id } = use(params); return <AdminShell><Editor id={id} /></AdminShell>; }
