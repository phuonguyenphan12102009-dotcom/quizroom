'use client';
import { use, useEffect, useMemo, useRef, useState } from 'react';
import { api, fmtTime } from '@/lib/fmt';
import { shuffleExam, fmtAnsV, fmtKeyV } from '@/lib/shuffle';
export default function Take({ params }) {
  const { slug } = use(params); const KEY = 'qr:' + slug;
  const [ex, setEx] = useState(null); const [err, setErr] = useState(''); const [name, setName] = useState('');
  const [run, setRun] = useState(null); // {attemptId,name,startedAt,answers}
  const [res, setRes] = useState(null); const [now, setNow] = useState(Date.now()); const sent = useRef(false);
  useEffect(() => {
    api('/api/exams/' + slug).then((d) => {
      setEx(d);
      // Chỉ khôi phục bài ĐANG làm dở (tránh mất bài khi F5). Bài đã nộp hoặc hết giờ thì bỏ, mỗi lần mở link là một lần làm mới.
      try {
        const s = JSON.parse(localStorage.getItem(KEY) || 'null');
        if (s && s.run && !s.res) {
          const lim = d.time_limit_min ? d.time_limit_min * 60000 : 0;
          if (!lim || Date.now() - new Date(s.run.startedAt).getTime() < lim) setRun(s.run); else localStorage.removeItem(KEY);
        } else if (s) localStorage.removeItem(KEY);
      } catch {}
    }).catch((e) => setErr(e.message));
  }, [slug]);
  useEffect(() => { try { if (run && !res) localStorage.setItem(KEY, JSON.stringify({ run, res: null })); else if (res) localStorage.removeItem(KEY); } catch {} }, [run, res]); // tự lưu nháp khi đang làm, nộp xong thì xóa
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t); }, []);
  const sh = { questions: !!ex?.shuffle_questions, options: !!ex?.shuffle_options }; // admin bật/tắt trong trang sửa đề
  const qs = useMemo(() => (ex ? shuffleExam(ex.questions, run?.attemptId, sh) : []), [ex, run?.attemptId]);
  const total = ex?.questions.length || 0, limit = ex?.time_limit_min ? ex.time_limit_min * 60000 : 0;
  const started = run ? new Date(run.startedAt).getTime() : 0, left = limit ? started + limit - now : 0;
  const answered = run && ex ? ex.questions.filter((q) => { const a = run.answers[q.id]; return q.type === 'tfm' ? a && Object.keys(a).length === q.items.length : a !== undefined; }).length : 0;
  const start = async () => { try { const d = await api(`/api/exams/${slug}/start`, { method: 'POST', body: { name } }); setRun({ ...d, answers: {} }); } catch (e) { setErr(e.message); } };
  const submit = async (force) => {
    if (sent.current) return; if (!force && answered < total && !confirm(`Bạn còn ${total - answered} câu chưa trả lời. Nộp bài ngay?`)) return;
    sent.current = true;
    try { setRes(await api(`/api/exams/${slug}/submit`, { method: 'POST', body: { attemptId: run.attemptId, answers: run.answers } })); } catch (e) { setErr(e.message); sent.current = false; }
  };
  useEffect(() => { if (run && !res && limit && left <= 0) submit(true); }, [left]);
  const again = () => { try { localStorage.removeItem(KEY); } catch {} sent.current = false; setRes(null); setRun(null); setErr(''); window.scrollTo(0, 0); }; // bắt đầu bài mới
  const set = (id, v) => setRun((r) => ({ ...r, answers: { ...r.answers, [id]: v } }));
  const shell = (side, children) => <div className="frame solo"><main className="main">{children}</main><aside className="panel">{side}</aside></div>;
  if (err && !ex) return <div className="center"><h1>Không mở được đề</h1><p className="err">{err}</p></div>;
  if (!ex) return null;
  const C = 2 * Math.PI * 52, pct = total ? answered / total : 0;
  const Ring = <svg width="150" height="150" viewBox="0 0 120 120" role="img" aria-label={`Đã trả lời ${answered}/${total}`}><circle cx="60" cy="60" r="52" fill="none" stroke="#ffffff44" strokeWidth="10" />
    <circle cx="60" cy="60" r="52" fill="none" stroke="#ffc857" strokeWidth="10" strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * (1 - pct)} transform="rotate(-90 60 60)" /><text x="60" y="66" textAnchor="middle" fontSize="22" fontWeight="700" fill="#fff">{answered}/{total}</text></svg>;

  if (res) return shell(<><b>{run.name}</b>{Ring}<div className="timer">{res.score}/10</div><span>{res.correct}/{res.total} câu đúng hoàn toàn</span><button className="btn" onClick={again}>Làm lại bài</button></>, <>
    <h1>Kết quả: {ex.title}</h1>
    <div className="row" style={{ marginBottom: 12 }}><button className="btn" onClick={again}>Làm lại bài</button><span className="muted">Làm lại sẽ tạo bài mới, điểm các lần trước vẫn được lưu.</span></div>
    <div className="tiles"><div className="tile peach"><b>{res.score}</b><span>Điểm (thang 10)</span></div><div className="tile sage"><b>{res.correct}/{res.total}</b><span>Câu đúng</span></div></div>
    {shuffleExam(res.review, run.attemptId, sh).map((q, i) => { const s = res.perQ[q.id]; return (<div key={q.id} className="card"><div className="row"><b>Câu {i + 1}</b><span className={'pill' + (s === 1 ? '' : s > 0 ? ' warn' : ' bad')}>{s === 1 ? 'Đúng' : s > 0 ? 'Đúng một phần' : 'Sai'}</span></div>
      <p>{q.text}</p>{q.items && q.items.map((it) => <p key={it.k} className="muted">{it.d}) {it.text}</p>)}{q.options && q.options.map((o) => <p key={o.k} className="muted">{o.d}. {o.text}</p>)}
      <p>Bạn chọn: <b>{fmtAnsV(q, res.answers[q.id])}</b> &nbsp; Đáp án đúng: <b>{fmtKeyV(q)}</b></p>{q.explanation && <p className="muted">Giải thích: {q.explanation}</p>}</div>); })}
  </>);

  if (!run) return (<div className="center"><div className="brand"><div className="logo">Q</div><div><b>QuizRoom</b><small>{total} câu{limit ? ` · ${ex.time_limit_min} phút` : ''}</small></div></div>
    <h1>{ex.title}</h1>{ex.description && <p className="muted">{ex.description}</p>}
    {ex.status !== 'open' ? <p className="err">Đề thi đã đóng, hiện không nhận thêm bài làm.</p> : <>
      <label className="f" htmlFor="n">Họ và tên (không bắt buộc)</label><input id="n" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Bỏ trống để làm ẩn danh" />
      {err && <p className="err">{err}</p>}<p><button className="btn" onClick={start}>Bắt đầu làm bài</button></p></>}</div>);

  return shell(<><span>{run.name}</span>{Ring}<div className="timer" aria-live="off">{fmtTime(limit ? left : now - started)}</div><span>{limit ? 'Thời gian còn lại' : 'Thời gian đã làm'}</span>
    <div className="qgrid">{qs.map((q, i) => { const a = run.answers[q.id]; const d = q.type === 'tfm' ? a && Object.keys(a).length === q.items.length : a !== undefined; return <a key={q.id} href={'#' + q.id} className={d ? 'done' : ''} aria-label={`Câu ${i + 1}${d ? ', đã trả lời' : ''}`}>{i + 1}</a>; })}</div>
    <button className="btn warm" onClick={() => submit(false)}>Nộp bài</button></>, <>
    <h1>{ex.title}</h1><div className="bar" style={{ margin: '8px 0 20px' }}><i style={{ width: pct * 100 + '%' }} /></div>
    {qs.map((q, i) => { const a = run.answers[q.id]; return (<div key={q.id} id={q.id} className="card"><b>Câu {i + 1}.</b> {q.text}
      {q.type === 'mcq' && q.options.map((o) => <label key={o.k} className={'opt' + (a === o.k ? ' sel' : '')}><input type="radio" name={q.id} checked={a === o.k} onChange={() => set(q.id, o.k)} /><span className="k">{o.d}</span>{o.text}</label>)}
      {q.type === 'tf' && <div className="row" style={{ marginTop: 10 }}>{[[true, 'Đúng'], [false, 'Sai']].map(([v, l]) => <label key={l} className={'opt grow' + (a === v ? ' sel' : '')}><input type="radio" name={q.id} checked={a === v} onChange={() => set(q.id, v)} />{l}</label>)}</div>}
      {q.type === 'tfm' && q.items.map((it) => <div key={it.k} className="opt"><span className="k">{it.d}</span><span className="grow">{it.text}</span>
        <div className="seg">{[[true, 'Đúng'], [false, 'Sai']].map(([v, l]) => <button key={l} type="button" className={a?.[it.k] === v ? 'on' : ''} onClick={() => set(q.id, { ...(a || {}), [it.k]: v })}>{l}</button>)}</div></div>)}
    </div>); })}
    {err && <p className="err">{err}</p>}<button className="btn warm" onClick={() => submit(false)}>Nộp bài</button>
  </>);
}
