'use client';

import { useState, useEffect } from 'react';
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
  closestCorners,
} from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
  arrayMove,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Issue, Project, Status, STATUS_CONFIG, DEFAULT_LABELS } from '@/lib/types';
import { useUser } from '@/components/providers/UserContext';
import StatusIcon from '@/components/ui/StatusIcon';
import PriorityIcon from '@/components/ui/PriorityIcon';
import Avatar from '@/components/ui/Avatar';
import { Plus, GripVertical } from 'lucide-react';
import { format } from 'date-fns';

const STATUS_ORDER: Status[] = [
  'routine',
  'todo',
  'planning',
  'speaker_confirmed',
  'material_ready',
  'backlog',
  'in_progress',
  'done',
  'cancelled'
];

// Removed hardcoded SAMPLE_USERS

// ── Kanban Card ──────────────────────────────────────────────
interface KanbanCardProps {
  issue: Issue;
  onEdit: (issue: Issue) => void;
  isDragOverlay?: boolean;
}

function KanbanCard({ issue, onEdit, isDragOverlay = false }: KanbanCardProps) {
  const { users } = useUser();
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: issue.id,
    data: { type: 'issue', issue },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.35 : 1,
  };

  const labelColors: Record<string, string> = {};
  for (const l of DEFAULT_LABELS) labelColors[l.name] = l.color;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`kanban-card ${isDragOverlay ? 'dragging' : ''}`}
      onClick={() => onEdit(issue)}
    >
      {/* Header: identifier + priority */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
        <span className="type-mono" style={{ fontSize: 10, color: 'var(--color-ink-tertiary)' }}>
          {issue.identifier}
        </span>
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <PriorityIcon priority={issue.priority} size={12} />
          <div
            {...attributes}
            {...listeners}
            style={{ cursor: 'grab', color: 'var(--color-ink-tertiary)', display: 'flex', padding: 2 }}
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical size={11} />
          </div>
        </div>
      </div>

      {/* Title */}
      <p style={{
        fontSize: 13,
        color: 'var(--color-ink-muted)',
        lineHeight: 1.4,
        marginBottom: 10,
        display: '-webkit-box',
        WebkitLineClamp: 2,
        WebkitBoxOrient: 'vertical',
        overflow: 'hidden',
      }}>
        {issue.title}
      </p>

      {/* Footer: labels + assignees + date */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexWrap: 'wrap' }}>
        {issue.labels.slice(0, 1).map((label) => (
          <span
            key={label}
            className="badge"
            style={{
              background: `${labelColors[label] ?? '#5e6ad2'}18`,
              color: labelColors[label] ?? '#5e6ad2',
              border: `1px solid ${labelColors[label] ?? '#5e6ad2'}30`,
              fontSize: 10,
            }}
          >
            {label}
          </span>
        ))}
        {issue.dueDate && (
          <span style={{ fontSize: 10, color: new Date(issue.dueDate) < new Date() ? '#e54d4d' : 'var(--color-ink-tertiary)' }}>
            {format(new Date(issue.dueDate), 'dd MMM')}
          </span>
        )}
        <div style={{ marginLeft: 'auto', display: 'flex' }}>
          {issue.assignees.slice(0, 2).map((uid) => {
            const u = users.find((usr) => usr.id === uid);
            return (
              <div key={uid} style={{ marginLeft: -4 }}>
                <Avatar name={u ? u.name : uid} size={16} />
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

// ── Column ────────────────────────────────────────────────────
interface ColumnProps {
  status: Status;
  issues: Issue[];
  onEdit: (issue: Issue) => void;
  onAdd: (status: Status) => void;
}

function Column({ status, issues, onEdit, onAdd }: ColumnProps) {
  const cfg = STATUS_CONFIG[status];
  return (
    <div style={{
      width: 272,
      flexShrink: 0,
      display: 'flex',
      flexDirection: 'column',
      gap: 0,
      background: 'var(--color-surface-1)',
      border: '1px solid var(--color-hairline)',
      borderRadius: 'var(--radius-lg)',
      overflow: 'hidden',
      maxHeight: '100%',
      boxShadow: '0 1px 3px rgba(0,0,0,0.06)',
    }}>
      {/* Column header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '10px 12px 8px',
        borderBottom: '1px solid var(--color-hairline)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          <StatusIcon status={status} size={13} />
          <span style={{ fontSize: 12, fontWeight: 500, color: cfg.color }}>{cfg.label}</span>
          <span style={{
            background: 'var(--color-surface-3)',
            border: '1px solid var(--color-hairline)',
            borderRadius: 'var(--radius-pill)',
            padding: '1px 6px',
            fontSize: 10,
            color: 'var(--color-ink-tertiary)',
          }}>{issues.length}</span>
        </div>
        <button
          className="btn btn-ghost btn-icon"
          style={{ width: 22, height: 22, padding: 0 }}
          onClick={() => onAdd(status)}
          title={`Add to ${cfg.label}`}
        >
          <Plus size={12} />
        </button>
      </div>

      {/* Cards */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '10px 8px', display: 'flex', flexDirection: 'column', gap: 7 }}>
        <SortableContext items={issues.map((i) => i.id)} strategy={verticalListSortingStrategy}>
          {issues.map((issue) => (
            <KanbanCard key={issue.id} issue={issue} onEdit={onEdit} />
          ))}
        </SortableContext>

        {/* Quick add */}
        <button
          onClick={() => onAdd(status)}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            padding: '6px 8px',
            background: 'transparent',
            border: '1px dashed var(--color-hairline)',
            borderRadius: 'var(--radius-md)',
            color: 'var(--color-ink-tertiary)',
            fontSize: 12, cursor: 'pointer',
            width: '100%',
            transition: 'border-color 0.1s ease, color 0.1s ease',
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-hairline-strong)';
            (e.currentTarget as HTMLElement).style.color = 'var(--color-ink-subtle)';
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLElement).style.borderColor = 'var(--color-hairline)';
            (e.currentTarget as HTMLElement).style.color = 'var(--color-ink-tertiary)';
          }}
        >
          <Plus size={12} />
          New issue
        </button>
      </div>
    </div>
  );
}

// ── Board ─────────────────────────────────────────────────────
interface IssueBoardProps {
  issues: Issue[];
  project: Project;
  onUpdate: (id: string, data: Partial<Issue>) => Promise<void>;
  onEdit: (issue: Issue) => void;
  onAddIssue: (status: Status) => void;
}

export default function IssueBoard({ issues, project, onUpdate, onEdit, onAddIssue }: IssueBoardProps) {
  const [localIssues, setLocalIssues] = useState(issues);
  const [activeId, setActiveId] = useState<string | null>(null);

  // Keep in sync with parent
  useEffect(() => {
    setLocalIssues(issues);
  }, [issues]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const grouped: Record<Status, Issue[]> = {
    routine: [],
    todo: [],
    planning: [],
    speaker_confirmed: [],
    material_ready: [],
    backlog: [],
    in_progress: [],
    done: [],
    cancelled: [],
  };
  for (const issue of localIssues) {
    grouped[issue.status]?.push(issue);
  }
  for (const s of STATUS_ORDER) {
    grouped[s].sort((a, b) => a.order - b.order);
  }

  const activeIssue = activeId ? localIssues.find((i) => i.id === activeId) : null;

  function onDragStart({ active }: DragStartEvent) {
    setActiveId(active.id as string);
  }

  function onDragOver({ active, over }: DragOverEvent) {
    if (!over) return;
    const activeIssue = localIssues.find((i) => i.id === active.id);
    if (!activeIssue) return;

    // over a column header
    const overStatus = STATUS_ORDER.find((s) => s === over.id);
    if (overStatus && activeIssue.status !== overStatus) {
      setLocalIssues((prev) =>
        prev.map((i) => i.id === activeIssue.id ? { ...i, status: overStatus } : i)
      );
      return;
    }

    // over another card
    const overIssue = localIssues.find((i) => i.id === over.id);
    if (overIssue && overIssue.status !== activeIssue.status) {
      setLocalIssues((prev) =>
        prev.map((i) => i.id === activeIssue.id ? { ...i, status: overIssue.status } : i)
      );
    }
  }

  async function onDragEnd({ active, over }: DragEndEvent) {
    setActiveId(null);
    if (!over) return;

    const activeIssue = localIssues.find((i) => i.id === active.id);
    if (!activeIssue) return;

    // Persist status change
    const overIssue = localIssues.find((i) => i.id === over.id);
    const newStatus = overIssue ? overIssue.status : activeIssue.status;
    await onUpdate(activeIssue.id, { status: newStatus });
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
    >
      <div style={{
        display: 'flex',
        gap: 14,
        padding: '16px 20px 20px',
        overflowX: 'auto',
        overflowY: 'hidden',
        height: '100%',
        alignItems: 'flex-start',
        background: 'var(--color-canvas)',
      }}>
        {STATUS_ORDER.map((status) => (
          <Column
            key={status}
            status={status}
            issues={grouped[status]}
            onEdit={onEdit}
            onAdd={onAddIssue}
          />
        ))}
      </div>

      <DragOverlay>
        {activeIssue && (
          <KanbanCard issue={activeIssue} onEdit={() => {}} isDragOverlay />
        )}
      </DragOverlay>
    </DndContext>
  );
}
