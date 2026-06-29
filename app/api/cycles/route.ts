import { readCycles, createCycle } from '@/lib/db';
import { type NextRequest } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  const projectId = request.nextUrl.searchParams.get('projectId');
  let cycles = readCycles();
  if (projectId) {
    cycles = cycles.filter((c) => c.projectId === projectId);
  }
  return Response.json(cycles);
}

export async function POST(request: Request) {
  const body = await request.json();
  const { projectId, name, description, startDate, endDate, isActive } = body;
  if (!projectId || !name || !startDate || !endDate) {
    return Response.json({ error: 'projectId, name, startDate, and endDate are required' }, { status: 400 });
  }
  const cycle = createCycle({
    projectId,
    name,
    description,
    startDate,
    endDate,
    isActive: isActive || false,
  });
  return Response.json(cycle, { status: 201 });
}
