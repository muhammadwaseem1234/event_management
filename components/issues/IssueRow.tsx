'use client';

import { useState } from 'react';
import { Issue, Project, Status } from '@/lib/types';
import PriorityIcon from '@/components/ui/PriorityIcon';
import Avatar from '@/components/ui/Avatar';
import { PriorityPicker, StatusPicker, RoutinePicker } from '@/components/ui/Dropdown';
import { Trash2, Calendar as CalendarIcon, ChevronRight, ChevronDown, CornerDownRight } from 'lucide-react';
import { format, parseISO } from 'date-fns';

import { useUser } from '@/components/providers/UserContext';

interface IssueRowProps {
  issue: Issue;
  project: Project;
  onUpdate: (id: string, data: Partial<Issue>) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onEdit: (issue: Issue) => void;
  isSubtask?: boolean;
  hasChildren?: boolean;
  isExpanded?: boolean;
  onToggleExpand?: () => void;
}

export default function IssueRow({
  issue,
  project,
  onUpdate,
  onDelete,
  onEdit,
  isSubtask = false,
  hasChildren = false,
  isExpanded = false,
  onToggleExpand,
}: IssueRowProps) {
  const { users } = useUser();
  const [hovered, setHovered] = useState(false);
  const isCompleted = issue.status === 'done';

  const handleToggleCompleted = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const nextStatus: Status = isCompleted ? 'todo' : 'done';
    await onUpdate(issue.id, { status: nextStatus });
  };

  return (
    <div
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onClick={() => onEdit(issue)}
      style={{
        display: 'grid',
        gridTemplateColumns: '36px 1fr 110px 100px 90px 120px 130px 48px',
        alignItems: 'center',
        padding: '0 16px',
        height: 36,
        background: hovered ? 'var(--color-surface-2)' : 'transparent',
        borderBottom: '1px solid var(--color-hairline)',
        cursor: 'pointer',
        transition: 'background 0.08s ease',
      }}
    >
      {/* 1. Checkbox */}
      <div
        onClick={handleToggleCompleted}
        style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {isCompleted ? (
          <div style={{
            width: 14, height: 14, borderRadius: '50%',
            background: 'var(--color-success)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width={9} height={9} viewBox="0 0 9 9" fill="none">
              <path d="M1.5 4.5L3.5 6.5L7.5 2.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
        ) : (
          <div style={{
            width: 14, height: 14, borderRadius: '50%',
            border: `1.5px solid ${hovered ? 'var(--color-hairline-strong)' : 'var(--color-hairline)'}`,
            transition: 'border-color 0.08s ease',
          }} />
        )}
      </div>

      {/* 2. Title */}
      <div style={{
        fontSize: 13,
        color: isCompleted ? 'var(--color-ink-tertiary)' : 'var(--color-ink-muted)',
        textDecoration: isCompleted ? 'line-through' : 'none',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
        whiteSpace: 'nowrap',
        paddingRight: 12,
        display: 'flex',
        alignItems: 'center',
        gap: 6,
        paddingLeft: isSubtask ? 24 : 0,
      }}>
        {isSubtask && (
          <CornerDownRight size={12} style={{ color: 'var(--color-ink-tertiary)', flexShrink: 0 }} />
        )}
        {hasChildren && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleExpand?.();
            }}
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--color-ink-subtle)',
              padding: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 4,
              transition: 'background 0.08s ease',
            }}
            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--color-surface-3)'}
            onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
          >
            {isExpanded ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
          </button>
        )}
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {issue.title}
        </span>
      </div>

      {/* 3. Assignee */}
      <div onClick={(e) => e.stopPropagation()} style={{ display: 'flex', alignItems: 'center' }}>
        {issue.assignees.length === 0 ? (
          <div style={{
            width: 20, height: 20, borderRadius: '50%',
            border: '1px dashed var(--color-hairline-strong)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: 10, color: 'var(--color-ink-tertiary)',
          }}>+</div>
        ) : (
          <div style={{ display: 'flex', gap: -2 }}>
            {issue.assignees.slice(0, 2).map((uid) => {
              const u = users.find((usr) => usr.id === uid);
              return <Avatar key={uid} name={u ? u.name : uid} size={20} />;
            })}
          </div>
        )}
      </div>

      {/* 4. Due date */}
      <div onClick={(e) => e.stopPropagation()} style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        <CalendarIcon size={11} style={{ color: 'var(--color-ink-tertiary)', flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)' }}>
          {issue.dueDate ? format(parseISO(issue.dueDate), 'dd MMM') : '—'}
        </span>
      </div>

      {/* 5. Priority */}
      <div onClick={(e) => e.stopPropagation()}>
        <PriorityPicker
          value={issue.priority}
          onChange={(p) => onUpdate(issue.id, { priority: p })}
        />
      </div>

      {/* 6. Routine */}
      <div onClick={(e) => e.stopPropagation()}>
        <RoutinePicker
          value={issue.routine}
          onChange={(r) => onUpdate(issue.id, { routine: r })}
        />
      </div>

      {/* 7. Status */}
      <div onClick={(e) => e.stopPropagation()}>
        <StatusPicker
          value={issue.status}
          onChange={(s) => onUpdate(issue.id, { status: s })}
        />
      </div>

      {/* 8. Delete */}
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ display: 'flex', justifyContent: 'center', opacity: hovered ? 1 : 0, transition: 'opacity 0.1s' }}
      >
        <button
          className="btn btn-ghost btn-icon"
          onClick={() => onDelete(issue.id)}
          title="Delete"
          style={{ width: 24, height: 24, padding: 0 }}
        >
          <Trash2 size={11} style={{ color: 'var(--color-ink-tertiary)' }} />
        </button>
      </div>
    </div>
  );
}
