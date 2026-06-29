import { readIssues, createIssue } from '@/lib/db';
import { type NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const projectId = request.nextUrl.searchParams.get('projectId');
  const search = request.nextUrl.searchParams.get('search');
  let issues = readIssues();
  if (projectId) issues = issues.filter((i) => i.projectId === projectId);
  if (search) {
    const q = search.toLowerCase();
    issues = issues.filter(
      (i) => i.title.toLowerCase().includes(q) || i.identifier.toLowerCase().includes(q)
    );
  }
  return Response.json(issues);
}

export async function POST(request: Request) {
  const body = await request.json();
  const {
    projectId, title, status, priority, labels, assignees,
    dueDate, startDate, description, order,
    parentId, cycleId, routine, isEvent,
  } = body;
  if (!projectId || !title) {
    return Response.json({ error: 'projectId and title are required' }, { status: 400 });
  }
  const issue = createIssue({
    projectId,
    title,
    description: description || '',
    status: status || 'backlog',
    priority: priority || 'none',
    labels: labels || [],
    assignees: assignees || [],
    dueDate,
    startDate,
    parentId,
    cycleId,
    routine,
    isEvent: isEvent || false,
    order: order ?? 0,
  });
  return Response.json(issue, { status: 201 });
}
