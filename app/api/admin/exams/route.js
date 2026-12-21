import { db } from '@/lib/db';
import { isAdmin, unauthorized } from '@/lib/auth';
import crypto from 'crypto';
export const dynamic = 'force-dynamic';
export async function GET() {
  if (!(await isAdmin())) return unauthorized();
  const { data: exams } = await db.from('exams').select('id,slug,title,status,time_limit_min,created_at,questions').order('created_at', { ascending: false });
  const { data: at } = await db.from('attempts').select('exam_id,status,score');
  return Response.json((exams || []).map(({ questions, ...e }) => {
    const mine = (at || []).filter((a) => a.exam_id === e.id); const done = mine.filter((a) => a.status === 'submitted');
    return { ...e, n_questions: questions.length, submitted: done.length, in_progress: mine.length - done.length,
      avg: done.length ? Math.round(done.reduce((s, a) => s + Number(a.score), 0) / done.length * 100) / 100 : null };
  }));
}
export async function POST(req) {
  if (!(await isAdmin())) return unauthorized();
  const b = await req.json();
  if (!b.title?.trim()) return Response.json({ error: 'Hãy nhập tên đề thi.' }, { status: 400 });
  if (!b.questions?.length) return Response.json({ error: 'Đề cần ít nhất 1 câu hỏi.' }, { status: 400 });
  const { data, error } = await db.from('exams').insert({ slug: crypto.randomBytes(4).toString('hex'), title: b.title.trim(), description: b.description || '', category: (b.category || '').trim(), listed: b.listed !== false,
    status: b.status || 'open', time_limit_min: b.time_limit_min || null, show_explanations: b.show_explanations !== false, shuffle_questions: !!b.shuffle_questions, shuffle_options: !!b.shuffle_options, questions: b.questions }).select().single();
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json(data);
}
