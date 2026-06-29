'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Issue, Project, Status, STATUS_CONFIG } from '@/lib/types';
import AppShell from '@/components/layout/AppShell';
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  startOfWeek,
  endOfWeek,
  isSameMonth,
  isSameDay,
  addMonths,
  parseISO,
} from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon, Sparkles } from 'lucide-react';

export default function EventsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [allIssues, setAllIssues] = useState<Issue[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  const [selectedEventId, setSelectedEventId] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const [projRes, issuesRes] = await Promise.all([
          fetch('/api/projects'),
          fetch('/api/issues'),
        ]);
        if (projRes.ok && issuesRes.ok) {
          setProjects(await projRes.json());
          setAllIssues(await issuesRes.json());
        }
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleToggleStatus = useCallback(async (id: string, currentStatus: Status) => {
    const nextStatus: Status = currentStatus === 'done' ? 'todo' : 'done';
    setAllIssues((prev) => prev.map((i) => i.id === id ? { ...i, status: nextStatus } : i));
    await fetch(`/api/issues/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: nextStatus }),
    });
  }, []);

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const days = useMemo(() => eachDayOfInterval({
    start: startOfWeek(monthStart),
    end: endOfWeek(monthEnd),
  }), [monthStart, monthEnd]);

  const rootEvents = useMemo(() => allIssues.filter((i) => !i.parentId), [allIssues]);

  const eventsByDate = useMemo(() => {
    const map: Record<string, Issue[]> = {};
    for (const event of rootEvents) {
      const dateStr = event.dueDate || event.startDate || event.createdAt.split('T')[0];
      if (!map[dateStr]) map[dateStr] = [];
      map[dateStr].push(event);
    }
    return map;
  }, [rootEvents]);

  const selectedEvent = useMemo(() => allIssues.find((i) => i.id === selectedEventId) || null, [allIssues, selectedEventId]);

  const relatedTasks = useMemo(() => {
    if (!selectedEventId) return [];
    return allIssues
      .filter((i) => i.parentId === selectedEventId || i.id === selectedEventId)
      .sort((a, b) => {
        const dA = a.startDate || a.dueDate || a.createdAt;
        const dB = b.startDate || b.dueDate || b.createdAt;
        return new Date(dA).getTime() - new Date(dB).getTime();
      });
  }, [allIssues, selectedEventId]);

  if (loading) {
    return (
      <div style={{ display: 'flex', height: '100vh', background: 'var(--color-canvas)', alignItems: 'center', justifyContent: 'center' }}>
        <span style={{ color: 'var(--color-ink-tertiary)', fontSize: 13 }}>Loading…</span>
      </div>
    );
  }

  return (
    <AppShell projects={projects} allIssues={allIssues}>
      {/* Page header */}
      <div style={{
        borderBottom: '1px solid var(--color-hairline)',
        background: 'var(--color-surface-1)',
        padding: '12px 20px',
        flexShrink: 0,
        display: 'flex',
        alignItems: 'center',
        gap: 10,
      }}>
        <CalendarIcon size={15} style={{ color: 'var(--color-primary)' }} />
        <h1 style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink)', letterSpacing: '-0.2px' }}>
          Events Calendar
        </h1>
        <span style={{ fontSize: 12, color: 'var(--color-ink-tertiary)' }}>
          — campaign workflow & team checklist tracker
        </span>
      </div>

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* ── Calendar grid ── */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          borderRight: '1px solid var(--color-hairline)',
          background: 'var(--color-canvas)',
          overflow: 'hidden',
        }}>
          {/* Month nav */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '10px 16px',
            borderBottom: '1px solid var(--color-hairline)',
            background: 'var(--color-surface-1)',
            flexShrink: 0,
          }}>
            <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--color-ink)' }}>
              {format(currentMonth, 'MMMM yyyy')}
            </span>
            <div style={{ display: 'flex', gap: 4 }}>
              <button className="btn btn-ghost btn-icon" onClick={() => setCurrentMonth((m) => addMonths(m, -1))}>
                <ChevronLeft size={14} />
              </button>
              <button className="btn btn-ghost btn-sm" onClick={() => setCurrentMonth(new Date())}>
                Today
              </button>
              <button className="btn btn-ghost btn-icon" onClick={() => setCurrentMonth((m) => addMonths(m, 1))}>
                <ChevronRight size={14} />
              </button>
            </div>
          </div>

          {/* Day-of-week labels */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            borderBottom: '1px solid var(--color-hairline)',
            background: 'var(--color-surface-1)',
            flexShrink: 0,
          }}>
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map((d) => (
              <div key={d} style={{
                textAlign: 'center',
                padding: '6px 0',
                fontSize: 10,
                fontWeight: 500,
                color: 'var(--color-ink-tertiary)',
                letterSpacing: '0.4px',
                textTransform: 'uppercase',
              }}>{d}</div>
            ))}
          </div>

          {/* Day cells grid */}
          <div style={{
            flex: 1,
            display: 'grid',
            gridTemplateColumns: 'repeat(7, 1fr)',
            gridAutoRows: '1fr',
            background: 'var(--color-hairline)',
            gap: '1px',
            overflow: 'hidden',
          }}>
            {days.map((day, idx) => {
              const dateStr = format(day, 'yyyy-MM-dd');
              const dayEvents = eventsByDate[dateStr] || [];
              const isCurrentMonth = isSameMonth(day, currentMonth);
              const isToday = isSameDay(day, new Date());

              return (
                <div
                  key={idx}
                  style={{
                    background: 'var(--color-surface-1)',
                    padding: '6px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 3,
                    opacity: isCurrentMonth ? 1 : 0.3,
                    minHeight: 0,
                  }}
                >
                  <span style={{
                    fontSize: 11,
                    fontWeight: isToday ? 700 : 400,
                    color: isToday ? '#fff' : 'var(--color-ink-subtle)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    width: 20, height: 20,
                    borderRadius: '50%',
                    background: isToday ? 'var(--color-primary)' : 'transparent',
                    flexShrink: 0,
                  }}>
                    {format(day, 'd')}
                  </span>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: 2, overflow: 'hidden' }}>
                    {dayEvents.slice(0, 3).map((evt) => {
                      const isSelected = evt.id === selectedEventId;
                      return (
                        <div
                          key={evt.id}
                          onClick={() => setSelectedEventId(isSelected ? null : evt.id)}
                          style={{
                            fontSize: 10,
                            padding: '2px 6px',
                            borderRadius: 4,
                            background: isSelected ? 'var(--color-primary)' : 'var(--color-primary-muted)',
                            border: `1px solid ${isSelected ? 'var(--color-primary)' : 'rgba(94,106,210,0.25)'}`,
                            color: isSelected ? '#fff' : 'var(--color-primary-hover)',
                            cursor: 'pointer',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            fontWeight: 500,
                            transition: 'all 0.08s ease',
                          }}
                          title={evt.title}
                        >
                          {evt.title.replace(/\[T.*?\]\s*/g, '')}
                        </div>
                      );
                    })}
                    {dayEvents.length > 3 && (
                      <span style={{ fontSize: 9, color: 'var(--color-ink-tertiary)', paddingLeft: 4 }}>
                        +{dayEvents.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ── Event details panel ── */}
        <div style={{
          width: 360,
          background: 'var(--color-surface-1)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          flexShrink: 0,
        }}>
          {selectedEvent ? (
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
              {/* Event title */}
              <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--color-hairline)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                  <Sparkles size={11} style={{ color: 'var(--color-primary)' }} />
                  <span style={{ fontSize: 10, fontWeight: 500, color: 'var(--color-primary)', letterSpacing: '0.5px', textTransform: 'uppercase' }}>
                    Campaign
                  </span>
                </div>
                <h2 style={{
                  fontSize: 15,
                  fontWeight: 600,
                  color: 'var(--color-ink)',
                  lineHeight: 1.3,
                  letterSpacing: '-0.3px',
                }}>
                  {selectedEvent.title.replace(/\[T.*?\]\s*/g, '')}
                </h2>
                {selectedEvent.dueDate && (
                  <p style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', marginTop: 6 }}>
                    {format(parseISO(selectedEvent.dueDate), 'EEEE, d MMMM yyyy')}
                  </p>
                )}
              </div>

              {/* Progress bar */}
              <div style={{ padding: '12px 20px', borderBottom: '1px solid var(--color-hairline)', flexShrink: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                  <span style={{ fontSize: 11, color: 'var(--color-ink-tertiary)' }}>Campaign Progress</span>
                  <span style={{ fontSize: 11, color: 'var(--color-ink-subtle)' }}>
                    {relatedTasks.filter((t) => t.status === 'done').length}/{relatedTasks.length} done
                  </span>
                </div>
                <div style={{ height: 3, background: 'var(--color-hairline)', borderRadius: 2, overflow: 'hidden' }}>
                  <div style={{
                    height: '100%',
                    background: 'var(--color-primary)',
                    borderRadius: 2,
                    width: relatedTasks.length > 0
                      ? `${(relatedTasks.filter((t) => t.status === 'done').length / relatedTasks.length) * 100}%`
                      : '0%',
                    transition: 'width 0.3s ease',
                  }} />
                </div>
              </div>

              {/* Checklist */}
              <div style={{ flex: 1, overflowY: 'auto', padding: '12px 16px', display: 'flex', flexDirection: 'column', gap: 4 }}>
                {relatedTasks.map((task) => {
                  const isDone = task.status === 'done';
                  const tMatch = task.title.match(/\[(T[-+\d]+)\]/);
                  const tTag = tMatch ? tMatch[1] : null;
                  const cleanTitle = task.title.replace(/\[T.*?\]\s*/g, '');

                  return (
                    <div
                      key={task.id}
                      style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: 10,
                        padding: '10px 12px',
                        background: 'var(--color-surface-2)',
                        border: '1px solid var(--color-hairline)',
                        borderRadius: 'var(--radius-md)',
                        transition: 'border-color 0.08s ease',
                      }}
                    >
                      {/* Checkbox */}
                      <button
                        onClick={() => handleToggleStatus(task.id, task.status)}
                        style={{
                          background: 'transparent', border: 'none', cursor: 'pointer',
                          padding: 0, marginTop: 1, display: 'flex', flexShrink: 0,
                        }}
                      >
                        {isDone ? (
                          <div style={{
                            width: 15, height: 15, borderRadius: '50%',
                            background: 'var(--color-success)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                          }}>
                            <svg width={9} height={9} viewBox="0 0 9 9" fill="none">
                              <path d="M1.5 4.5L3.5 6.5L7.5 2.5" stroke="#fff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                            </svg>
                          </div>
                        ) : (
                          <div style={{
                            width: 15, height: 15, borderRadius: '50%',
                            border: '1.5px solid var(--color-hairline-strong)',
                          }} />
                        )}
                      </button>

                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 2 }}>
                          {tTag && (
                            <span style={{
                              fontSize: 9,
                              fontWeight: 600,
                              background: isDone ? 'rgba(39,166,68,0.12)' : 'var(--color-primary-muted)',
                              color: isDone ? 'var(--color-success)' : 'var(--color-primary-hover)',
                              padding: '1px 6px',
                              borderRadius: 4,
                              letterSpacing: '0.3px',
                              textTransform: 'uppercase',
                              fontFamily: 'monospace',
                            }}>
                              {tTag}
                            </span>
                          )}
                        </div>
                        <p style={{
                          fontSize: 12,
                          color: isDone ? 'var(--color-ink-tertiary)' : 'var(--color-ink-muted)',
                          textDecoration: isDone ? 'line-through' : 'none',
                          lineHeight: 1.4,
                        }}>
                          {cleanTitle}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 32, textAlign: 'center' }}>
              <div>
                <CalendarIcon size={28} style={{ color: 'var(--color-ink-tertiary)', opacity: 0.4, margin: '0 auto 12px' }} />
                <p style={{ fontSize: 13, color: 'var(--color-ink-tertiary)' }}>
                  Click any event on the calendar to see its campaign checklist.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
