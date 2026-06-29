import { readActivities } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET() {
  const activities = readActivities();
  return Response.json(activities);
}
