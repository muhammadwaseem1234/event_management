'use client';

import { useState, useEffect } from 'react';
import { User, UserRole } from '@/lib/types';
import {
  Shield, UserCircle, Users, Plus, Trash2, Edit2, Check, X,
  Crown, Star, User as UserIcon, ChevronDown, Lock, Mail,
} from 'lucide-react';

const ROLE_CONFIG: Record<UserRole, {
  label: string;
  icon: React.FC<{ size?: number; style?: React.CSSProperties }>;
  color: string;
  description: string;
}> = {
  super_admin: {
    label: 'Super Admin',
    icon: Crown,
    color: '#f09236',
    description: 'Full control. Can manage all users, roles, and delete any task.',
  },
  admin: {
    label: 'Admin',
    icon: Star,
    color: '#6475e8',
    description: 'Can assign tasks, manage members, and remove any task.',
  },
  member: {
    label: 'Member',
    icon: UserIcon,
    color: '#8b92a0',
    description: 'Can create tasks and remove tasks they assigned or were assigned to them.',
  },
};

const AVATAR_COLORS = [
  '#6475e8', '#27a644', '#e8813a', '#e54d4d', '#3ea8a8', '#9b6ac9',
  '#c97c3e', '#2da8b8', '#d46bc4', '#5c8fd4',
];

function AvatarCircle({ user, size = 32 }: { user: User; size?: number }) {
  const initials = user.name.split(' ').map((w) => w[0]).join('').toUpperCase().slice(0, 2);
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: user.color,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      fontSize: size * 0.38, fontWeight: 600, color: '#fff',
      flexShrink: 0,
      letterSpacing: '-0.5px',
    }}>
      {initials}
    </div>
  );
}

function RoleBadge({ role }: { role: UserRole }) {
  const cfg = ROLE_CONFIG[role];
  const Icon = cfg.icon;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4,
      fontSize: 11, fontWeight: 600,
      color: cfg.color,
      background: `${cfg.color}18`,
      border: `1px solid ${cfg.color}40`,
      borderRadius: 'var(--radius-sm)',
      padding: '2px 8px',
    }}>
      <Icon size={10} />
      {cfg.label}
    </span>
  );
}

// Simulated "current user" — in production this would come from auth
const CURRENT_USER_ID = 'user_1';

export default function SettingsPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'members' | 'roles' | 'account'>('members');

  // New user form
  const [showAdd, setShowAdd] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<UserRole>('member');
  const [newColor, setNewColor] = useState(AVATAR_COLORS[0]);
  const [adding, setAdding] = useState(false);

  // Edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editRole, setEditRole] = useState<UserRole>('member');

  // Toast
  const [toast, setToast] = useState<{ msg: string; type: 'ok' | 'err' } | null>(null);

  const currentUser = users.find((u) => u.id === CURRENT_USER_ID);
  const canManage = currentUser?.role === 'super_admin' || currentUser?.role === 'admin';

  function showToast(msg: string, type: 'ok' | 'err' = 'ok') {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  }

  async function loadUsers() {
    try {
      const res = await fetch('/api/users');
      if (res.ok) setUsers(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadUsers(); }, []);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    setAdding(true);
    try {
      const res = await fetch('/api/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: newName, email: newEmail, role: newRole, color: newColor }),
      });
      if (res.ok) {
        const user = (await res.json()) as User;
        setUsers((prev) => [...prev, user]);
        setNewName(''); setNewEmail(''); setNewRole('member'); setShowAdd(false);
        showToast(`${user.name} added as ${ROLE_CONFIG[user.role].label}`);
      } else {
        showToast('Failed to add member', 'err');
      }
    } finally {
      setAdding(false);
    }
  }

  async function handleRoleChange(userId: string, role: UserRole) {
    const res = await fetch(`/api/users/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, role } : u));
      setEditingId(null);
      showToast('Role updated');
    } else {
      showToast('Failed to update role', 'err');
    }
  }

  async function handleToggleActive(userId: string, isActive: boolean) {
    const res = await fetch(`/api/users/${userId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive }),
    });
    if (res.ok) {
      setUsers((prev) => prev.map((u) => u.id === userId ? { ...u, isActive } : u));
      showToast(isActive ? 'Member activated' : 'Member deactivated');
    }
  }

  async function handleDelete(userId: string) {
    const target = users.find((u) => u.id === userId);
    if (!target) return;
    if (!confirm(`Remove ${target.name} from the workspace?`)) return;
    const res = await fetch(`/api/users/${userId}`, { method: 'DELETE' });
    if (res.ok) {
      setUsers((prev) => prev.filter((u) => u.id !== userId));
      showToast(`${target.name} removed`);
    } else {
      const body = await res.json();
      showToast(body.error || 'Cannot delete user', 'err');
    }
  }

  const TABS = [
    { id: 'members', label: 'Members', icon: Users },
    { id: 'roles', label: 'Roles & Permissions', icon: Shield },
    { id: 'account', label: 'My Account', icon: UserCircle },
  ] as const;

  return (
    <>
      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 24, right: 24, zIndex: 9999,
          padding: '10px 16px',
          background: toast.type === 'ok' ? 'var(--color-success)' : 'var(--color-danger)',
          color: '#fff',
          borderRadius: 'var(--radius-md)',
          fontSize: 13, fontWeight: 500,
          boxShadow: '0 4px 24px rgba(0,0,0,0.25)',
          animation: 'slideUp 0.18s ease',
        }}>
          {toast.type === 'ok' ? '✓ ' : '✕ '}{toast.msg}
        </div>
      )}

      {/* Header */}
      <div style={{
        borderBottom: '1px solid var(--color-hairline)',
        background: 'var(--color-surface-1)',
        flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 24px 0' }}>
          <Shield size={16} style={{ color: 'var(--color-primary)' }} />
          <h1 style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-ink)', letterSpacing: '-0.3px' }}>
            Settings
          </h1>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 2, padding: '8px 24px 0' }}>
          {TABS.map(({ id, label, icon: Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                onClick={() => setActiveTab(id as typeof activeTab)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 6,
                  padding: '7px 12px',
                  background: 'transparent',
                  border: 'none',
                  borderBottom: `2px solid ${active ? 'var(--color-primary)' : 'transparent'}`,
                  color: active ? 'var(--color-ink)' : 'var(--color-ink-subtle)',
                  fontSize: 13, fontWeight: active ? 500 : 400,
                  cursor: 'pointer',
                  transition: 'color 0.1s, border-color 0.1s',
                  marginBottom: -1,
                }}
              >
                <Icon size={13} />
                {label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Content */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '24px' }}>

        {/* ── Members Tab ── */}
        {activeTab === 'members' && (
          <div style={{ maxWidth: 740 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <div>
                <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink)', marginBottom: 4 }}>
                  Workspace Members
                </h2>
                <p style={{ fontSize: 12, color: 'var(--color-ink-tertiary)' }}>
                  {users.length} member{users.length !== 1 ? 's' : ''} · Manage who has access and their roles
                </p>
              </div>
              {canManage && (
                <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)} style={{ gap: 5 }}>
                  <Plus size={13} />
                  Invite Member
                </button>
              )}
            </div>

            {/* Add member form */}
            {showAdd && (
              <form onSubmit={handleAdd} style={{
                background: 'var(--color-surface-2)',
                border: '1px solid var(--color-hairline)',
                borderRadius: 'var(--radius-lg)',
                padding: 20, marginBottom: 16,
              }}>
                <h3 style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-ink)', marginBottom: 14 }}>
                  Invite New Member
                </h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                  <div>
                    <label style={{ fontSize: 11, color: 'var(--color-ink-tertiary)', display: 'block', marginBottom: 4 }}>Full Name</label>
                    <input className="input" placeholder="e.g. John Smith" value={newName} onChange={(e) => setNewName(e.target.value)} required />
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: 'var(--color-ink-tertiary)', display: 'block', marginBottom: 4 }}>Email</label>
                    <input className="input" type="email" placeholder="john@ecwc.org" value={newEmail} onChange={(e) => setNewEmail(e.target.value)} required />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 16 }}>
                  <div>
                    <label style={{ fontSize: 11, color: 'var(--color-ink-tertiary)', display: 'block', marginBottom: 4 }}>Role</label>
                    <select
                      className="input"
                      value={newRole}
                      onChange={(e) => setNewRole(e.target.value as UserRole)}
                    >
                      {Object.entries(ROLE_CONFIG).map(([r, cfg]) => (
                        <option key={r} value={r}>{cfg.label}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: 11, color: 'var(--color-ink-tertiary)', display: 'block', marginBottom: 4 }}>Avatar Color</label>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {AVATAR_COLORS.map((c) => (
                        <button
                          key={c} type="button"
                          onClick={() => setNewColor(c)}
                          style={{
                            width: 22, height: 22, borderRadius: '50%', background: c,
                            border: newColor === c ? '2px solid var(--color-ink)' : '2px solid transparent',
                            cursor: 'pointer', outline: 'none',
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="submit" className="btn btn-primary btn-sm" disabled={adding}>
                    {adding ? 'Adding…' : 'Add Member'}
                  </button>
                  <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowAdd(false)}>
                    Cancel
                  </button>
                </div>
              </form>
            )}

            {/* Members table */}
            <div style={{
              background: 'var(--color-surface-1)',
              border: '1px solid var(--color-hairline)',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
            }}>
              {/* Table header */}
              <div style={{
                display: 'grid', gridTemplateColumns: '1fr 160px 120px 80px',
                padding: '8px 16px',
                background: 'var(--color-surface-2)',
                borderBottom: '1px solid var(--color-hairline)',
              }}>
                {['Member', 'Role', 'Status', ''].map((h) => (
                  <span key={h} style={{ fontSize: 11, fontWeight: 500, color: 'var(--color-ink-tertiary)', textTransform: 'uppercase', letterSpacing: '0.4px' }}>
                    {h}
                  </span>
                ))}
              </div>

              {loading ? (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--color-ink-tertiary)', fontSize: 13 }}>
                  Loading…
                </div>
              ) : users.length === 0 ? (
                <div style={{ padding: '24px 16px', textAlign: 'center', color: 'var(--color-ink-tertiary)', fontSize: 13 }}>
                  No members yet.
                </div>
              ) : (
                users.map((user) => {
                  const isCurrentUser = user.id === CURRENT_USER_ID;
                  const isSelf = isCurrentUser;
                  const isEditing = editingId === user.id;
                  const canEdit = canManage && !isSelf;
                  const canDelete = (currentUser?.role === 'super_admin' && !isSelf);

                  return (
                    <div
                      key={user.id}
                      style={{
                        display: 'grid',
                        gridTemplateColumns: '1fr 160px 120px 80px',
                        padding: '12px 16px',
                        alignItems: 'center',
                        borderBottom: '1px solid var(--color-hairline)',
                        opacity: user.isActive ? 1 : 0.55,
                        transition: 'opacity 0.1s',
                      }}
                    >
                      {/* Name + email */}
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <AvatarCircle user={user} size={34} />
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--color-ink)' }}>{user.name}</span>
                            {isSelf && (
                              <span style={{ fontSize: 10, color: 'var(--color-ink-tertiary)', background: 'var(--color-surface-3)', padding: '1px 6px', borderRadius: 4 }}>You</span>
                            )}
                          </div>
                          <span style={{ fontSize: 11, color: 'var(--color-ink-tertiary)' }}>{user.email}</span>
                        </div>
                      </div>

                      {/* Role */}
                      <div>
                        {isEditing ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <select
                              value={editRole}
                              onChange={(e) => setEditRole(e.target.value as UserRole)}
                              style={{ fontSize: 11, padding: '3px 6px', background: 'var(--color-surface-3)', border: '1px solid var(--color-hairline)', borderRadius: 4, color: 'var(--color-ink)', outline: 'none' }}
                              autoFocus
                            >
                              {Object.entries(ROLE_CONFIG).map(([r, cfg]) => (
                                <option key={r} value={r}>{cfg.label}</option>
                              ))}
                            </select>
                            <button
                              onClick={() => handleRoleChange(user.id, editRole)}
                              style={{ background: 'var(--color-success)', border: 'none', borderRadius: 4, padding: '3px 6px', cursor: 'pointer', color: '#fff' }}
                            >
                              <Check size={11} />
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              style={{ background: 'var(--color-surface-3)', border: 'none', borderRadius: 4, padding: '3px 6px', cursor: 'pointer', color: 'var(--color-ink-subtle)' }}
                            >
                              <X size={11} />
                            </button>
                          </div>
                        ) : (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <RoleBadge role={user.role} />
                            {canEdit && (
                              <button
                                onClick={() => { setEditingId(user.id); setEditRole(user.role); }}
                                style={{ background: 'transparent', border: 'none', cursor: 'pointer', padding: 2, color: 'var(--color-ink-tertiary)', borderRadius: 3, opacity: 0.6 }}
                                title="Edit role"
                              >
                                <Edit2 size={10} />
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Active status */}
                      <div>
                        {canEdit ? (
                          <button
                            onClick={() => handleToggleActive(user.id, !user.isActive)}
                            style={{
                              fontSize: 11, padding: '3px 10px',
                              background: user.isActive ? 'rgba(39,166,68,0.12)' : 'var(--color-surface-3)',
                              border: `1px solid ${user.isActive ? 'rgba(39,166,68,0.3)' : 'var(--color-hairline)'}`,
                              color: user.isActive ? 'var(--color-success)' : 'var(--color-ink-tertiary)',
                              borderRadius: 4, cursor: 'pointer', fontWeight: 500,
                            }}
                          >
                            {user.isActive ? 'Active' : 'Inactive'}
                          </button>
                        ) : (
                          <span style={{
                            fontSize: 11, padding: '3px 10px',
                            background: user.isActive ? 'rgba(39,166,68,0.12)' : 'var(--color-surface-3)',
                            border: `1px solid ${user.isActive ? 'rgba(39,166,68,0.3)' : 'var(--color-hairline)'}`,
                            color: user.isActive ? 'var(--color-success)' : 'var(--color-ink-tertiary)',
                            borderRadius: 4, fontWeight: 500, display: 'inline-block',
                          }}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </span>
                        )}
                      </div>

                      {/* Actions */}
                      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                        {canDelete && (
                          <button
                            onClick={() => handleDelete(user.id)}
                            title="Remove member"
                            style={{
                              background: 'transparent', border: 'none', cursor: 'pointer',
                              color: 'var(--color-ink-tertiary)', borderRadius: 4, padding: 4,
                              transition: 'color 0.1s',
                            }}
                            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--color-danger)')}
                            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--color-ink-tertiary)')}
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* ── Roles & Permissions Tab ── */}
        {activeTab === 'roles' && (
          <div style={{ maxWidth: 700 }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink)', marginBottom: 6 }}>
              Roles & Permissions
            </h2>
            <p style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', marginBottom: 24 }}>
              Understanding what each role can do in the workspace.
            </p>

            {/* Role cards */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 32 }}>
              {(Object.entries(ROLE_CONFIG) as [UserRole, typeof ROLE_CONFIG[UserRole]][]).map(([role, cfg]) => {
                const Icon = cfg.icon;
                const roleUsers = users.filter((u) => u.role === role);
                return (
                  <div key={role} style={{
                    background: 'var(--color-surface-1)',
                    border: '1px solid var(--color-hairline)',
                    borderRadius: 'var(--radius-lg)',
                    padding: '16px 20px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                      <div style={{
                        width: 32, height: 32, borderRadius: 8,
                        background: `${cfg.color}18`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <Icon size={15} style={{ color: cfg.color }} />
                      </div>
                      <div>
                        <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-ink)' }}>{cfg.label}</span>
                        <span style={{ fontSize: 11, color: 'var(--color-ink-tertiary)', marginLeft: 8 }}>
                          {roleUsers.length} member{roleUsers.length !== 1 ? 's' : ''}
                        </span>
                      </div>
                    </div>
                    <p style={{ fontSize: 12, color: 'var(--color-ink-subtle)', marginBottom: 14 }}>{cfg.description}</p>

                    {/* Permission checklist */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 24px' }}>
                      {[
                        ['Create tasks', true],
                        ['Edit own tasks', true],
                        ['Assign tasks to others', role !== 'member'],
                        ['Remove assigned tasks', true],
                        ['Remove tasks assigned by others', role !== 'member'],
                        ['Manage members', role !== 'member'],
                        ['Change member roles', role === 'super_admin'],
                        ['Delete workspace data', role === 'super_admin'],
                      ].map(([perm, allowed]) => (
                        <div key={String(perm)} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <div style={{
                            width: 14, height: 14, borderRadius: '50%', flexShrink: 0,
                            background: allowed ? 'var(--color-success)' : 'var(--color-surface-3)',
                            border: `1px solid ${allowed ? 'rgba(39,166,68,0.3)' : 'var(--color-hairline)'}`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            {allowed ? (
                              <svg width={8} height={8} viewBox="0 0 8 8" fill="none">
                                <path d="M1.5 4L3 5.5L6.5 2" stroke="#fff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                            ) : (
                              <X size={6} style={{ color: 'var(--color-ink-tertiary)' }} />
                            )}
                          </div>
                          <span style={{ fontSize: 12, color: allowed ? 'var(--color-ink-muted)' : 'var(--color-ink-tertiary)' }}>
                            {String(perm)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Users with this role */}
                    {roleUsers.length > 0 && (
                      <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: 11, color: 'var(--color-ink-tertiary)' }}>Assigned to:</span>
                        <div style={{ display: 'flex', gap: 4 }}>
                          {roleUsers.map((u) => (
                            <div key={u.id} title={u.name}>
                              <AvatarCircle user={u} size={22} />
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Task permission policy */}
            <div style={{
              background: 'var(--color-primary-muted)',
              border: '1px solid rgba(100,117,232,0.3)',
              borderRadius: 'var(--radius-lg)',
              padding: '14px 18px',
            }}>
              <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                <Lock size={14} style={{ color: 'var(--color-primary)', marginTop: 1, flexShrink: 0 }} />
                <div>
                  <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-ink)', marginBottom: 4 }}>
                    Task Removal Policy
                  </p>
                  <p style={{ fontSize: 12, color: 'var(--color-ink-subtle)', lineHeight: 1.5 }}>
                    A task can be removed by: <strong>the person who created/assigned it</strong>,
                    the <strong>person the task is assigned to</strong>, or any <strong>Admin / Super Admin</strong>.
                    Regular members cannot delete tasks assigned by other members.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ── My Account Tab ── */}
        {activeTab === 'account' && currentUser && (
          <div style={{ maxWidth: 520 }}>
            <h2 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink)', marginBottom: 20 }}>
              My Account
            </h2>

            <div style={{
              background: 'var(--color-surface-1)',
              border: '1px solid var(--color-hairline)',
              borderRadius: 'var(--radius-lg)',
              overflow: 'hidden',
            }}>
              {/* Avatar section */}
              <div style={{
                padding: '24px 24px 20px',
                borderBottom: '1px solid var(--color-hairline)',
                display: 'flex', alignItems: 'center', gap: 16,
              }}>
                <AvatarCircle user={currentUser} size={56} />
                <div>
                  <h3 style={{ fontSize: 16, fontWeight: 600, color: 'var(--color-ink)', marginBottom: 3 }}>
                    {currentUser.name}
                  </h3>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <RoleBadge role={currentUser.role} />
                    <span style={{ fontSize: 11, color: 'var(--color-ink-tertiary)' }}>
                      {currentUser.email}
                    </span>
                  </div>
                </div>
              </div>

              {/* Details */}
              <div style={{ padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div>
                  <label style={{ fontSize: 11, color: 'var(--color-ink-tertiary)', display: 'block', marginBottom: 4 }}>
                    <Mail size={11} style={{ display: 'inline', marginRight: 4 }} />Email
                  </label>
                  <div style={{ fontSize: 13, color: 'var(--color-ink-muted)', padding: '7px 10px', background: 'var(--color-surface-2)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-hairline)' }}>
                    {currentUser.email}
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 11, color: 'var(--color-ink-tertiary)', display: 'block', marginBottom: 4 }}>
                    <Shield size={11} style={{ display: 'inline', marginRight: 4 }} />Role
                  </label>
                  <div style={{ padding: '7px 10px', background: 'var(--color-surface-2)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--color-hairline)' }}>
                    <RoleBadge role={currentUser.role} />
                    <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', marginLeft: 8 }}>
                      {ROLE_CONFIG[currentUser.role].description}
                    </span>
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: 11, color: 'var(--color-ink-tertiary)', display: 'block', marginBottom: 4 }}>
                    Avatar Color
                  </label>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {AVATAR_COLORS.map((c) => (
                      <button
                        key={c}
                        onClick={async () => {
                          const res = await fetch(`/api/users/${currentUser.id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ color: c }),
                          });
                          if (res.ok) {
                            setUsers((prev) => prev.map((u) => u.id === currentUser.id ? { ...u, color: c } : u));
                            showToast('Color updated');
                          }
                        }}
                        style={{
                          width: 26, height: 26, borderRadius: '50%', background: c,
                          border: currentUser.color === c ? '2px solid var(--color-ink)' : '2px solid transparent',
                          cursor: 'pointer', outline: 'none',
                          boxShadow: currentUser.color === c ? `0 0 0 1px ${c}` : 'none',
                        }}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {/* Joined date */}
              <div style={{
                padding: '10px 24px',
                borderTop: '1px solid var(--color-hairline)',
                background: 'var(--color-surface-2)',
              }}>
                <span style={{ fontSize: 11, color: 'var(--color-ink-tertiary)' }}>
                  Member since {new Date(currentUser.createdAt).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
