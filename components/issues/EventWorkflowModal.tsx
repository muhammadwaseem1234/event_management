'use client';

import { useState } from 'react';
import Modal from '@/components/ui/Modal';
import { Calendar, Sparkles } from 'lucide-react';

interface EventWorkflowModalProps {
  open: boolean;
  onClose: () => void;
  project: any;
  onCreateCampaign: (title: string, date: string) => Promise<void>;
}

export default function EventWorkflowModal({
  open,
  onClose,
  project,
  onCreateCampaign,
}: EventWorkflowModalProps) {
  const [title, setTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !eventDate) return;
    setSubmitting(true);
    try {
      await onCreateCampaign(title.trim(), eventDate);
      setTitle('');
      setEventDate('');
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Schedule Event Campaign (Masjid Workflow)" width={450}>
      <form onSubmit={handleSubmit}>
        <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{
            background: 'var(--color-primary-muted)',
            border: '1px solid rgba(94, 106, 210, 0.2)',
            borderRadius: 'var(--radius-lg)',
            padding: '12px 14px',
            display: 'flex',
            gap: 10,
            alignItems: 'flex-start',
          }}>
            <Sparkles size={16} style={{ color: 'var(--color-primary-hover)', marginTop: 2, flexShrink: 0 }} />
            <p style={{ fontSize: 12, color: 'var(--color-ink-muted)', lineHeight: 1.4 }}>
              Creating an event campaign will automatically schedule T-15, T-10, T-0, T+1, and T+3 workflow tasks for the content creation, videography, website, poster design, and lecturer coordination teams.
            </p>
          </div>

          {/* Event title */}
          <div>
            <label style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', marginBottom: 6, display: 'block' }}>Event Title</label>
            <input
              className="input"
              placeholder="e.g. Sheikh Ibrahim Lecture Series"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              autoFocus
            />
          </div>

          {/* Event Date (T0) */}
          <div>
            <label style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', marginBottom: 6, display: 'block' }}>Event Date (T-0)</label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
              <input
                type="date"
                className="input"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                required
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: 8,
          padding: '12px 20px',
          borderTop: '1px solid var(--color-hairline)',
        }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={submitting || !title || !eventDate} style={{ gap: 4 }}>
            {submitting ? 'Generating Campaign…' : 'Generate Event Campaign'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
