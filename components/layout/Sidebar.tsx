'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { Project } from '@/lib/types';
import { useUser } from '@/components/providers/UserContext';
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Home,
  Calendar,
  User,
  Inbox,
  FolderOpen,
  Settings,
  Search,
  Sun,
  Moon,
} from 'lucide-react';

interface SidebarProps {
  projects: Project[];
  currentProjectId?: string;
  onNewProject: () => void;
  onSearch: () => void;
}

export default function Sidebar({ projects, currentProjectId, onNewProject, onSearch }: SidebarProps) {
  const pathname = usePathname();
  const [spacesOpen, setSpacesOpen] = useState(true);
  const [theme, setTheme] = useState<'light' | 'dark'>('dark');

  const { currentUser, users, setCurrentUserById } = useUser();

  useEffect(() => {
    const activeTheme = document.documentElement.getAttribute('data-theme') as 'light' | 'dark' || 'dark';
    setTheme(activeTheme);
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', nextTheme);
    localStorage.setItem('theme', nextTheme);
    setTheme(nextTheme);
  };

  const NAV_ITEMS = [
    { label: 'Home',            href: '/',           icon: Home },
    { label: 'Inbox',           href: '/inbox',       icon: Inbox },
    { label: 'My Tasks',        href: '/my-issues',   icon: User },
    { label: 'Events Calendar', href: '/events',      icon: Calendar },
  ];

  return (
    <div style={{
      width: 232,
      background: 'var(--color-surface-1)',
      borderRight: '1px solid var(--color-hairline)',
      display: 'flex',
      flexDirection: 'column',
      overflow: 'hidden',
      flexShrink: 0,
      height: '100%',
    }}>

      {/* ── Workspace Header ── */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '14px 12px 10px',
        borderBottom: '1px solid var(--color-hairline)',
        cursor: 'pointer',
        userSelect: 'none',
      }}>
        {/* Logo */}
        <div style={{
          width: 22, height: 22,
          borderRadius: 6,
          overflow: 'hidden',
          flexShrink: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          background: 'var(--color-primary)',
        }}>
          <Image
            src="/ecwc_logo.png"
            alt="ECWC"
            width={22}
            height={22}
            style={{ objectFit: 'cover', borderRadius: 4 }}
            onError={(e) => {
              // fallback to text if logo missing
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        </div>

        <span style={{
          fontSize: 13,
          fontWeight: 600,
          color: 'var(--color-ink)',
          letterSpacing: '-0.2px',
          flex: 1,
        }}>
          ECWC
        </span>
        <ChevronDown size={12} style={{ color: 'var(--color-ink-tertiary)', flexShrink: 0 }} />
      </div>

      {/* ── Search Bar ── */}
      <div
        onClick={onSearch}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          margin: '8px 8px 4px',
          padding: '6px 10px',
          background: 'var(--color-surface-2)',
          border: '1px solid var(--color-hairline)',
          borderRadius: 'var(--radius-md)',
          cursor: 'text',
          userSelect: 'none',
        }}
      >
        <Search size={12} style={{ color: 'var(--color-ink-tertiary)', flexShrink: 0 }} />
        <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', flex: 1 }}>Search…</span>
        <kbd style={{
          fontSize: 10,
          color: 'var(--color-ink-tertiary)',
          border: '1px solid var(--color-hairline-strong)',
          borderRadius: 4,
          padding: '1px 5px',
          background: 'var(--color-surface-3)',
          fontFamily: 'monospace',
        }}>⌘K</kbd>
      </div>

      {/* ── Scrollable nav area ── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '4px 0 20px' }}>

        {/* Main nav items */}
        <div style={{ padding: '4px 8px' }}>
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '6px 10px',
                  borderRadius: 'var(--radius-sm)',
                  background: active ? 'var(--color-surface-3)' : 'transparent',
                  color: active ? 'var(--color-ink)' : 'var(--color-ink-subtle)',
                  fontSize: 13,
                  fontWeight: active ? 500 : 400,
                  textDecoration: 'none',
                  transition: 'background 0.08s ease, color 0.08s ease',
                  marginBottom: 1,
                }}
                onMouseEnter={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = 'var(--color-surface-2)';
                    e.currentTarget.style.color = 'var(--color-ink-muted)';
                  }
                }}
                onMouseLeave={(e) => {
                  if (!active) {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.color = 'var(--color-ink-subtle)';
                  }
                }}
              >
                <item.icon size={14} style={{ color: active ? 'var(--color-primary)' : 'var(--color-ink-tertiary)', flexShrink: 0 }} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Divider */}
        <div style={{ height: 1, background: 'var(--color-hairline)', margin: '8px 12px' }} />

        {/* ── Spaces ── */}
        <div>
          {/* Section header */}
          <div
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '4px 12px 4px 14px',
              cursor: 'pointer',
              userSelect: 'none',
            }}
            onClick={() => setSpacesOpen(!spacesOpen)}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: 'var(--color-ink-tertiary)' }}>
              {spacesOpen ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
              <span style={{ fontSize: 11, fontWeight: 500, letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                Spaces
              </span>
            </div>
            <button
              onClick={(e) => { e.stopPropagation(); onNewProject(); }}
              style={{
                background: 'transparent', border: 'none', cursor: 'pointer',
                display: 'flex', padding: 3, borderRadius: 4,
                color: 'var(--color-ink-tertiary)',
                transition: 'color 0.08s ease',
              }}
              title="New Space"
              onMouseEnter={(e) => e.currentTarget.style.color = 'var(--color-ink-subtle)'}
              onMouseLeave={(e) => e.currentTarget.style.color = 'var(--color-ink-tertiary)'}
            >
              <Plus size={12} />
            </button>
          </div>

          {spacesOpen && (
            <div style={{ padding: '2px 8px', display: 'flex', flexDirection: 'column', gap: 1 }}>
              {projects.map((p) => {
                const active = pathname.startsWith(`/projects/${p.id}`);
                return (
                  <Link
                    key={p.id}
                    href={`/projects/${p.id}`}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '6px 10px',
                      borderRadius: 'var(--radius-sm)',
                      background: active ? 'var(--color-surface-3)' : 'transparent',
                      color: active ? 'var(--color-ink)' : 'var(--color-ink-subtle)',
                      fontSize: 13,
                      fontWeight: active ? 500 : 400,
                      textDecoration: 'none',
                      transition: 'background 0.08s ease, color 0.08s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (!active) {
                        e.currentTarget.style.background = 'var(--color-surface-2)';
                        e.currentTarget.style.color = 'var(--color-ink-muted)';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (!active) {
                        e.currentTarget.style.background = 'transparent';
                        e.currentTarget.style.color = 'var(--color-ink-subtle)';
                      }
                    }}
                  >
                    {/* Color dot */}
                    <span style={{
                      width: 7, height: 7, borderRadius: '50%',
                      background: p.color || 'var(--color-primary)',
                      flexShrink: 0,
                    }} />
                    <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }}>
                      {p.name}
                    </span>
                    <span style={{ fontSize: 14, flexShrink: 0 }}>{p.emoji}</span>
                  </Link>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── Simulated Active User ── */}
      {currentUser && (
        <div style={{
          borderTop: '1px solid var(--color-hairline)',
          padding: '10px 12px',
          display: 'flex',
          flexDirection: 'column',
          gap: 6,
          background: 'var(--color-surface-2)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ fontSize: 9, fontWeight: 600, color: 'var(--color-ink-tertiary)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
              Simulated Role
            </span>
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, position: 'relative' }}>
            {/* User Avatar Circle */}
            <div style={{
              width: 24, height: 24, borderRadius: '50%',
              background: currentUser.color || 'var(--color-primary)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 9, fontWeight: 700, color: '#fff',
              flexShrink: 0,
            }}>
              {currentUser.name.split(' ').map((n) => n[0]).join('').toUpperCase().slice(0, 2)}
            </div>

            <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
              <select
                value={currentUser.id}
                onChange={(e) => setCurrentUserById(e.target.value)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--color-ink)',
                  fontSize: 12,
                  fontWeight: 500,
                  width: '100%',
                  padding: 0,
                  margin: 0,
                  outline: 'none',
                  cursor: 'pointer',
                }}
              >
                {users.map((u) => (
                  <option key={u.id} value={u.id} style={{ background: 'var(--color-surface-1)', color: 'var(--color-ink)' }}>
                    {u.name} ({u.role.replace('_', ' ')})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      )}

      {/* ── Footer ── */}
      <div style={{
        borderTop: '1px solid var(--color-hairline)',
        padding: '8px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 8,
      }}>
        <Link
          href="/settings"
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '6px 10px',
            borderRadius: 'var(--radius-sm)',
            color: 'var(--color-ink-tertiary)',
            fontSize: 12,
            textDecoration: 'none',
            transition: 'background 0.08s ease, color 0.08s ease',
            flex: 1,
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--color-surface-2)';
            e.currentTarget.style.color = 'var(--color-ink-subtle)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = 'var(--color-ink-tertiary)';
          }}
        >
          <Settings size={13} />
          <span>Settings</span>
        </Link>
        <button
          onClick={toggleTheme}
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 28,
            height: 28,
            borderRadius: 'var(--radius-sm)',
            border: 'none',
            background: 'transparent',
            cursor: 'pointer',
            color: 'var(--color-ink-tertiary)',
            transition: 'background 0.08s ease, color 0.08s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = 'var(--color-surface-2)';
            e.currentTarget.style.color = 'var(--color-ink-subtle)';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'transparent';
            e.currentTarget.style.color = 'var(--color-ink-tertiary)';
          }}
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          {theme === 'dark' ? <Sun size={13} /> : <Moon size={13} />}
        </button>
      </div>
    </div>
  );
}
