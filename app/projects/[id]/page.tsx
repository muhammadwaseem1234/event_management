'use client';

import { useState, useMemo } from 'react';
import { useParams, usePathname, useRouter } from 'next/navigation';
import { Issue, Status, STATUS_CONFIG, PRIORITY_CONFIG } from '@/lib/types';
import { useProject } from './layout';
import AppShell from '@/components/layout/AppShell';
import IssueList from '@/components/issues/IssueList';
import IssueBoard from '@/components/issues/IssueBoard';
import IssueTimeline from '@/components/issues/IssueTimeline';
import CyclesView from '@/components/issues/CyclesView';
import MinimalistCalendar from '@/components/issues/MinimalistCalendar';
import IssueModal from '@/components/issues/IssueModal';
import EventWorkflowModal from '@/components/issues/EventWorkflowModal';
import { DropdownWrapper } from '@/components/ui/Dropdown';
import {
  ListChecks, LayoutGrid, Plus, Filter, SlidersHorizontal,
  MoreHorizontal, ExternalLink, Layers, BarChart2, Calendar,
  PieChart, CheckCircle2, AlertTriangle, Sparkles
} from 'lucide-react';
import Link from 'next/link';

export default function ProjectPage() {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const projectId = params.id as string;

  const {
    project,
    projects,
    issues,
    allIssues,
    loading,
    createIssueLocal,
    updateIssueLocal,
    deleteIssueLocal,
  } = useProject();

  const [modalOpen, setModalOpen] = useState(false);
  const [workflowOpen, setWorkflowOpen] = useState(false);
  const [editingIssue, setEditingIssue] = useState<Issue | null>(null);
  const defaultStatusForProject = useMemo(() => {
    if (project?.id === 'proj_2') return 'routine' as Status;
    if (project?.id === 'proj_1') return 'backlog' as Status;
    return 'todo' as Status;
  }, [project]);

  const [defaultStatus, setDefaultStatus] = useState<Status>('todo');

  // Filters and Sorting State
  const [selectedAssignee, setSelectedAssignee] = useState<string>('all');
  const [selectedPriority, setSelectedPriority] = useState<string>('all');
  const [selectedLabel, setSelectedLabel] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'priority' | 'dueDate' | 'createdAt'>('priority');

  const isBoard = pathname.endsWith('/board');
  const isTimeline = pathname.endsWith('/timeline');
  const isCycles = pathname.endsWith('/cycles');
  const isReports = pathname.endsWith('/reports');
  const isCalendar = pathname.endsWith('/calendar');

  const handleSave = async (data: Partial<Issue>) => {
    if (editingIssue) {
      await updateIssueLocal(editingIssue.id, data);
    } else {
      await createIssueLocal(data);
    }
    setEditingIssue(null);
  };

  function openCreate(status?: Status) {
    setEditingIssue(null);
    setDefaultStatus(status || defaultStatusForProject);
    setModalOpen(true);
  }

  function openEdit(issue: Issue) {
    setEditingIssue(issue);
    setModalOpen(true);
  }

  // Filter & Sort logic
  const filteredAndSortedIssues = useMemo(() => {
    let result = [...issues];

    // Filter
    if (selectedAssignee !== 'all') {
      result = result.filter((i) => i.assignees.includes(selectedAssignee));
    }
    if (selectedPriority !== 'all') {
      result = result.filter((i) => i.priority === selectedPriority);
    }
    if (selectedLabel !== 'all') {
      result = result.filter((i) => i.labels.includes(selectedLabel));
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'priority') {
        const priorityWeight = { urgent: 4, high: 3, medium: 2, low: 1, none: 0 };
        return priorityWeight[b.priority] - priorityWeight[a.priority];
      }
      if (sortBy === 'dueDate') {
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    return result;
  }, [issues, selectedAssignee, selectedPriority, selectedLabel, sortBy]);

  // Reports view data calculations
  const reportStats = useMemo(() => {
    const total = issues.length;
    const completed = issues.filter((i) => i.status === 'done').length;
    const inProgress = issues.filter((i) => i.status === 'in_progress').length;
    const todo = issues.filter((i) => i.status === 'todo').length;
    const backlog = issues.filter((i) => i.status === 'backlog').length;

    const urgent = issues.filter((i) => i.priority === 'urgent').length;
    const high = issues.filter((i) => i.priority === 'high').length;
    const medium = issues.filter((i) => i.priority === 'medium').length;

    return { total, completed, inProgress, todo, backlog, urgent, high, medium };
  }, [issues]);

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', background: 'var(--color-canvas)' }}>
        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ color: 'var(--color-ink-tertiary)', fontSize: 13 }}>Loading workspace…</div>
        </div>
      </div>
    );
  }

  if (!project) return null;

  const NAV_TABS = [
    { label: 'Issues',   href: `/projects/${projectId}`,           icon: ListChecks },
    { label: 'Board',    href: `/projects/${projectId}/board`,      icon: LayoutGrid },
    { label: 'Calendar', href: `/projects/${projectId}/calendar`,   icon: Calendar },
  ];

  return (
    <AppShell projects={projects} currentProjectId={projectId} allIssues={allIssues}>
      {/* Project header */}
      <div style={{
        borderBottom: '1px solid var(--color-hairline)',
        background: 'var(--color-canvas)',
        flexShrink: 0,
      }}>
        {/* Title row */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '12px 20px 0',
        }}>
          <span style={{ fontSize: 18 }}>{project.emoji}</span>
          <h1 style={{
            fontSize: 15,
            fontWeight: 600,
            color: 'var(--color-ink)',
            letterSpacing: '-0.3px',
          }}>
            {project.name}
          </h1>
          <span style={{ fontSize: 11, color: 'var(--color-ink-tertiary)', marginLeft: 4 }} className="type-mono">
            {project.identifier}
          </span>
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
            {/* Event workflow creator */}
            <button
              className="btn btn-secondary btn-sm"
              onClick={() => setWorkflowOpen(true)}
              style={{ gap: 4, borderColor: 'rgba(94, 106, 210, 0.4)', background: 'var(--color-primary-muted)', color: 'var(--color-primary-hover)' }}
            >
              <Sparkles size={13} />
              <span>Event Workflow</span>
            </button>
            <button className="btn btn-primary btn-sm" onClick={() => openCreate()} style={{ gap: 5, padding: '5px 12px' }}>
              <Plus size={13} />
              Add issue
            </button>
          </div>
        </div>

        {/* View tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, padding: '6px 16px 0' }}>
          {NAV_TABS.map(({ label, href, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link key={href} href={href} className={`view-tab ${active ? 'active' : ''}`}>
                <Icon size={13} />
                {label}
              </Link>
            );
          })}

          {/* Filtering & Sorting controls */}
          {(!isCycles && !isReports && !isTimeline && !isCalendar) && (
            <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
              {/* Filters Dropdown */}
              <DropdownWrapper
                align="right"
                trigger={
                  <button className="btn btn-ghost btn-sm" style={{ gap: 4, fontSize: 12 }}>
                    <Filter size={11} />
                    <span>Filter</span>
                  </button>
                }
              >
                <div style={{ padding: '6px 10px', fontSize: 11, color: 'var(--color-ink-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Filter issues
                </div>
                <div className="dropdown-divider" />
                <div style={{ padding: '4px 8px', display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div>
                    <label style={{ fontSize: 10, color: 'var(--color-ink-tertiary)', display: 'block', marginBottom: 2 }}>Assignee</label>
                    <select
                      value={selectedAssignee}
                      onChange={(e) => setSelectedAssignee(e.target.value)}
                      style={{ background: 'var(--color-surface-3)', border: '1px solid var(--color-hairline)', color: 'var(--color-ink-muted)', fontSize: 12, padding: '2px 6px', borderRadius: 4, width: '100%', outline: 'none' }}
                    >
                      <option value="all">Everyone</option>
                      <option value="user_1">Aryaan Khan</option>
                      <option value="user_2">Sarah Chen</option>
                      <option value="user_3">Marcus Li</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 10, color: 'var(--color-ink-tertiary)', display: 'block', marginBottom: 2 }}>Priority</label>
                    <select
                      value={selectedPriority}
                      onChange={(e) => setSelectedPriority(e.target.value)}
                      style={{ background: 'var(--color-surface-3)', border: '1px solid var(--color-hairline)', color: 'var(--color-ink-muted)', fontSize: 12, padding: '2px 6px', borderRadius: 4, width: '100%', outline: 'none' }}
                    >
                      <option value="all">All Priorities</option>
                      <option value="urgent">Urgent</option>
                      <option value="high">High</option>
                      <option value="medium">Medium</option>
                      <option value="low">Low</option>
                      <option value="none">No Priority</option>
                    </select>
                  </div>
                </div>
              </DropdownWrapper>

              {/* Sorting Display Dropdown */}
              <DropdownWrapper
                align="right"
                trigger={
                  <button className="btn btn-ghost btn-sm" style={{ gap: 4, fontSize: 12 }}>
                    <SlidersHorizontal size={11} />
                    <span>Sort</span>
                  </button>
                }
              >
                <div style={{ padding: '6px 10px', fontSize: 11, color: 'var(--color-ink-tertiary)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Sort by
                </div>
                <div className="dropdown-divider" />
                {[
                  { label: 'Priority', value: 'priority' },
                  { label: 'Due Date', value: 'dueDate' },
                  { label: 'Created Date', value: 'createdAt' },
                ].map((option) => (
                  <div
                    key={option.value}
                    className={`dropdown-item ${sortBy === option.value ? 'active' : ''}`}
                    onClick={() => setSortBy(option.value as any)}
                  >
                    <span>{option.label}</span>
                  </div>
                ))}
              </DropdownWrapper>
            </div>
          )}
        </div>
      </div>

      {/* Content area */}
      <div style={{ flex: 1, overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
        {isBoard ? (
          <IssueBoard
            issues={filteredAndSortedIssues}
            project={project}
            onUpdate={updateIssueLocal}
            onEdit={openEdit}
            onAddIssue={openCreate}
          />
        ) : isCalendar ? (
          <MinimalistCalendar
            project={project}
            issues={issues}
            onEditIssue={openEdit}
          />
        ) : (
          /* Issues List View */
          filteredAndSortedIssues.length === 0 ? (
            <div className="empty-state">
              <ListChecks size={36} className="empty-state-icon" />
              <p style={{ fontSize: 14, color: 'var(--color-ink-subtle)', fontWeight: 500 }}>No issues found</p>
              <p style={{ fontSize: 12, color: 'var(--color-ink-tertiary)' }}>
                No issues match your current filter settings.
              </p>
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => { setSelectedAssignee('all'); setSelectedPriority('all'); setSelectedLabel('all'); }}
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <IssueList
              issues={filteredAndSortedIssues}
              project={project}
              onUpdate={updateIssueLocal}
              onDelete={deleteIssueLocal}
              onEdit={openEdit}
              onAddIssue={openCreate}
            />
          )
        )}
      </div>

      {/* Issue modal */}
      {project && (
        <IssueModal
          open={modalOpen}
          onClose={() => { setModalOpen(false); setEditingIssue(null); }}
          project={project}
          issue={editingIssue}
          defaultStatus={defaultStatus}
          onSave={handleSave}
        />
      )}

      {/* Masjid Event Workflow Modal */}
      {project && (
        <EventWorkflowModal
          open={workflowOpen}
          onClose={() => setWorkflowOpen(false)}
          project={project}
          onCreateCampaign={async (eventTitle, eventDateString) => {
            const t0 = new Date(eventDateString);
            const formatDate = (d: Date) => d.toISOString().split('T')[0];

            // T-15: Reel / Poster
            const t15Date = new Date(t0);
            t15Date.setDate(t0.getDate() - 15);
            const t15Issue = await createIssueLocal({
              title: `[T-15 Reel/Poster] for ${eventTitle}`,
              description: `Generate event reels and promotional graphics.`,
              status: 'todo',
              priority: 'high',
              labels: ['Content Creation', 'Poster Design'],
              assignees: ['user_2'],
              startDate: formatDate(t15Date),
              dueDate: formatDate(t15Date),
            });

            // T-10: Announcement Reminder
            const t10Date = new Date(t0);
            t10Date.setDate(t0.getDate() - 10);
            await createIssueLocal({
              title: `[T-10 Announcement Reminder] for ${eventTitle}`,
              description: `Publish website alerts and community updates.`,
              status: 'todo',
              priority: 'medium',
              labels: ['Website'],
              assignees: ['user_1'],
              startDate: formatDate(t10Date),
              dueDate: formatDate(t10Date),
              parentId: t15Issue.id,
            });

            // T-0: Event Shooting & Setup
            await createIssueLocal({
              title: `[T-0 Event Day Coverage]: ${eventTitle}`,
              description: `Camera coverage, venue setup, and coordinator briefings.`,
              status: 'todo',
              priority: 'urgent',
              labels: ['Videography', 'Venue Management', 'Lecturer Co-ordination'],
              assignees: ['user_3'],
              startDate: eventDateString,
              dueDate: eventDateString,
              parentId: t15Issue.id,
            });

            // T+1: Posting Highlights
            const tp1Date = new Date(t0);
            tp1Date.setDate(t0.getDate() + 1);
            await createIssueLocal({
              title: `[T+1 Post Highlights] for ${eventTitle}`,
              description: `Edit and publish main event highlight recap.`,
              status: 'todo',
              priority: 'high',
              labels: ['Content Creation'],
              assignees: ['user_2'],
              startDate: formatDate(tp1Date),
              dueDate: formatDate(tp1Date),
              parentId: t15Issue.id,
            });

            // T+X: Highlight Reels
            const tp3Date = new Date(t0);
            tp3Date.setDate(t0.getDate() + 3);
            await createIssueLocal({
              title: `[T+X Post Reels] from shot footage: ${eventTitle}`,
              description: `Publish short reels and clips from the event program.`,
              status: 'todo',
              priority: 'medium',
              labels: ['Videography', 'Content Creation'],
              assignees: ['user_1'],
              startDate: formatDate(tp3Date),
              dueDate: formatDate(tp3Date),
              parentId: t15Issue.id,
            });
          }}
        />
      )}
    </AppShell>
  );
}
