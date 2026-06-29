'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Issue, Project } from '@/lib/types';
import Sidebar from '@/components/layout/Sidebar';
import Modal from '@/components/ui/Modal';
import { Search, X } from 'lucide-react';
import StatusIcon from '@/components/ui/StatusIcon';
import PriorityIcon from '@/components/ui/PriorityIcon';

interface AppShellProps {
  children: React.ReactNode;
  projects: Project[];
  currentProjectId?: string;
  allIssues?: Issue[];
}

export default function AppShell({ children, projects, currentProjectId, allIssues = [] }: AppShellProps) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [newProjectOpen, setNewProjectOpen] = useState(false);
  const [newProjectName, setNewProjectName] = useState('');
  const [newProjectEmoji, setNewProjectEmoji] = useState('🚀');
  const [newProjectColor, setNewProjectColor] = useState('#5e6ad2');
  const [saving, setSaving] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setSearchQuery('');
      }
    }
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (searchOpen) setTimeout(() => searchRef.current?.focus(), 50);
  }, [searchOpen]);

  const filteredIssues = allIssues.filter((i) =>
    searchQuery.length > 1 &&
    (i.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.identifier.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    if (!newProjectName.trim()) return;
    setSaving(true);
    try {
      const identifier = newProjectName.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 5) || 'PROJ';
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newProjectName.trim(), identifier, emoji: newProjectEmoji, color: newProjectColor }),
      });
      if (res.ok) {
        const p = await res.json();
        setNewProjectOpen(false);
        setNewProjectName('');
        router.push(`/projects/${p.id}`);
        router.refresh();
      }
    } finally {
      setSaving(false);
    }
  }

  const EMOJIS = ['🚀','🕌','📢','🛠️','📖','💡','🎯','🔥','⚡','🌐','📱','🎨'];
  const COLORS = ['#5e6ad2','#27a644','#e8813a','#e54d4d','#3ea8a8','#9b6ac9','#c97c3e'];

  return (
    <div style={{ display: 'flex', height: '100vh', overflow: 'hidden', background: 'var(--color-canvas)' }}>

      {/* Single clean sidebar — no icon strip */}
      <Sidebar
        projects={projects}
        currentProjectId={currentProjectId}
        onNewProject={() => setNewProjectOpen(true)}
        onSearch={() => setSearchOpen(true)}
      />

      {/* Main content */}
      <main style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        minWidth: 0,
        background: 'var(--color-canvas)',
      }}>
        {children}
      </main>

      {/* ── Search Modal ── */}
      <Modal open={searchOpen} onClose={() => { setSearchOpen(false); setSearchQuery(''); }} width={560}>
        <div>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 10,
            padding: '12px 16px',
            borderBottom: '1px solid var(--color-hairline)',
          }}>
            <Search size={14} style={{ color: 'var(--color-ink-tertiary)', flexShrink: 0 }} />
            <input
              ref={searchRef}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search issues, projects…"
              style={{
                flex: 1, background: 'transparent', border: 'none',
                color: 'var(--color-ink)', fontSize: 14, outline: 'none', fontFamily: 'inherit',
              }}
            />
            <kbd style={{
              fontSize: 10, color: 'var(--color-ink-tertiary)',
              border: '1px solid var(--color-hairline)',
              borderRadius: 4, padding: '2px 6px',
              background: 'var(--color-surface-3)',
            }}>ESC</kbd>
          </div>

          {searchQuery.length > 1 && (
            <div style={{ maxHeight: 360, overflowY: 'auto' }}>
              {filteredIssues.length === 0 ? (
                <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--color-ink-tertiary)', fontSize: 13 }}>
                  No results for "{searchQuery}"
                </div>
              ) : (
                filteredIssues.slice(0, 10).map((issue) => {
                  const proj = projects.find((p) => p.id === issue.projectId);
                  return (
                    <div
                      key={issue.id}
                      className="issue-row"
                      onClick={() => {
                        setSearchOpen(false);
                        setSearchQuery('');
                        router.push(`/projects/${issue.projectId}`);
                      }}
                    >
                      <PriorityIcon priority={issue.priority} />
                      <StatusIcon status={issue.status} />
                      <span style={{ fontSize: 11, color: 'var(--color-ink-tertiary)', fontFamily: 'monospace', flexShrink: 0 }}>
                        {issue.identifier}
                      </span>
                      <span style={{ flex: 1, fontSize: 13, color: 'var(--color-ink-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {issue.title}
                      </span>
                      <span style={{ fontSize: 11, color: 'var(--color-ink-tertiary)', flexShrink: 0 }}>{proj?.emoji}</span>
                    </div>
                  );
                })
              )}
            </div>
          )}

          {!searchQuery && (
            <div style={{ padding: '12px 16px 8px' }}>
              <p className="type-eyebrow" style={{ color: 'var(--color-ink-tertiary)', marginBottom: 8 }}>Spaces</p>
              {projects.map((p) => (
                <div
                  key={p.id}
                  className="issue-row"
                  style={{ padding: '7px 8px', borderRadius: 'var(--radius-md)' }}
                  onClick={() => { setSearchOpen(false); router.push(`/projects/${p.id}`); }}
                >
                  <span style={{ fontSize: 16 }}>{p.emoji}</span>
                  <span style={{ fontSize: 13, color: 'var(--color-ink-muted)' }}>{p.name}</span>
                  <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--color-ink-tertiary)' }} className="type-mono">{p.identifier}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {/* ── New Space Modal ── */}
      <Modal open={newProjectOpen} onClose={() => setNewProjectOpen(false)} title="New Space" width={440}>
        <form onSubmit={handleCreateProject}>
          <div style={{ padding: '16px 20px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', marginBottom: 6, display: 'block' }}>Icon</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {EMOJIS.map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setNewProjectEmoji(e)}
                    style={{
                      width: 34, height: 34, fontSize: 18,
                      background: newProjectEmoji === e ? 'var(--color-primary-muted)' : 'var(--color-surface-3)',
                      border: `1px solid ${newProjectEmoji === e ? 'var(--color-primary)' : 'var(--color-hairline)'}`,
                      borderRadius: 'var(--radius-sm)', cursor: 'pointer',
                    }}
                  >{e}</button>
                ))}
              </div>
            </div>

            <div>
              <label style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', marginBottom: 6, display: 'block' }}>Color</label>
              <div style={{ display: 'flex', gap: 6 }}>
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setNewProjectColor(c)}
                    style={{
                      width: 22, height: 22,
                      background: c,
                      borderRadius: '50%',
                      border: newProjectColor === c ? `2px solid var(--color-ink)` : '2px solid transparent',
                      cursor: 'pointer', outline: 'none',
                      boxShadow: newProjectColor === c ? `0 0 0 1px ${c}` : 'none',
                    }}
                  />
                ))}
              </div>
            </div>

            <div>
              <label style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', marginBottom: 6, display: 'block' }}>Name</label>
              <input
                className="input"
                placeholder="Space name (e.g. Marketing)"
                value={newProjectName}
                onChange={(e) => setNewProjectName(e.target.value)}
                required
                autoFocus
              />
            </div>
          </div>

          <div style={{
            display: 'flex', justifyContent: 'flex-end', gap: 8,
            padding: '12px 20px',
            borderTop: '1px solid var(--color-hairline)',
          }}>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setNewProjectOpen(false)}>Cancel</button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={saving || !newProjectName.trim()}>
              {saving ? 'Creating…' : 'Create Space'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
