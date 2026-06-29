'use client';

import { useState, useEffect, useCallback } from 'react';
import { Issue, Project } from '@/lib/types';
import AppShell from '@/components/layout/AppShell';
import IssueRow from '@/components/issues/IssueRow';
import { ListChecks } from 'lucide-react';

export default function MyIssuesPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [allIssues, setAllIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [projRes, issuesRes] = await Promise.all([
        fetch('/api/projects'),
        fetch('/api/issues'),
      ]);
      if (projRes.ok && issuesRes.ok) {
        setProjects(await projRes.json());
        setAllIssues(await issuesRes.json());
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdate = useCallback(async (id: string, data: Partial<Issue>) => {
    setAllIssues((prev) => prev.map((i) => i.id === id ? { ...i, ...data } : i));
    await fetch(`/api/issues/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    setAllIssues((prev) => prev.filter((i) => i.id !== id));
    await fetch(`/api/issues/${id}`, { method: 'DELETE' });
  }, []);

  // Filter for current user's issues (e.g. user_1 - Aryaan Khan)
  const myAssignedIssues = allIssues.filter((i) => i.assignees.includes('user_1'));

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', background: 'var(--color-canvas)' }}>
        <div style={{ width: 220, background: 'var(--color-canvas)', borderRight: '1px solid var(--color-hairline)' }} />
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ color: 'var(--color-ink-tertiary)', fontSize: 13 }}>Loading issues…</div>
        </div>
      </div>
    );
  }

  return (
    <AppShell projects={projects} allIssues={allIssues}>
      {/* Header */}
      <div style={{
        borderBottom: '1px solid var(--color-hairline)',
        background: 'var(--color-canvas)',
        padding: '16px 20px',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <ListChecks size={18} style={{ color: 'var(--color-primary)' }} />
          <h1 style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-ink)', letterSpacing: '-0.3px' }}>
            My Issues
          </h1>
          <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)' }}>
            ({myAssignedIssues.length} assigned to you)
          </span>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto' }} className="animate-fade-in">
        {myAssignedIssues.length === 0 ? (
          <div className="empty-state" style={{ padding: '80px 20px' }}>
            <ListChecks size={36} className="empty-state-icon" />
            <p style={{ fontSize: 14, color: 'var(--color-ink-subtle)', fontWeight: 500 }}>All caught up!</p>
            <p style={{ fontSize: 12, color: 'var(--color-ink-tertiary)' }}>
              No issues are currently assigned to you.
            </p>
          </div>
        ) : (
          <div>
            {/* Column headers */}
            <div style={{
              display: 'grid',
              gridTemplateColumns: '36px 1fr 110px 100px 90px 120px 130px 48px',
              alignItems: 'center',
              padding: '0 16px',
              height: 36,
              background: 'var(--color-surface-1)',
              borderBottom: '1px solid var(--color-hairline)',
              position: 'sticky',
              top: 0,
              zIndex: 10,
            }}>
              {['', 'Task', 'Assignee', 'Due Date', 'Priority', 'Routine', 'Status', ''].map((col, i) => (
                <div key={i} style={{
                  fontSize: 11,
                  fontWeight: 500,
                  color: 'var(--color-ink-tertiary)',
                  letterSpacing: '0.3px',
                  textTransform: i > 0 && i < 7 ? 'uppercase' : 'none',
                }}>
                  {col}
                </div>
              ))}
            </div>
            <div style={{ background: 'var(--color-surface-1)', borderBottom: '1px solid var(--color-hairline)' }}>
              {myAssignedIssues.map((issue) => {
                const proj = projects.find((p) => p.id === issue.projectId);
              if (!proj) return null;
              return (
                <IssueRow
                  key={issue.id}
                  issue={issue}
                  project={proj}
                  onUpdate={handleUpdate}
                  onDelete={handleDelete}
                  onEdit={() => {}}
                />
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
