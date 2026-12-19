'use client';
import { useEffect, useState } from 'react';
import AdminShell from '@/components/AdminShell';
import { api } from '@/lib/fmt';
function Dash() {
  const [ex, setEx] = useState(null);
  const load = () => api('/api/admin/exams').then(setEx).catch(() => setEx([]));
  useEffect(() => { load(); }, []);
  const copy = (s) => { navigator.clipboard.writeText(location.origin + '/q/' + s); alert('Đã sao chép link làm bài.'); };
  const toggle = async (e) => { await api('/api/admin/exams/' + e.id, { method: 'PUT', body: { status: e.status === 'open' ? 'closed' : 'open' } }); load(); };
  const del = async (e) => { if (confirm(`Xóa đề “${e.title}”?\nMọi bài nộp của đề này cũng bị xóa và không khôi phục được.`)) { await api('/api/admin/exams/' + e.id, { method: 'DELETE' }); load(); } };
  const sum = (k) => (ex || []).reduce((s, e) => s + e[k], 0);
  return (<>
    <h1>Đề thi của tôi</h1><p className="muted">Tạo đề, gửi link và xem kết quả của từng người làm.</p>
    <div className="tiles"><div className="tile peach"><b>{ex?.length ?? 0}</b><span>Đề thi</span></div>
      <div className="tile lilac"><b>{sum('submitted')}</b><span>Bài đã nộp</span></div>
      <div className="tile sage"><b>{sum('in_progress')}</b><span>Đang làm bài</span></div></div>
    <div className="banner"><div><h2>Tạo đề thi mới</h2><span className="muted">Nhập từ file Word hoặc soạn từng câu. Link làm bài giữ nguyên khi bạn sửa đề.</span></div>
      <a className="btn" href="/admin/exam/new">Tạo đề mới</a></div>
    <h2>Tất cả đề thi</h2>
    {ex && !ex.length ? <div className="empty"><b>Chưa có đề thi nào</b><p className="muted">Bấm “Tạo đề mới” để bắt đầu, bạn có thể tải lên file .docx có đáp án gạch dưới.</p></div> :
    <div className="scroll"><table><thead><tr><th>Tên đề</th><th>Trạng thái</th><th>Lượt làm</th><th>Điểm TB</th><th></th></tr></thead><tbody>
      {(ex || []).map((e) => <tr key={e.id}><td><b>{e.title}</b><br /><small className="muted">{e.n_questions} câu</small></td>
        <td><button className={'pill' + (e.status === 'open' ? '' : ' off')} style={{ border: 0, cursor: 'pointer' }} onClick={() => toggle(e)} title="Bấm để đổi trạng thái">{e.status === 'open' ? 'Mở' : 'Đóng'}</button></td>
        <td>{e.submitted}{e.in_progress ? <small className="muted"> (+{e.in_progress} đang làm)</small> : null}</td><td>{e.avg ?? '—'}</td>
        <td><div className="acts"><button className="btn ghost sm" onClick={() => copy(e.slug)}>Copy link</button><a className="btn ghost sm" href={'/admin/exam/' + e.id}>Sửa</a>
          <a className="btn ghost sm" href={'/admin/stats/' + e.id}>Thống kê</a><button className="btn ghost sm danger" onClick={() => del(e)}>Xóa</button></div></td></tr>)}
    </tbody></table></div>}
  </>);
}
export default function Page() { return <AdminShell><Dash /></AdminShell>; }
