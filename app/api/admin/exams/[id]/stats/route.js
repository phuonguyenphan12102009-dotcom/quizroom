import { db } from '@/lib/db';
import { isAdmin, unauthorized } from '@/lib/auth';
import { fmtAns, fmtKey } from '@/lib/fmt';
export const dynamic = 'force-dynamic';
export async function GET(req, { params }) {
  const p = await params;
  if (!(await isAdmin())) return unauthorized();
  const { data: exam } = await db.from('exams').select('*').eq('id', p.id).single();
  if (!exam) return Response.json({ error: 'Không tìm thấy đề.' }, { status: 404 });
  const { data: all } = await db.from('attempts').select('*').eq('exam_id', exam.id).order('started_at', { ascending: false });
  const done = (all || []).filter((a) => a.status === 'submitted'); const sc = done.map((a) => Number(a.score));
  if (new URL(req.url).searchParams.get('format') === 'csv') {
    const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
    const head = ['Họ tên', 'Điểm', 'Số câu đúng', 'Nộp lúc', ...exam.questions.map((_, i) => `Câu ${i + 1}`)];
    const rows = done.map((a) => [a.name, a.score, a.correct_count, a.submitted_at, ...exam.questions.map((q) => fmtAns(q, a.answers[q.id]))]);
    rows.push(['Đáp án đúng', '', '', '', ...exam.questions.map(fmtKey)]);
    return new Response('\uFEFF' + [head, ...rows].map((r) => r.map(esc).join(',')).join('\r\n'),
      { headers: { 'Content-Type': 'text/csv; charset=utf-8', 'Content-Disposition': `attachment; filename="${exam.slug}.csv"` } });
  }
  const perQuestion = exam.questions.map((q) => ({ id: q.id, correct: done.filter((a) => a.result?.[q.id] === 1).length, total: done.length }));
  return Response.json({ exam, attempts: all || [], perQuestion, summary: { total: done.length, in_progress: (all || []).length - done.length,
    avg: sc.length ? Math.round(sc.reduce((a, b) => a + b, 0) / sc.length * 100) / 100 : null, max: sc.length ? Math.max(...sc) : null, min: sc.length ? Math.min(...sc) : null } });
}
