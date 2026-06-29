import { readProjects, createProject } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const projects = readProjects();
  return Response.json(projects);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { name, identifier, color, emoji, description } = body;
  if (!name || !identifier) {
    return Response.json({ error: 'Name and identifier are required' }, { status: 400 });
  }
  const project = createProject({ name, identifier, color: color || '#6366f1', emoji: emoji || '📁', description });
  return Response.json(project, { status: 201 });
}
