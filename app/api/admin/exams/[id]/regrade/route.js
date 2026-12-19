import { db } from '@/lib/db';
import { isAdmin, unauthorized } from '@/lib/auth';
import { regradeExam } from '@/lib/grade';
export async function POST(_, { params }) {
  const p = await params;
  if (!(await isAdmin())) return unauthorized();
  const { data } = await db.from('exams').select('*').eq('id', p.id).single();
  return Response.json({ regraded: await regradeExam(db, data) });
}
