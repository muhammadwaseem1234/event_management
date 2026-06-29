import { getIssue, updateIssue, deleteIssue } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const issue = getIssue(id);
  if (!issue) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json(issue);
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await request.json();
  const issue = updateIssue(id, body);
  if (!issue) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json(issue);
}

export async function DELETE(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const success = deleteIssue(id);
  if (!success) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json({ success: true });
}
