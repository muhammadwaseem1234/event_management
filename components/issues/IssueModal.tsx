'use client';

import { useState, useEffect } from 'react';
import { Issue, Project, Status, Priority, Cycle, DEFAULT_LABELS } from '@/lib/types';
import Modal from '@/components/ui/Modal';
import { PriorityPicker, StatusPicker } from '@/components/ui/Dropdown';
import { Calendar, Tag, X, AlignLeft, Layers, ArrowUpRight } from 'lucide-react';

interface IssueModalProps {
  open: boolean;
  onClose: () => void;
  project: Project;
  issue?: Issue | null;  // if set → edit mode
  defaultStatus?: Status;
  onSave: (data: Partial<Issue>) => Promise<void>;
}

export default function IssueModal({
  open,
  onClose,
  project,
  issue,
  defaultStatus = 'backlog',
  onSave,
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
  const [saving, setSaving] = useState(false);

  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [projectIssues, setProjectIssues] = useState<Issue[]>([]);

  useEffect(() => {
    if (!open) return;
    async function loadFormOptions() {
      try {
        const [cyclesRes, issuesRes] = await Promise.all([
          fetch(`/api/cycles?projectId=${project.id}`),
          fetch(`/api/issues?projectId=${project.id}`),
        ]);
        if (cyclesRes.ok) setCycles(await cyclesRes.json());
        if (issuesRes.ok) setProjectIssues(await issuesRes.json());
      } catch (err) {
        console.error(err);
      }
    }
    loadFormOptions();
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
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  function toggleLabel(name: string) {
    setLabels((prev) => prev.includes(name) ? prev.filter((l) => l !== name) : [...prev, name]);
  }

  // Filter out self as potential parent
  const parentCandidates = projectIssues.filter((i) => !issue || i.id !== issue.id);

  return (
    <Modal open={open} onClose={onClose} width={600}>
      <form onSubmit={handleSubmit}>
        {/* Identifier + Status bar */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '12px 16px 8px',
          borderBottom: '1px solid var(--color-hairline)',
        }}>
          <span className="type-mono" style={{ color: 'var(--color-ink-tertiary)', fontSize: 11 }}>
            {isEdit ? issue!.identifier : `${project.identifier}-?`}
          </span>
          <div style={{ marginLeft: 'auto', display: 'flex', gap: 4 }}>
            <StatusPicker value={status} onChange={setStatus} showLabel />
            <PriorityPicker value={priority} onChange={setPriority} showLabel />
          </div>
        </div>

        {/* Title */}
        <div style={{ padding: '12px 16px 0' }}>
          <input
            className="input"
            placeholder="Issue title"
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

        {/* Attributes: Date + Cycle + Parent */}
        <div style={{
          padding: '8px 16px',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          gap: '12px 20px',
          borderTop: '1px solid var(--color-hairline)',
          borderBottom: '1px solid var(--color-hairline)',
          marginTop: 12,
        }}>
          {/* Start Date */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={13} style={{ color: 'var(--color-ink-tertiary)' }} />
            <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', width: 70 }}>Start Date</span>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--color-ink-muted)',
                fontSize: 12,
                fontFamily: 'inherit',
                outline: 'none',
                cursor: 'pointer',
              }}
            />
          </div>

          {/* Due Date */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Calendar size={13} style={{ color: 'var(--color-ink-tertiary)' }} />
            <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', width: 70 }}>Due Date</span>
            <input
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--color-ink-muted)',
                fontSize: 12,
                fontFamily: 'inherit',
                outline: 'none',
                cursor: 'pointer',
              }}
            />
          </div>

          {/* Cycle Picker */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Layers size={13} style={{ color: 'var(--color-ink-tertiary)' }} />
            <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', width: 70 }}>Cycle</span>
            <select
              value={cycleId}
              onChange={(e) => setCycleId(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--color-ink-muted)',
                fontSize: 12,
                outline: 'none',
                cursor: 'pointer',
              }}
            >
              <option value="">No Cycle</option>
              {cycles.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Parent Issue Picker */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <ArrowUpRight size={13} style={{ color: 'var(--color-ink-tertiary)' }} />
            <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', width: 70 }}>Parent</span>
            <select
              value={parentId}
              onChange={(e) => setParentId(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--color-ink-muted)',
                fontSize: 12,
                outline: 'none',
                cursor: 'pointer',
                maxWidth: 160,
              }}
            >
              <option value="">No Parent</option>
              {parentCandidates.map((i) => (
                <option key={i.id} value={i.id}>{i.identifier} - {i.title.slice(0, 20)}…</option>
              ))}
            </select>
          </div>

          {/* Routine Picker */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Layers size={13} style={{ color: 'var(--color-ink-tertiary)' }} />
            <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', width: 70 }}>Routine</span>
            <select
              value={routine}
              onChange={(e) => setRoutine(e.target.value)}
              style={{
                background: 'transparent',
                border: 'none',
                color: 'var(--color-ink-muted)',
                fontSize: 12,
                outline: 'none',
                cursor: 'pointer',
                maxWidth: 160,
              }}
            >
              <option value="One time">One time</option>
              <option value="Weekly">Weekly</option>
              <option value="Half yearly">Half yearly</option>
            </select>
          </div>
        </div>

        {/* Labels */}
        <div style={{ padding: '12px 16px 12px' }}>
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
          <button type="submit" className="btn btn-primary btn-sm" disabled={saving || !title.trim()}>
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Create issue'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
