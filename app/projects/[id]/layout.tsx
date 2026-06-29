'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Issue, Project, Cycle } from '@/lib/types';

interface ProjectContextProps {
  project: Project | null;
  projects: Project[];
  issues: Issue[];
  allIssues: Issue[];
  cycles: Cycle[];
  loading: boolean;
  createIssueLocal: (data: Partial<Issue>) => Promise<Issue>;
  updateIssueLocal: (id: string, data: Partial<Issue>) => Promise<void>;
  deleteIssueLocal: (id: string) => Promise<void>;
  refreshData: () => Promise<void>;
}

const ProjectContext = createContext<ProjectContextProps | undefined>(undefined);

export function useProject() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error('useProject must be used within a ProjectProvider');
  }
  return context;
}

export default function ProjectLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const router = useRouter();
  const projectId = params.id as string;

  const [project, setProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [allIssues, setAllIssues] = useState<Issue[]>([]);
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    if (!projectId) return;
    try {
      const [projRes, issuesRes, allProjRes, allIssuesRes, cyclesRes] = await Promise.all([
        fetch(`/api/projects/${projectId}`),
        fetch(`/api/issues?projectId=${projectId}`),
        fetch('/api/projects'),
        fetch('/api/issues'),
        fetch(`/api/cycles?projectId=${projectId}`),
      ]);

      if (projRes.ok) setProject(await projRes.json());
      if (issuesRes.ok) setIssues(await issuesRes.json());
      if (allProjRes.ok) setProjects(await allProjRes.json());
      if (allIssuesRes.ok) setAllIssues(await allIssuesRes.json());
      if (cyclesRes.ok) setCycles(await cyclesRes.json());
    } catch (err) {
      console.error('Error loading project context data:', err);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    setLoading(true);
    loadData();
  }, [loadData]);

  const createIssueLocal = useCallback(async (data: Partial<Issue>) => {
    const res = await fetch('/api/issues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...data, projectId, order: issues.length }),
    });
    const newIssue = await res.json();
    setIssues((prev) => [...prev, newIssue]);
    setAllIssues((prev) => [...prev, newIssue]);
    return newIssue;
  }, [projectId, issues.length]);

  const updateIssueLocal = useCallback(async (id: string, data: Partial<Issue>) => {
    // Optimistic UI update
    setIssues((prev) => prev.map((i) => i.id === id ? { ...i, ...data } : i));
    setAllIssues((prev) => prev.map((i) => i.id === id ? { ...i, ...data } : i));
    
    await fetch(`/api/issues/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  }, []);

  const deleteIssueLocal = useCallback(async (id: string) => {
    // Optimistic UI update
    setIssues((prev) => prev.filter((i) => i.id !== id));
    setAllIssues((prev) => prev.filter((i) => i.id !== id));

    await fetch(`/api/issues/${id}`, { method: 'DELETE' });
  }, []);

  const value = {
    project,
    projects,
    issues,
    allIssues,
    cycles,
    loading,
    createIssueLocal,
    updateIssueLocal,
    deleteIssueLocal,
    refreshData: loadData,
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
}
