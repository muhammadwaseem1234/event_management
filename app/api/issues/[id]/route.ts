import { getIssue, updateIssue, deleteIssue, getUser } from '@/lib/db';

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
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  
  const url = new URL(request.url);
  const requesterId = url.searchParams.get('requesterId');

  const issue = getIssue(id);
  if (!issue) return Response.json({ error: 'Not found' }, { status: 404 });

  if (requesterId) {
    const user = getUser(requesterId);
    if (user) {
      const isSuperAdmin = user.role === 'super_admin';
      const isAdmin = user.role === 'admin';
      const isAssignedToMe = issue.assignees.includes(requesterId);
      const isAssignedByMe = issue.assignedBy === requesterId;

      if (!isSuperAdmin && !isAdmin && !isAssignedToMe && !isAssignedByMe) {
        return Response.json({ error: 'Permission Denied: You cannot delete this task.' }, { status: 403 });
      }
    }
  }

  const success = deleteIssue(id);
  if (!success) return Response.json({ error: 'Not found' }, { status: 404 });
  return Response.json({ success: true });
}
