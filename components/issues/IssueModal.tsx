'use client';

import { useState, useEffect } from 'react';
import { Issue, Project, Status, Priority, Cycle, DEFAULT_LABELS } from '@/lib/types';
import Modal from '@/components/ui/Modal';
import { PriorityPicker, StatusPicker } from '@/components/ui/Dropdown';
import { Calendar, Tag, X, AlignLeft, Layers, Link2, Sparkles, User } from 'lucide-react';
import { User as UserType } from '@/lib/types';

interface IssueModalProps {
  open: boolean;
  onClose: () => void;
  project: Project;
  issue?: Issue | null;
  defaultStatus?: Status;
  onSave: (data: Partial<Issue>) => Promise<void>;
  allIssues?: Issue[];
  allProjects?: Project[];
}

export default function IssueModal({
  open,
  onClose,
  project,
  issue,
  defaultStatus = 'backlog',
  onSave,
  allIssues = [],
  allProjects = [],
}: IssueModalProps) {
  const isEdit = !!issue;

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<Status>(defaultStatus);
  const [priority, setPriority] = useState<Priority>('none');
  const [labels, setLabels] = useState<string[]>([]);
  const [dueDate, setDueDate] = useState('');
  const [startDate, setStartDate] = useState('');
  const [cycleId, setCycleId] = useState('');
  const [parentId, setParentId] = useState('');
  const [routine, setRoutine] = useState('One time');
  const [isEvent, setIsEvent] = useState(false);
  const [assignees, setAssignees] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [teamUsers, setTeamUsers] = useState<UserType[]>([]);

  const [cycles, setCycles] = useState<Cycle[]>([]);

  useEffect(() => {
    if (!open) return;
    fetch(`/api/cycles?projectId=${project.id}`)
      .then((r) => r.ok ? r.json() : [])
      .then(setCycles)
      .catch(console.error);

    fetch('/api/users')
      .then((r) => r.ok ? r.json() : [])
      .then(setTeamUsers)
      .catch(console.error);
  }, [open, project.id]);

  useEffect(() => {
    if (!open) return;
    if (issue) {
      setTitle(issue.title);
      setDescription(issue.description || '');
      setStatus(issue.status);
      setPriority(issue.priority);
      setLabels(issue.labels);
      setDueDate(issue.dueDate || '');
      setStartDate(issue.startDate || '');
      setCycleId(issue.cycleId || '');
      setParentId(issue.parentId || '');
      setRoutine(issue.routine || 'One time');
      setIsEvent(issue.isEvent || false);
      setAssignees(issue.assignees || []);
    } else {
      setTitle('');
      setDescription('');
      setStatus(defaultStatus);
      setPriority('none');
      setLabels([]);
      setDueDate('');
      setStartDate('');
      setCycleId('');
      setParentId('');
      setRoutine('One time');
      setIsEvent(false);
      setAssignees([]);
    }
  }, [open, issue, defaultStatus]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);
    try {
      await onSave({
        title: title.trim(),
        description,
        status,
        priority,
        labels,
        dueDate: dueDate || undefined,
        startDate: startDate || undefined,
        cycleId: cycleId || undefined,
        parentId: parentId || undefined,
        routine: routine || undefined,
        isEvent,
        assignees,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  function toggleLabel(name: string) {
    setLabels((prev) => prev.includes(name) ? prev.filter((l) => l !== name) : [...prev, name]);
  }

  // All events across all spaces — for linking tasks to events
  const allEvents = allIssues.filter((i) => i.isEvent && (!issue || i.id !== issue.id));

  // Helper: get project name for display
  const getProjectName = (projectId: string) => {
    const p = allProjects.find((proj) => proj.id === projectId);
    return p ? `${p.emoji} ${p.name}` : projectId;
  };

  return (
    <Modal open={open} onClose={onClose} width={600}>
      <form onSubmit={handleSubmit}>
        {/* Header: identifier + isEvent toggle + status/priority */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '12px 16px 10px',
          borderBottom: '1px solid var(--color-hairline)',
        }}>
          <span className="type-mono" style={{ color: 'var(--color-ink-tertiary)', fontSize: 11 }}>
            {isEdit ? issue!.identifier : `${project.identifier}-?`}
          </span>

          {/* Is Event toggle */}
          <button
            type="button"
            onClick={() => setIsEvent((v) => !v)}
            title="Mark as Event (can be linked to tasks from any space)"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 5,
              padding: '3px 8px',
              borderRadius: 'var(--radius-pill)',
              fontSize: 11,
              fontWeight: 500,
              cursor: 'pointer',
              border: `1px solid ${isEvent ? 'rgba(94,106,210,0.5)' : 'var(--color-hairline)'}`,
              background: isEvent ? 'var(--color-primary-muted)' : 'var(--color-surface-2)',
              color: isEvent ? 'var(--color-primary-hover)' : 'var(--color-ink-tertiary)',
              transition: 'all 0.12s ease',
            }}
          >
            <Sparkles size={10} />
            Event
          </button>

          <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
            <StatusPicker value={status} onChange={setStatus} showLabel />
            <PriorityPicker value={priority} onChange={setPriority} showLabel />
          </div>
        </div>

        {/* If Event — accent banner */}
        {isEvent && (
          <div style={{
            padding: '8px 16px',
            background: 'var(--color-primary-muted)',
            borderBottom: '1px solid rgba(94,106,210,0.2)',
            fontSize: 12,
            color: 'var(--color-primary-hover)',
            display: 'flex',
            alignItems: 'center',
            gap: 6,
          }}>
            <Sparkles size={12} />
            This issue will be an <strong>Event</strong> — tasks from any space can be linked to it.
          </div>
        )}

        {/* Title */}
        <div style={{ padding: '12px 16px 0' }}>
          <input
            className="input"
            placeholder={isEvent ? 'Event title (e.g. Eid Al Adha 2026)' : 'Issue title'}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            autoFocus
            required
            style={{
              background: 'transparent',
              border: 'none',
              borderRadius: 0,
              padding: '4px 0',
              fontSize: 16,
              fontWeight: 500,
              color: 'var(--color-ink)',
              boxShadow: 'none',
            }}
          />
        </div>

        {/* Description */}
        <div style={{ padding: '6px 16px 0', display: 'flex', gap: 8, alignItems: 'flex-start' }}>
          <AlignLeft size={14} style={{ color: 'var(--color-ink-tertiary)', marginTop: 6, flexShrink: 0 }} />
          <textarea
            className="input"
            placeholder="Add a description..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            style={{
              background: 'transparent',
              border: 'none',
              borderRadius: 0,
              padding: '4px 0',
              fontSize: 13,
              color: 'var(--color-ink-muted)',
              resize: 'none',
              boxShadow: 'none',
            }}
          />
        </div>

        {/* Attributes grid */}
        <div style={{
          padding: '10px 16px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px 20px',
          borderTop: '1px solid var(--color-hairline)',
          borderBottom: '1px solid var(--color-hairline)',
          marginTop: 12,
        }}>
          {/* Start Date */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={13} style={{ color: 'var(--color-ink-tertiary)', flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', width: 70, flexShrink: 0 }}>Start Date</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'var(--color-ink-muted)', fontSize: 12, fontFamily: 'inherit', outline: 'none', cursor: 'pointer' }}
            />
          </div>

          {/* Due Date */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={13} style={{ color: 'var(--color-ink-tertiary)', flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', width: 70, flexShrink: 0 }}>Due Date</span>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'var(--color-ink-muted)', fontSize: 12, fontFamily: 'inherit', outline: 'none', cursor: 'pointer' }}
            />
          </div>

          {/* Cycle */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Layers size={13} style={{ color: 'var(--color-ink-tertiary)', flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', width: 70, flexShrink: 0 }}>Cycle</span>
            <select
              value={cycleId}
              onChange={(e) => setCycleId(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'var(--color-ink-muted)', fontSize: 12, outline: 'none', cursor: 'pointer' }}
            >
              <option value="">No Cycle</option>
              {cycles.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Routine */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Layers size={13} style={{ color: 'var(--color-ink-tertiary)', flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', width: 70, flexShrink: 0 }}>Routine</span>
            <select
              value={routine}
              onChange={(e) => setRoutine(e.target.value)}
              style={{ background: 'transparent', border: 'none', color: 'var(--color-ink-muted)', fontSize: 12, outline: 'none', cursor: 'pointer', maxWidth: 160 }}
            >
              <option value="One time">One time</option>
              <option value="Weekly">Weekly</option>
              <option value="Monthly">Monthly</option>
              <option value="Half yearly">Half yearly</option>
            </select>
          </div>

          {/* Link to Event — only shown when NOT creating an event itself */}
          {!isEvent && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, gridColumn: '1 / -1' }}>
              <Link2 size={13} style={{ color: allEvents.length > 0 ? 'var(--color-primary)' : 'var(--color-ink-tertiary)', flexShrink: 0 }} />
              <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', width: 70, flexShrink: 0 }}>Link to Event</span>
              <select
                value={parentId}
                onChange={(e) => setParentId(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: parentId ? 'var(--color-primary-hover)' : 'var(--color-ink-muted)',
                  fontSize: 12,
                  outline: 'none',
                  cursor: 'pointer',
                  flex: 1,
                  minWidth: 0,
                }}
              >
                <option value="">— No Event —</option>
                {allEvents.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    ✦ {ev.title} ({getProjectName(ev.projectId)})
                  </option>
                ))}
              </select>
              {allEvents.length === 0 && (
                <span style={{ fontSize: 11, color: 'var(--color-ink-tertiary)', fontStyle: 'italic' }}>
                  No events yet — create one first
                </span>
              )}
            </div>
          )}

          {/* Assignees selector list */}
          <div style={{ display: 'flex', alignItems: 'flex-start', gap: 8, gridColumn: '1 / -1', marginTop: 4 }}>
            <User size={13} style={{ color: 'var(--color-ink-tertiary)', marginTop: 2, flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', width: 70, flexShrink: 0 }}>Assignees</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, flex: 1 }}>
              {teamUsers.map((u) => {
                const assigned = assignees.includes(u.id);
                return (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => {
                      setAssignees((prev) =>
                        prev.includes(u.id) ? prev.filter((id) => id !== u.id) : [...prev, u.id]
                      );
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 4,
                      padding: '3px 8px',
                      borderRadius: 12,
                      fontSize: 11,
                      border: `1px solid ${assigned ? 'var(--color-primary-hover)' : 'var(--color-hairline)'}`,
                      background: assigned ? 'var(--color-primary-muted)' : 'var(--color-surface-2)',
                      color: assigned ? 'var(--color-ink)' : 'var(--color-ink-subtle)',
                      cursor: 'pointer',
                      transition: 'all 0.08s ease',
                    }}
                  >
                    <div style={{
                      width: 12, height: 12, borderRadius: '50%',
                      background: u.color || 'var(--color-primary)',
                      fontSize: 6, fontWeight: 700,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff'
                    }}>
                      {u.name[0].toUpperCase()}
                    </div>
                    {u.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Labels */}
        <div style={{ padding: '12px 16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
            <Tag size={13} style={{ color: 'var(--color-ink-tertiary)' }} />
            <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)' }}>Labels</span>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
            {DEFAULT_LABELS.map((label) => {
              const active = labels.includes(label.name);
              return (
                <button
                  key={label.id}
                  type="button"
                  onClick={() => toggleLabel(label.name)}
                  className="badge"
                  style={{
                    background: active ? `${label.color}22` : 'var(--color-surface-2)',
                    color: active ? label.color : 'var(--color-ink-tertiary)',
                    border: `1px solid ${active ? label.color + '44' : 'var(--color-hairline)'}`,
                    cursor: 'pointer',
                    fontSize: 11,
                    transition: 'all 0.1s ease',
                  }}
                >
                  {active && <X size={10} />}
                  {label.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 8,
          padding: '12px 16px',
          borderTop: '1px solid var(--color-hairline)',
        }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
            Cancel
          </button>
          <button
            type="submit"
            className="btn btn-primary btn-sm"
            disabled={saving || !title.trim()}
            style={isEvent ? {
              background: 'var(--color-primary)',
              boxShadow: '0 0 0 2px rgba(94,106,210,0.3)',
            } : {}}
          >
            {saving ? 'Saving…' : isEdit ? 'Save changes' : isEvent ? '✦ Create Event' : 'Create issue'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
