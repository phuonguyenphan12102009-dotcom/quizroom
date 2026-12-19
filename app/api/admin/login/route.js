import { cookies } from 'next/headers';
import { isAdmin, makeToken } from '@/lib/auth';
export async function GET() { return Response.json({ ok: await isAdmin() }); }
export async function POST(req) {
  const { pin } = await req.json();
  if (!process.env.ADMIN_PIN || pin !== process.env.ADMIN_PIN) return Response.json({ error: 'Mã PIN không đúng.' }, { status: 401 });
  (await cookies()).set('qr_admin', makeToken(), { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 7 * 86400 });
  return Response.json({ ok: true });
}
export async function DELETE() { (await cookies()).delete('qr_admin'); return Response.json({ ok: true }); }
