'use client';

import { useState, useEffect } from 'react';
import { Activity, Project, Issue } from '@/lib/types';
import AppShell from '@/components/layout/AppShell';
import { Inbox, Calendar, User, ArrowUpRight, MessageSquare, AlertCircle } from 'lucide-react';
import { format, parseISO } from 'date-fns';

export default function InboxPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activities, setActivities] = useState<Activity[]>([]);
  const [allIssues, setAllIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);

  const loadData = async () => {
    try {
      const [projRes, issuesRes, actRes] = await Promise.all([
        fetch('/api/projects'),
        fetch('/api/issues'),
        // Let's read activities using an endpoint, or we can build an endpoint for activities.
        // Wait, let's create a quick API endpoint for activities so we can load it cleanly!
        fetch('/api/activities'),
      ]);
      if (projRes.ok) setProjects(await projRes.json());
      if (issuesRes.ok) setAllIssues(await issuesRes.json());
      if (actRes.ok) setActivities(await actRes.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  function getActionIcon(action: string) {
    if (action === 'create') return <PlusIcon />;
    if (action === 'overdue') return <AlertCircle size={14} style={{ color: '#e54d4d' }} />;
    return <User size={14} style={{ color: 'var(--color-ink-subtle)' }} />;
  }

  function PlusIcon() {
    return (
      <svg width={14} height={14} viewBox="0 0 16 16" fill="none" style={{ color: 'var(--color-primary)' }}>
        <path d="M8 3.5v9M3.5 8h9" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
      </svg>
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
          <Inbox size={18} style={{ color: 'var(--color-primary)' }} />
          <h1 style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-ink)', letterSpacing: '-0.3px' }}>
            Inbox
          </h1>
          <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)' }}>
            Recent project notification updates
          </span>
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 20 }} className="animate-fade-in">
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 40 }}>
            <span style={{ color: 'var(--color-ink-tertiary)', fontSize: 13 }}>Loading feed…</span>
          </div>
        ) : activities.length === 0 ? (
          <div className="empty-state">
            <Inbox size={36} className="empty-state-icon" />
            <p style={{ fontSize: 14, color: 'var(--color-ink-subtle)', fontWeight: 500 }}>Inbox is empty</p>
            <p style={{ fontSize: 12, color: 'var(--color-ink-tertiary)' }}>
              Activities log and status changes will show up here.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 640, margin: '0 auto' }}>
            {activities.map((act) => (
              <div
                key={act.id}
                className="card animate-slide-in"
                style={{
                  padding: '12px 16px',
                  display: 'flex',
                  gap: 12,
                  alignItems: 'flex-start',
                }}
              >
                {/* Icon wrapper */}
                <div style={{
                  width: 24, height: 24,
                  borderRadius: '50%',
                  background: 'var(--color-surface-2)',
                  border: '1px solid var(--color-hairline)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: 2,
                }}>
                  {getActionIcon(act.action)}
                </div>

                {/* Info */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <div style={{ display: 'flex', justifyItems: 'center', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-ink)' }}>
                      {act.userName}
                    </span>
                    <span style={{ fontSize: 10, color: 'var(--color-ink-tertiary)' }}>
                      {format(parseISO(act.createdAt), 'dd MMM, HH:mm')}
                    </span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--color-ink-muted)', lineHeight: 1.4 }}>
                    {act.details}{' '}
                    {act.issueIdentifier && (
                      <span className="type-mono" style={{ fontSize: 10, color: 'var(--color-primary)', background: 'var(--color-primary-muted)', padding: '1px 4px', borderRadius: 3 }}>
                        {act.issueIdentifier}
                      </span>
                    )}
                  </p>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 2 }}>
                    <span style={{ fontSize: 10, color: 'var(--color-ink-tertiary)' }}>{act.projectName}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </AppShell>
  );
}
