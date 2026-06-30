'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'next/navigation';
import { Issue, Project, Cycle } from '@/lib/types';
import { useUser } from '@/components/providers/UserContext';

interface ProjectContextProps {
  project: Project | null;
  projects: Project[];
  issues: Issue[];
  allIssues: Issue[];
  cycles: Cycle[];
  loading: boolean;        // true only on the very first ever load (no data at all)
  refreshing: boolean;     // true when switching projects (has stale data)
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
  const projectId = params.id as string;

  const { currentUser } = useUser();
  const [project, setProject] = useState<Project | null>(null);
  const [projects, setProjects] = useState<Project[]>([]);
  const [issues, setIssues] = useState<Issue[]>([]);
  const [allIssues, setAllIssues] = useState<Issue[]>([]);
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [loading, setLoading] = useState(true);       // first-ever cold load
  const [refreshing, setRefreshing] = useState(false); // subsequent project switches
  const hasLoadedOnce = useRef(false);
  const currentProjectRef = useRef<string>('');

  const loadData = useCallback(async (pid: string) => {
    // Determine if this is an initial load or a switch
    const isSwitch = hasLoadedOnce.current && currentProjectRef.current !== pid;

    if (!hasLoadedOnce.current) {
      setLoading(true);
    } else if (isSwitch) {
      setRefreshing(true);
    }

    currentProjectRef.current = pid;

    try {
      const [projRes, issuesRes, allProjRes, allIssuesRes, cyclesRes] = await Promise.all([
        fetch(`/api/projects/${pid}`),
        fetch(`/api/issues?projectId=${pid}`),
        fetch('/api/projects'),
        fetch('/api/issues'),
        fetch(`/api/cycles?projectId=${pid}`),
      ]);

      if (projRes.ok) setProject(await projRes.json());
      if (issuesRes.ok) setIssues(await issuesRes.json());
      if (allProjRes.ok) setProjects(await allProjRes.json());
      if (allIssuesRes.ok) setAllIssues(await allIssuesRes.json());
      if (cyclesRes.ok) setCycles(await cyclesRes.json());

      hasLoadedOnce.current = true;
    } catch (err) {
      console.error('Error loading project context data:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (projectId) {
      loadData(projectId);
    }
  }, [projectId, loadData]);

  const createIssueLocal = useCallback(async (data: Partial<Issue>) => {
    const res = await fetch('/api/issues', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...data,
        projectId: data.projectId || projectId,
        order: issues.length,
        assignedBy: currentUser?.id,
      }),
    });
    const newIssue = await res.json();
    if (!data.projectId || data.projectId === projectId) {
      setIssues((prev) => [...prev, newIssue]);
    }
    setAllIssues((prev) => [...prev, newIssue]);
    return newIssue;
  }, [projectId, issues.length]);

  const updateIssueLocal = useCallback(async (id: string, data: Partial<Issue>) => {
    setIssues((prev) => prev.map((i) => i.id === id ? { ...i, ...data } : i));
    setAllIssues((prev) => prev.map((i) => i.id === id ? { ...i, ...data } : i));

    await fetch(`/api/issues/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  }, []);

  const deleteIssueLocal = useCallback(async (id: string) => {
    const targetIssue = allIssues.find((i) => i.id === id);
    if (!targetIssue) return;

    const isSuperAdmin = currentUser?.role === 'super_admin';
    const isAdmin = currentUser?.role === 'admin';
    const isAssignedToMe = currentUser ? targetIssue.assignees.includes(currentUser.id) : false;
    const isAssignedByMe = currentUser ? targetIssue.assignedBy === currentUser.id : false;

    if (!isSuperAdmin && !isAdmin && !isAssignedToMe && !isAssignedByMe) {
      alert("Permission Denied: Tasks can only be removed by the assignee, the person who assigned it, or an Admin/Super Admin.");
      return;
    }

    setIssues((prev) => prev.filter((i) => i.id !== id));
    setAllIssues((prev) => prev.filter((i) => i.id !== id));
    await fetch(`/api/issues/${id}?requesterId=${currentUser?.id}`, { method: 'DELETE' });
  }, [allIssues, currentUser]);

  const value = {
    project,
    projects,
    issues,
    allIssues,
    cycles,
    loading,
    refreshing,
    createIssueLocal,
    updateIssueLocal,
    deleteIssueLocal,
    refreshData: () => loadData(projectId),
  };

  return (
    <ProjectContext.Provider value={value}>
      {children}
    </ProjectContext.Provider>
  );
}
