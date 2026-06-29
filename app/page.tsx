import { redirect } from 'next/navigation';
import { readProjects } from '@/lib/db';

export default async function RootPage() {
  const projects = readProjects();
  if (projects.length > 0) {
    redirect(`/projects/${projects[0].id}`);
  }
  redirect('/projects/new');
}
