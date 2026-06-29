'use client';

import { useState } from 'react';
import { Issue, Project, Status, STATUS_CONFIG } from '@/lib/types';
import IssueRow from './IssueRow';
import { ChevronRight, ChevronDown, Plus } from 'lucide-react';

interface IssueListProps {
  issues: Issue[];
  project: Project;
  onUpdate: (id: string, data: Partial<Issue>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onEdit: (issue: Issue) => void;
  onAddIssue: (status: Status) => void;
}

const STATUS_ORDER: Status[] = [
  'routine',
  'todo',
  'planning',
  'speaker_confirmed',
  'material_ready',
  'backlog',
  'in_progress',
  'done',
  'cancelled',
];

export default function IssueList({ issues, project, onUpdate, onDelete, onEdit, onAddIssue }: IssueListProps) {
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({ cancelled: true });
  const [expandedParents, setExpandedParents] = useState<Record<string, boolean>>({});

  // Group by status
  const grouped: Record<Status, Issue[]> = {
    routine: [], todo: [], planning: [], speaker_confirmed: [],
    material_ready: [], backlog: [], in_progress: [], done: [], cancelled: [],
  };
  for (const issue of issues) {
    if (grouped[issue.status]) grouped[issue.status].push(issue);
  }
  for (const status of STATUS_ORDER) {
    grouped[status].sort((a, b) => a.order - b.order);
  }

  function toggleParent(e: React.MouseEvent, parentId: string) {
    e.stopPropagation();
    setExpandedParents((prev) => ({ ...prev, [parentId]: !prev[parentId] }));
  }

  return (
    <div style={{ flex: 1, overflowY: 'auto', background: 'var(--color-canvas)' }}>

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

      {/* Status groups */}
      {STATUS_ORDER.map((status) => {
        const group = grouped[status];
        if (group.length === 0 && status !== 'todo' && status !== 'routine') return null;

        const isCollapsed = !!collapsed[status];
        const cfg = STATUS_CONFIG[status];

        const roots = group.filter((i) => !i.parentId || !group.some((p) => p.id === i.parentId));
        const getChildren = (parentId: string) => group.filter((i) => i.parentId === parentId);

        return (
          <div key={status}>
            {/* Group header */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 8,
                padding: '10px 20px 6px',
                cursor: 'pointer',
                userSelect: 'none',
              }}
              onClick={() => setCollapsed((c) => ({ ...c, [status]: !c[status] }))}
            >
              <span style={{ color: 'var(--color-ink-tertiary)', display: 'flex', alignItems: 'center' }}>
                {isCollapsed ? <ChevronRight size={13} /> : <ChevronDown size={13} />}
              </span>

              {/* Status colour dot */}
              <span style={{
                width: 8, height: 8, borderRadius: '50%',
                background: cfg?.color || 'var(--color-ink-subtle)',
                flexShrink: 0,
              }} />

              <span style={{
                fontSize: 12,
                fontWeight: 500,
                color: 'var(--color-ink-subtle)',
                letterSpacing: '0.2px',
              }}>
                {cfg?.label || status}
              </span>

              <span style={{ fontSize: 11, color: 'var(--color-ink-tertiary)' }}>
                {group.length}
              </span>

              <button
                onClick={(e) => { e.stopPropagation(); onAddIssue(status); }}
                style={{
                  background: 'transparent', border: 'none', cursor: 'pointer',
                  display: 'flex', color: 'var(--color-ink-tertiary)', padding: '2px 4px',
                  borderRadius: 4, marginLeft: 2,
                  transition: 'color 0.08s ease',
                }}
                title="Add task"
                onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-ink-subtle)'}
                onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-ink-tertiary)'}
              >
                <Plus size={12} />
              </button>
            </div>

            {/* Rows */}
            {!isCollapsed && (
              <div>
                {group.length === 0 ? (
                  <div style={{
                    padding: '8px 20px 12px 52px',
                    fontSize: 12,
                    color: 'var(--color-ink-tertiary)',
                    fontStyle: 'italic',
                  }}>
                    No tasks yet — click + to add one.
                  </div>
                ) : (
                  roots.map((root) => {
                    const children = getChildren(root.id);
                    const hasChildren = children.length > 0;
                    const isExpanded = expandedParents[root.id] !== false;

                    return (
                      <div key={root.id}>
                        <div style={{ position: 'relative' }}>
                          {hasChildren && (
                            <button
                              onClick={(e) => toggleParent(e, root.id)}
                              style={{
                                position: 'absolute',
                                left: 42,
                                top: '50%',
                                transform: 'translateY(-50%)',
                                background: 'transparent',
                                border: 'none',
                                cursor: 'pointer',
                                color: 'var(--color-ink-tertiary)',
                                padding: 2,
                                display: 'flex',
                                zIndex: 5,
                              }}
                            >
                              {isExpanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
                            </button>
                          )}
                          <IssueRow
                            issue={root}
                            project={project}
                            onUpdate={onUpdate}
                            onDelete={onDelete}
                            onEdit={onEdit}
                          />
                        </div>

                        {hasChildren && isExpanded && (
                          <div style={{
                            borderLeft: '1px solid var(--color-hairline)',
                            marginLeft: 52,
                          }}>
                            {children.map((child) => (
                              <IssueRow
                                key={child.id}
                                issue={child}
                                project={project}
                                onUpdate={onUpdate}
                                onDelete={onDelete}
                                onEdit={onEdit}
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
