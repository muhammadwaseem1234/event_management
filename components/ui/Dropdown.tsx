'use client';

import { useState, useRef, useEffect } from 'react';
import { Priority, Status, PRIORITY_CONFIG, STATUS_CONFIG } from '@/lib/types';
import PriorityIcon from './PriorityIcon';
import StatusIcon from './StatusIcon';

// Generic Dropdown Wrapper
interface DropdownWrapperProps {
  trigger: React.ReactNode;
  children: React.ReactNode;
  align?: 'left' | 'right';
}

export function DropdownWrapper({ trigger, children, align = 'left' }: DropdownWrapperProps) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handler(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    if (open) document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  return (
    <div ref={ref} style={{ position: 'relative', display: 'inline-flex' }}>
      <div onClick={(e) => { e.stopPropagation(); setOpen((o) => !o); }}>{trigger}</div>
      {open && (
        <div
          className="dropdown"
          style={{
            top: '100%',
            marginTop: 4,
            [align === 'right' ? 'right' : 'left']: 0,
          }}
          onClick={(e) => e.stopPropagation()}
        >
          <div onClick={() => setOpen(false)}>{children}</div>
        </div>
      )}
    </div>
  );
}

// Priority Picker
interface PriorityPickerProps {
  value: Priority;
  onChange: (p: Priority) => void;
  showLabel?: boolean;
}

export function PriorityPicker({ value, onChange, showLabel = false }: PriorityPickerProps) {
  const priorities: Priority[] = ['urgent', 'high', 'medium', 'low', 'none'];
  return (
    <DropdownWrapper
      trigger={
        <button className="btn btn-ghost btn-sm" style={{ gap: 4, padding: '3px 6px' }} title="Priority">
          <PriorityIcon priority={value} />
          {showLabel && (
            <span style={{ color: PRIORITY_CONFIG[value].color, fontSize: 12 }}>
              {PRIORITY_CONFIG[value].label}
            </span>
          )}
        </button>
      }
    >
      {priorities.map((p) => (
        <div
          key={p}
          className={`dropdown-item ${value === p ? 'active' : ''}`}
          onClick={() => onChange(p)}
        >
          <PriorityIcon priority={p} />
          <span>{PRIORITY_CONFIG[p].label}</span>
        </div>
      ))}
    </DropdownWrapper>
  );
}

// Status Picker
interface StatusPickerProps {
  value: Status;
  onChange: (s: Status) => void;
  showLabel?: boolean;
}

export function StatusPicker({ value, onChange, showLabel = false }: StatusPickerProps) {
  const statuses: Status[] = ['routine', 'todo', 'planning', 'speaker_confirmed', 'material_ready', 'backlog', 'in_progress', 'done', 'cancelled'];
  return (
    <DropdownWrapper
      trigger={
        <button
          className="btn btn-ghost btn-sm"
          style={{
            gap: 4,
            padding: '2px 8px',
            fontSize: 10,
            fontWeight: 700,
            borderRadius: 4,
            textTransform: 'uppercase',
            color: STATUS_CONFIG[value]?.color || '#64748b',
            background: `${STATUS_CONFIG[value]?.color || '#64748b'}15`,
            border: `1.5px solid ${STATUS_CONFIG[value]?.color || '#64748b'}40`,
          }}
          title="Status"
        >
          <span>{STATUS_CONFIG[value]?.label}</span>
        </button>
      }
    >
      {statuses.map((s) => (
        <div
          key={s}
          className={`dropdown-item ${value === s ? 'active' : ''}`}
          onClick={() => onChange(s)}
          style={{ textTransform: 'uppercase', fontSize: 11, fontWeight: 700, color: STATUS_CONFIG[s]?.color }}
        >
          <StatusIcon status={s} />
          <span>{STATUS_CONFIG[s]?.label}</span>
        </div>
      ))}
    </DropdownWrapper>
  );
}

// Routine Picker
interface RoutinePickerProps {
  value?: string;
  onChange: (r: string) => void;
}

export function RoutinePicker({ value = 'One time', onChange }: RoutinePickerProps) {
  const routines = ['One time', 'Weekly', 'Half yearly'];
  
  // Custom theme colors for routines
  const getRoutineColor = (r: string) => {
    if (r === 'Weekly') return '#ec4899'; // pink
    if (r === 'Half yearly') return '#6366f1'; // blue-purple
    return '#8b5cf6'; // purple
  };

  return (
    <DropdownWrapper
      trigger={
        <button
          className="btn btn-ghost btn-sm"
          style={{
            padding: '2px 8px',
            fontSize: 11,
            fontWeight: 500,
            borderRadius: 4,
            color: getRoutineColor(value),
            background: `${getRoutineColor(value)}12`,
            border: 'none',
          }}
          title="Task Routine"
        >
          <span>{value}</span>
        </button>
      }
    >
      {routines.map((r) => (
        <div
          key={r}
          className={`dropdown-item ${value === r ? 'active' : ''}`}
          onClick={() => onChange(r)}
          style={{ fontSize: 12 }}
        >
          <span style={{ color: getRoutineColor(r), fontWeight: 500 }}>{r}</span>
        </div>
      ))}
    </DropdownWrapper>
  );
}
