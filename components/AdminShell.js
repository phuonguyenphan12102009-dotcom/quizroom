'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { api } from '@/lib/fmt';
import TopBar from './TopBar';
export default function AdminShell({ children }) {
  const [ok, setOk] = useState(null); const [pin, setPin] = useState(''); const [err, setErr] = useState(''); const path = usePathname();
  useEffect(() => { api('/api/admin/login').then((d) => setOk(d.ok)).catch(() => setOk(false)); }, []);
  const login = async () => { try { await api('/api/admin/login', { method: 'POST', body: { pin } }); setOk(true); } catch (e) { setErr(e.message); } };
  if (ok === null) return null;
  if (!ok) return (<div className="center"><div className="brand"><div className="logo">Q</div><div><b>QuizRoom</b><small>Khu vực quản lý</small></div></div>
    <label className="f" htmlFor="pin">Mã PIN quản trị</label>
    <input id="pin" className="input" type="password" value={pin} onChange={(e) => setPin(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && login()} />
    {err && <p className="err">{err} Kiểm tra lại biến ADMIN_PIN trong file .env.</p>}
    <p><button className="btn" onClick={login}>Đăng nhập</button></p></div>);
  return (<div className="frame"><TopBar active={path.startsWith('/admin/exam') ? '/admin/exam/new' : '/admin'} left={[['Đề thi', '/admin'], ['Tạo đề mới', '/admin/exam/new'], ['Trang chủ', '/']]}
    right={<button className="btn ghost sm" onClick={async () => { await api('/api/admin/login', { method: 'DELETE' }); location.href = '/admin'; }}>Đăng xuất</button>} />
    <main className="main">{children}</main></div>);
}
