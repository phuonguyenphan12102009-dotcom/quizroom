import { db } from '@/lib/db';
import { grade } from '@/lib/grade';
export async function POST(req, { params }) {
  const p = await params;
  const { attemptId, answers } = await req.json();
  const { data: e } = await db.from('exams').select('*').eq('slug', p.slug).single();
  const { data: a } = await db.from('attempts').select('*').eq('id', attemptId).eq('exam_id', e?.id).single();
  if (!e || !a) return Response.json({ error: 'Không tìm thấy bài làm.' }, { status: 404 });
  let g, final = a.answers;
  if (a.status === 'submitted') g = { perQ: a.result, score: a.score, correct: a.correct_count };
  else {
    final = answers || {}; g = grade(e.questions, final);
    await db.from('attempts').update({ status: 'submitted', answers: final, result: g.perQ, score: g.score, correct_count: g.correct, submitted_at: new Date().toISOString() }).eq('id', a.id);
  }
  const review = e.questions.map((q) => ({ ...q, explanation: e.show_explanations ? q.explanation : '' }));
  return Response.json({ score: g.score, correct: g.correct, total: e.questions.length, perQ: g.perQ, answers: final, review });
}
