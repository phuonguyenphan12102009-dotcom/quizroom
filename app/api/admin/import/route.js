import { isAdmin, unauthorized } from '@/lib/auth';
import { parseFile } from '@/lib/parse';
export const runtime = 'nodejs';
export async function POST(req) {
  if (!(await isAdmin())) return unauthorized();
  try {
    const f = (await req.formData()).get('file');
    if (!f) throw new Error('Chưa chọn file.');
    return Response.json(await parseFile(f.name, Buffer.from(await f.arrayBuffer())));
  } catch (e) { return Response.json({ error: e.message }, { status: 400 }); }
}
