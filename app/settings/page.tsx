import { redirect } from 'next/navigation';
import { readProjects } from '@/lib/db';

export default async function SettingsPage() {
  const projects = readProjects();
  redirect(projects.length > 0 ? `/projects/${projects[0].id}` : '/');
}
