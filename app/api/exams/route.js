import { db } from '@/lib/db';
export const dynamic = 'force-dynamic';
// Danh sách đề công khai cho trang chủ (không chứa đáp án).
export async function GET() {
  const { data } = await db.from('exams').select('slug,title,description,category,status,time_limit_min,questions').eq('listed', true).order('created_at', { ascending: false });
  return Response.json((data || []).map(({ questions, ...e }) => ({ ...e, n_questions: questions.length })));
}
