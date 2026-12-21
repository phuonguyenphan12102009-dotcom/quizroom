import { db } from '@/lib/db';
import { isAdmin, unauthorized } from '@/lib/auth';
import { regradeExam } from '@/lib/grade';
export async function GET(_, { params }) {
  const p = await params;
  if (!(await isAdmin())) return unauthorized();
  const { data } = await db.from('exams').select('*').eq('id', p.id).single();
  return data ? Response.json(data) : Response.json({ error: 'Không tìm thấy đề.' }, { status: 404 });
}
// Sửa đề: id và slug (link) không đổi. regrade=true để tính lại điểm các bài đã nộp.
export async function PUT(req, { params }) {
  const p = await params;
  if (!(await isAdmin())) return unauthorized();
  const { regrade, ...b } = await req.json();
  const allowed = ['title', 'description', 'status', 'time_limit_min', 'show_explanations', 'questions', 'category', 'listed', 'shuffle_questions', 'shuffle_options'];
  const patch = Object.fromEntries(Object.entries(b).filter(([k]) => allowed.includes(k))); patch.updated_at = new Date().toISOString();
  const { data, error } = await db.from('exams').update(patch).eq('id', p.id).select().single();
  if (error) return Response.json({ error: error.message }, { status: 500 });
  const regraded = regrade ? await regradeExam(db, data) : 0;
  return Response.json({ ...data, regraded });
}
export async function DELETE(_, { params }) {
  const p = await params;
  if (!(await isAdmin())) return unauthorized();
  await db.from('exams').delete().eq('id', p.id); return Response.json({ ok: true });
}
