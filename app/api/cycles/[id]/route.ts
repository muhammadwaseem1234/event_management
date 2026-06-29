import { getCycle, updateCycle, deleteCycle } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const cycle = getCycle(id);
  if (!cycle) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json(cycle);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const cycle = updateCycle(id, body);
  if (!cycle) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json(cycle);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const success = deleteCycle(id);
  if (!success) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json({ success: true });
}
