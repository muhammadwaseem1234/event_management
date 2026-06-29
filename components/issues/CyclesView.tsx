'use client';

import { useState, useEffect } from 'react';
import { Cycle, Issue, Project, Status, STATUS_CONFIG } from '@/lib/types';
import StatusIcon from '@/components/ui/StatusIcon';
import PriorityIcon from '@/components/ui/PriorityIcon';
import { format, parseISO, isWithinInterval } from 'date-fns';
import { Plus, Calendar, Flame, CheckCircle, Clock } from 'lucide-react';
import Modal from '@/components/ui/Modal';

interface CyclesViewProps {
  project: Project;
  issues: Issue[];
  onAddIssue: (status: Status, cycleId?: string) => void;
  onEditIssue: (issue: Issue) => void;
}

export default function CyclesView({ project, issues, onAddIssue, onEditIssue }: CyclesViewProps) {
  const [cycles, setCycles] = useState<Cycle[]>([]);
  const [selectedCycleId, setSelectedCycleId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [newCycleOpen, setNewCycleOpen] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [saving, setSaving] = useState(false);

  async function loadCycles() {
    try {
      const res = await fetch(`/api/cycles?projectId=${project.id}`);
      if (res.ok) {
        const data = await res.json();
        setCycles(data);
        // Default to active cycle if present
        const active = data.find((c: Cycle) => c.isActive);
        if (active) {
          setSelectedCycleId(active.id);
        } else if (data.length > 0) {
          setSelectedCycleId(data[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCycles();
  }, [project.id]);

  async function handleCreateCycle(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !startDate || !endDate) return;
    setSaving(true);
    try {
      const res = await fetch('/api/cycles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectId: project.id,
          name,
          description,
          startDate,
          endDate,
          isActive: cycles.length === 0, // make first cycle active by default
        }),
      });
      if (res.ok) {
        const newCycle = await res.json();
        setCycles((prev) => [...prev, newCycle]);
        setSelectedCycleId(newCycle.id);
        setNewCycleOpen(false);
        setName('');
        setDescription('');
        setStartDate('');
        setEndDate('');
      }
    } finally {
      setSaving(false);
    }
  }

  const selectedCycle = cycles.find((c) => c.id === selectedCycleId);
  const cycleIssues = issues.filter((i) => i.cycleId === selectedCycleId);
  const completedIssues = cycleIssues.filter((i) => i.status === 'done');
  const completionRate = cycleIssues.length > 0 ? Math.round((completedIssues.length / cycleIssues.length) * 100) : 0;

  if (loading) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ color: 'var(--color-ink-tertiary)' }}>Loading cycles…</span>
      </div>
    );
  }

  return (
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
      {/* Sidebar: Cycles list */}
      <div style={{
        width: 240,
        borderRight: '1px solid var(--color-hairline)',
        background: 'var(--color-canvas)',
        display: 'flex',
        flexDirection: 'column',
        flexShrink: 0,
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px 10px',
        }}>
          <span className="type-eyebrow" style={{ color: 'var(--color-ink-tertiary)' }}>All Cycles</span>
          <button
            className="btn btn-ghost btn-icon"
            style={{ width: 22, height: 22, padding: 0 }}
            onClick={() => setNewCycleOpen(true)}
            title="Create Cycle"
          >
            <Plus size={13} />
          </button>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '4px' }}>
          {cycles.map((c) => {
            const isSelected = c.id === selectedCycleId;
            return (
              <div
                key={c.id}
                onClick={() => setSelectedCycleId(c.id)}
                className={`sidebar-item ${isSelected ? 'active' : ''}`}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'flex-start',
                  padding: '10px 12px',
                  gap: 3,
                }}
              >
                <div style={{ display: 'flex', width: '100%', justifyItems: 'center', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 13, fontWeight: 500, color: isSelected ? 'var(--color-ink)' : 'var(--color-ink-muted)' }}>
                    {c.name}
                  </span>
                  {c.isActive && (
                    <span
                      style={{
                        background: 'var(--color-primary-muted)',
                        color: 'var(--color-primary)',
                        fontSize: 9,
                        fontWeight: 600,
                        padding: '1px 5px',
                        borderRadius: 'var(--radius-pill)',
                        border: '1px solid rgba(94, 106, 210, 0.2)',
                      }}
                    >
                      Active
                    </span>
                  )}
                </div>
                <span style={{ fontSize: 11, color: 'var(--color-ink-tertiary)', display: 'flex', alignItems: 'center', gap: 4 }}>
                  <Calendar size={11} />
                  {format(parseISO(c.startDate), 'dd MMM')} - {format(parseISO(c.endDate), 'dd MMM yyyy')}
                </span>
              </div>
            );
          })}
          {cycles.length === 0 && (
            <div style={{ padding: '24px 16px', textStyle: 'italic', color: 'var(--color-ink-tertiary)', fontSize: 12 }}>
              No cycles created. Click + to start a sprint cycle.
            </div>
          )}
        </div>
      </div>

      {/* Main dashboard content */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
        {selectedCycle ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: 20, gap: 20 }}>
            {/* Header info */}
            <div style={{
              background: 'var(--color-surface-1)',
              border: '1px solid var(--color-hairline)',
              borderRadius: 'var(--radius-lg)',
              padding: '16px 20px',
              display: 'flex',
              flexDirection: 'column',
              gap: 12,
            }}>
              <div>
                <h2 style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-ink)' }}>{selectedCycle.name}</h2>
                <p style={{ fontSize: 12, color: 'var(--color-ink-subtle)', marginTop: 4 }}>
                  {selectedCycle.description || 'No description provided for this cycle.'}
                </p>
              </div>

              <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Calendar size={14} style={{ color: 'var(--color-ink-tertiary)' }} />
                  <span style={{ fontSize: 12, color: 'var(--color-ink-muted)' }}>
                    {format(parseISO(selectedCycle.startDate), 'dd MMMM')} – {format(parseISO(selectedCycle.endDate), 'dd MMMM yyyy')}
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Flame size={14} style={{ color: 'var(--color-warning)' }} />
                  <span style={{ fontSize: 12, color: 'var(--color-ink-muted)' }}>
                    {completionRate}% Completed
                  </span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Clock size={14} style={{ color: 'var(--color-ink-tertiary)' }} />
                  <span style={{ fontSize: 12, color: 'var(--color-ink-muted)' }}>
                    {cycleIssues.length} total issues ({completedIssues.length} done, {cycleIssues.length - completedIssues.length} open)
                  </span>
                </div>
              </div>

              {/* Progress bar */}
              <div style={{ width: '100%', height: 4, background: 'var(--color-surface-3)', borderRadius: 2, overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${completionRate}%`,
                    background: 'var(--color-primary)',
                    borderRadius: 2,
                    transition: 'width 0.3s ease',
                  }}
                />
              </div>
            </div>

            {/* Sprints issues list */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0 4px' }}>
                <span className="type-eyebrow" style={{ color: 'var(--color-ink-tertiary)' }}>Cycle Scope</span>
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ gap: 4 }}
                  onClick={() => openCreate('todo')}
                >
                  <Plus size={12} />
                  Add Issue to Cycle
                </button>
              </div>

              {cycleIssues.length === 0 ? (
                <div className="empty-state" style={{ background: 'var(--color-surface-1)', border: '1px solid var(--color-hairline)', borderRadius: 'var(--radius-lg)' }}>
                  <CheckCircle size={32} className="empty-state-icon" />
                  <p style={{ fontSize: 13, color: 'var(--color-ink-subtle)' }}>No issues in this cycle</p>
                  <button className="btn btn-secondary btn-sm" onClick={() => openCreate('todo')}>
                    Add existing or new issue
                  </button>
                </div>
              ) : (
                <div style={{ background: 'var(--color-surface-1)', border: '1px solid var(--color-hairline)', borderRadius: 'var(--radius-lg)', overflow: 'hidden' }}>
                  {cycleIssues.map((issue) => (
                    <div
                      key={issue.id}
                      className="issue-row"
                      style={{ borderBottom: '1px solid var(--color-hairline)' }}
                      onClick={() => onEditIssue(issue)}
                    >
                      <PriorityIcon priority={issue.priority} />
                      <StatusIcon status={issue.status} />
                      <span className="type-mono" style={{ fontSize: 11, color: 'var(--color-ink-tertiary)', width: 64 }}>
                        {issue.identifier}
                      </span>
                      <span style={{ fontSize: 13, color: 'var(--color-ink-muted)', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {issue.title}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12 }}>
            <span style={{ color: 'var(--color-ink-tertiary)' }}>Select or create a cycle to view sprint metrics.</span>
            <button className="btn btn-primary btn-sm" onClick={() => setNewCycleOpen(true)}>
              Create First Cycle
            </button>
          </div>
        )}
      </div>

      {/* New Cycle Modal */}
      <Modal open={newCycleOpen} onClose={() => setNewCycleOpen(false)} title="Create New Cycle" width={440}>
        <form onSubmit={handleCreateCycle}>
          <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', marginBottom: 6, display: 'block' }}>Name</label>
              <input
                className="input"
                placeholder="Cycle name (e.g. Cycle 4)"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                autoFocus
              />
            </div>
            <div>
              <label style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', marginBottom: 6, display: 'block' }}>Goal / Description</label>
              <textarea
                className="input"
                placeholder="What is the objective of this cycle?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
              />
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', marginBottom: 6, display: 'block' }}>Start Date</label>
                <input
                  type="date"
                  className="input"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  required
                />
              </div>
              <div style={{ flex: 1 }}>
                <label style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', marginBottom: 6, display: 'block' }}>End Date</label>
                <input
                  type="date"
                  className="input"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  required
                />
              </div>
            </div>
          </div>
          <div style={{
            display: 'flex', justifyContent: 'flex-end', gap: 8,
            padding: '12px 20px',
            borderTop: '1px solid var(--color-hairline)',
          }}>
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setNewCycleOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving || !name || !startDate || !endDate}>
              {saving ? 'Creating…' : 'Create Cycle'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
