'use client';
import { use, useEffect, useState } from 'react';
import AdminShell from '@/components/AdminShell';
import { api, fmtAns, fmtKey } from '@/lib/fmt';
function Stats({ id }) {
  const [d, setD] = useState(null); const [open, setOpen] = useState(null); const [err, setErr] = useState('');
  const load = () => api(`/api/admin/exams/${id}/stats`).then(setD).catch((e) => setErr(e.message));
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, [id]);
  if (err) return <p className="err">{err}</p>; if (!d) return <p className="muted">Đang tải thống kê…</p>;
  const { exam, attempts, perQuestion, summary: s } = d;
  const regrade = async () => { const r = await api(`/api/admin/exams/${id}/regrade`, { method: 'POST' }); alert(`Đã tính lại điểm cho ${r.regraded} bài.`); load(); };
  return (<>
    <h1>{exam.title}</h1><p className="muted">Thống kê tự cập nhật mỗi 15 giây.</p>
    <div className="tiles">{[['peach', s.total, 'Người đã nộp'], ['lilac', s.in_progress, 'Đang làm'], ['sage', s.avg ?? '—', 'Điểm trung bình'], ['peach', s.max ?? '—', 'Cao nhất'], ['lilac', s.min ?? '—', 'Thấp nhất']].map(([c, v, l]) => <div key={l} className={'tile ' + c}><b>{v}</b><span>{l}</span></div>)}</div>
    <div className="row" style={{ marginBottom: 18 }}><a className="btn" href={`/api/admin/exams/${id}/stats?format=csv`}>Xuất CSV</a><button className="btn ghost" onClick={regrade}>Tính lại điểm</button><a className="btn ghost" href={'/admin/exam/' + id}>Sửa đề</a></div>
    <h2>Tỉ lệ đúng theo từng câu</h2>
    {exam.questions.map((q, i) => { const p = perQuestion[i]; const pc = p.total ? Math.round(p.correct / p.total * 100) : 0; return (
      <div key={q.id} className="row" style={{ marginBottom: 8 }}><b style={{ width: 56 }}>Câu {i + 1}</b><div className="bar grow"><i style={{ width: pc + '%' }} /></div>
        <span style={{ width: 150 }}>{p.correct} đúng / {p.total - p.correct} sai ({pc}%)</span></div>); })}
    <h2 style={{ marginTop: 26 }}>Bài nộp</h2>
    {!attempts.length ? <div className="empty"><b>Chưa có ai làm bài</b><p className="muted">Gửi link làm bài cho người tham gia, kết quả sẽ hiện ở đây.</p></div> :
    <div className="scroll"><table><thead><tr><th>Họ tên</th><th>Trạng thái</th><th>Điểm</th><th>Câu đúng</th><th>Nộp lúc</th><th></th></tr></thead><tbody>
      {attempts.map((a) => [<tr key={a.id}><td>{a.name}</td><td><span className={'pill' + (a.status === 'submitted' ? '' : ' warn')}>{a.status === 'submitted' ? 'Đã nộp' : 'Đang làm'}</span></td>
        <td><b>{a.score ?? '—'}</b></td><td>{a.status === 'submitted' ? `${a.correct_count}/${exam.questions.length}` : '—'}</td>
        <td>{a.submitted_at ? new Date(a.submitted_at).toLocaleString('vi-VN') : '—'}</td><td>{a.status === 'submitted' && <button className="btn ghost sm" onClick={() => setOpen(open === a.id ? null : a.id)}>{open === a.id ? 'Ẩn' : 'Xem chi tiết'}</button>}</td></tr>,
        open === a.id && <tr key={a.id + 'd'}><td colSpan={6}><div className="scroll"><table style={{ minWidth: 480 }}><tbody>{exam.questions.map((q, i) => <tr key={q.id}><td>Câu {i + 1}</td><td>Đã chọn: {fmtAns(q, a.answers[q.id])}</td><td>Đáp án: {fmtKey(q)}</td>
          <td><span className={'pill' + (a.result?.[q.id] === 1 ? '' : a.result?.[q.id] > 0 ? ' warn' : ' bad')}>{a.result?.[q.id] === 1 ? 'Đúng' : a.result?.[q.id] > 0 ? 'Đúng một phần' : 'Sai'}</span></td></tr>)}</tbody></table></div></td></tr>])}
    </tbody></table></div>}
  </>);
}
export default function Page({ params }) { const { id } = use(params); return <AdminShell><Stats id={id} /></AdminShell>; }
