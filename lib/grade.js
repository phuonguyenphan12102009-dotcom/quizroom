// Chấm điểm phía server. Thang 10; câu nhiều ý được điểm theo tỉ lệ ý đúng.
export function grade(questions, answers) {
  const perQ = {}; let earned = 0, correct = 0;
  for (const q of questions) {
    const a = answers?.[q.id]; let s = 0;
    if (q.type === 'mcq') s = a === q.correct ? 1 : 0;
    else if (q.type === 'tf') s = typeof a === 'boolean' && a === q.correct ? 1 : 0;
    else s = q.items.filter((i) => a && a[i.k] === i.correct).length / (q.items.length || 1);
    perQ[q.id] = Math.round(s * 100) / 100; earned += s; if (s === 1) correct++;
  }
  const n = questions.length || 1;
  return { perQ, correct, score: Math.round((earned / n) * 1000) / 100 };
}
export function publicQuestions(qs) {
  return qs.map((q) => q.type === 'mcq' ? { id: q.id, type: q.type, text: q.text, options: q.options }
    : q.type === 'tf' ? { id: q.id, type: q.type, text: q.text }
    : { id: q.id, type: q.type, text: q.text, items: q.items.map(({ k, text }) => ({ k, text })) });
}
export async function regradeExam(db, exam) {
  const { data } = await db.from('attempts').select('id,answers').eq('exam_id', exam.id).eq('status', 'submitted');
  await Promise.all((data || []).map((a) => {
    const g = grade(exam.questions, a.answers);
    return db.from('attempts').update({ result: g.perQ, score: g.score, correct_count: g.correct }).eq('id', a.id);
  }));
  return (data || []).length;
}
