import { db } from '@/lib/db';
import { publicQuestions } from '@/lib/grade';
export const dynamic = 'force-dynamic';
export async function GET(_, { params }) {
  const p = await params;
  const { data: e } = await db.from('exams').select('*').eq('slug', p.slug).single();
  if (!e) return Response.json({ error: 'Không tìm thấy đề thi.' }, { status: 404 });
  return Response.json({ id: e.id, title: e.title, description: e.description, status: e.status, time_limit_min: e.time_limit_min, questions: publicQuestions(e.questions) });
}
