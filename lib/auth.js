import crypto from 'crypto';
import { cookies } from 'next/headers';
const sign = (v) => crypto.createHmac('sha256', process.env.ADMIN_SECRET || '').update(v).digest('hex');
export function makeToken() { const t = String(Date.now()); return t + '.' + sign(t); }
export async function isAdmin() {
  const c = (await cookies()).get('qr_admin')?.value; if (!c) return false;
  const [t, s] = c.split('.'); if (!t || !s) return false;
  const good = sign(t);
  if (s.length !== good.length || !crypto.timingSafeEqual(Buffer.from(s), Buffer.from(good))) return false;
  return Date.now() - Number(t) < 7 * 864e5;
}
export const unauthorized = () => Response.json({ error: 'Cần đăng nhập khu vực quản lý.' }, { status: 401 });
