'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import TopBar from '@/components/TopBar';
import Sparkle from '@/components/Sparkle';
import Icon from '@/components/Icon';
import Arrow from '@/components/Arrow';
const TONE = ['var(--pink)', 'var(--lav)', 'var(--cyan)', 'var(--orange)'];
export default function Home() {
  const [ex, setEx] = useState(null); const [q, setQ] = useState(''); const [cat, setCat] = useState(''); const row = useRef(null);
  useEffect(() => { fetch('/api/exams').then((r) => r.json()).then(setEx).catch(() => setEx([])); }, []);
  const cats = useMemo(() => { const m = {}; (ex || []).forEach((e) => { if (e.category) m[e.category] = (m[e.category] || 0) + 1; }); return Object.entries(m); }, [ex]);
  const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd');
  const list = (ex || []).filter((e) => (!cat || e.category === cat) && norm(e.title + ' ' + e.description + ' ' + e.category).includes(norm(q)));
  const d = new Date(); const scroll = (n) => row.current?.scrollBy({ left: n, behavior: 'smooth' });
  const tiles = [['', 'Tất cả đề', ex?.length ?? 0], ...cats.map(([c, n]) => [c, c, n])];
  return (<div className="frame">
    <TopBar left={[['Trang chủ', '/'], ['Đề thi', '#de']]} right={<a className="btn ghost sm" href="/admin">Người ra đề<Arrow /></a>} />
    <section className="hero">
      <div className="tags"><span className="pill">QuizRoom</span><span className="pill">{d.getFullYear()}.{String(d.getMonth() + 1).padStart(2, '0')}</span></div>
      <Sparkle style={{ left: '12%', top: 70 }} /><Sparkle style={{ right: '16%', top: 150, width: 38, height: 38 }} /><Sparkle style={{ left: '22%', bottom: 10, width: 24, height: 24 }} />
      <h1>Ôn luyện trắc nghiệm <span className="hl"><Sparkle className="" style={{ color: '#fff' }} /></span> cùng QuizRoom</h1>
    </section>
    <div className="herobar"><div><span className="muted">Hiện có</span><b>{ex?.length ?? 0} đề thi</b><b>{cats.length} phân loại</b></div><a className="btn ghost" href="#de">Vào làm bài<Arrow /></a></div>
    <div className="row" style={{ flexWrap: 'nowrap', padding: '0 40px', gap: 0 }}>
      <button className="arr" aria-label="Cuộn sang trái" onClick={() => scroll(-260)}><Icon n="left" /></button>
      <div className="chips grow" ref={row}>{tiles.map(([c, label, n], i) => <button key={label} className={'chip' + (cat === c ? ' on' : '')} style={{ background: TONE[i % 4] }} onClick={() => setCat(c)}>{label}<small>{n} đề</small></button>)}</div>
      <button className="arr" aria-label="Cuộn sang phải" onClick={() => scroll(260)}><Icon n="right" /></button></div>
    <section className="sec" id="de"><div className="sechead"><h2 style={{ margin: 0 }}>Đề thi</h2>
      <input className="input" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Tìm theo tên, mô tả hoặc phân loại" aria-label="Tìm đề" /></div>
      <p className="muted" style={{ margin: '4px 0 0' }}>Bấm vào một đề, nhập tên nếu muốn rồi bắt đầu. Không cần đăng nhập.</p>
      {ex && !ex.length ? <div className="empty" style={{ marginTop: 18 }}><b>Chưa có đề nào được công khai</b><p className="muted">Người ra đề cần bật “Hiện trên trang chủ” cho đề thi, hoặc gửi link trực tiếp cho bạn.</p></div>
        : ex && !list.length ? <div className="empty" style={{ marginTop: 18 }}><b>Không tìm thấy đề phù hợp</b><p className="muted">Thử từ khóa khác hoặc chọn “Tất cả đề”.</p></div>
        : <div className="grid">{list.map((e, i) => { const open = e.status === 'open'; return (
          <a key={e.slug} href={'/q/' + e.slug} className={'xcard' + (i % 3 === 1 ? ' fill' : '') + (open ? '' : ' off')}>
            <div className="xtop"><h3>{e.title}</h3><span className="go" aria-hidden="true"><Arrow size={16} /></span></div>
            {e.description ? <p>{e.description}</p> : <p>&nbsp;</p>}
            <div className="art" style={{ background: TONE[(i + 1) % 4] }}><b>{e.n_questions}</b>câu hỏi</div>
            <div className="meta">{e.category && <span className="pill">{e.category}</span>}{e.time_limit_min ? <span className="pill">{e.time_limit_min} phút</span> : null}{!open && <span className="pill off">Đã đóng</span>}</div></a>); })}</div>}
    </section>
    <section className="closing"><Sparkle style={{ left: 28, top: 30, width: 34, height: 34 }} /><div className="muted">- QuizRoom -</div>
      <h2>Giúp bạn ôn luyện và nâng cao kỹ năng qua những bài thi <span className="hl2">QuizRoom</span> đơn giản, dễ dùng</h2>
      <p className="muted" style={{ maxWidth: 420, margin: '0 auto' }}>Làm bài không cần đăng nhập, nộp xong xem ngay điểm và đáp án đúng.</p>
      <footer><span>Làm bài trực tuyến</span><span>{d.getFullYear()}</span></footer></section>
  </div>);
}
