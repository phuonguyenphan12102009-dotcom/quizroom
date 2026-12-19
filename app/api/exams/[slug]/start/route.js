import { db } from '@/lib/db';
export async function POST(req, { params }) {
  const p = await params;
  const { data: e } = await db.from('exams').select('id,status').eq('slug', p.slug).single();
  if (!e) return Response.json({ error: 'Không tìm thấy đề thi.' }, { status: 404 });
  if (e.status !== 'open') return Response.json({ error: 'Đề thi đã đóng, không nhận thêm bài làm.' }, { status: 403 });
  const { name } = await req.json();
  let n = (name || '').trim().slice(0, 80);
  if (!n) { const { count } = await db.from('attempts').select('id', { count: 'exact', head: true }).eq('exam_id', e.id); n = `Ẩn danh #${(count || 0) + 1}`; }
  const { data, error } = await db.from('attempts').insert({ exam_id: e.id, name: n }).select().single(); // mỗi người một dòng riêng, không ghi đè
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ attemptId: data.id, name: n, startedAt: data.started_at });
}
