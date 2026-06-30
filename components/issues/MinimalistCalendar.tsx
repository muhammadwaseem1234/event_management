'use client';

import { useState, useMemo } from 'react';
import { Issue, Project, STATUS_CONFIG } from '@/lib/types';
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
import StatusIcon from '@/components/ui/StatusIcon';
import PriorityIcon from '@/components/ui/PriorityIcon';

interface MinimalistCalendarProps {
  project: Project;
  issues: Issue[];
  onEditIssue: (issue: Issue) => void;
}

export default function MinimalistCalendar({ project, issues, onEditIssue }: MinimalistCalendarProps) {
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date('2026-06-29'));
  const [selectedDate, setSelectedDate] = useState<Date | null>(new Date('2026-06-29'));

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(monthStart);
  const startDate = startOfWeek(monthStart);
  const endDate = endOfWeek(monthEnd);

  const days = useMemo(() => {
    return eachDayOfInterval({ start: startDate, end: endDate });
  }, [startDate, endDate]);

  function shiftMonth(amount: number) {
    setCurrentMonth((prev) => addMonths(prev, amount));
  }

  // Group issues by date
  const issuesByDate = useMemo(() => {
    const map: Record<string, Issue[]> = {};
    for (const issue of issues) {
      const dateStr = issue.dueDate || issue.startDate || issue.createdAt.split('T')[0];
      if (!map[dateStr]) map[dateStr] = [];
      map[dateStr].push(issue);
    }
    return map;
  }, [issues]);

  const selectedDateStr = selectedDate ? format(selectedDate, 'yyyy-MM-dd') : '';
  const selectedDateIssues = issuesByDate[selectedDateStr] || [];

  return (
    <div style={{ flex: 1, display: 'flex', overflow: 'hidden', background: 'var(--color-canvas)' }}>
      {/* Left side: The monthly calendar grid */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        borderRight: '1px solid var(--color-hairline)',
        background: 'var(--color-canvas)',
      }}>
        {/* Month selector header */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '16px 20px',
          borderBottom: '1px solid var(--color-hairline)',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <CalendarIcon size={15} style={{ color: 'var(--color-primary-hover)' }} />
            <span style={{ fontSize: 14, fontWeight: 600, color: 'var(--color-ink)' }}>
              {format(currentMonth, 'MMMM yyyy')}
            </span>
          </div>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn btn-secondary btn-icon" onClick={() => shiftMonth(-1)}>
              <ChevronLeft size={14} />
            </button>
            <button className="btn btn-secondary btn-sm" onClick={() => setCurrentMonth(new Date('2026-06-29'))}>
              Today
            </button>
            <button className="btn btn-secondary btn-icon" onClick={() => shiftMonth(1)}>
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

        {/* Days of week header */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
          borderBottom: '1px solid var(--color-hairline)',
          background: 'var(--color-surface-2)',
          height: 28,
          alignItems: 'center',
          flexShrink: 0,
          textAlign: 'center',
        }}>
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
            <span key={d} style={{ fontSize: 10, fontWeight: 600, color: 'var(--color-ink-tertiary)', textTransform: 'uppercase' }}>
              {d}
            </span>
          ))}
        </div>

        {/* Calendar grid — each row fills equally */}
        <div style={{
          flex: 1,
          display: 'grid',
          gridTemplateColumns: 'repeat(7, minmax(0, 1fr))',
          gridAutoRows: '1fr',
          background: 'var(--color-hairline)',
          gap: '1px',
          overflowY: 'auto',
        }}>
          {days.map((day, idx) => {
            const dateStr = format(day, 'yyyy-MM-dd');
            const dayIssues = issuesByDate[dateStr] || [];
            const isCurrentMonth = isSameMonth(day, currentMonth);
            const isToday = isSameDay(day, new Date('2026-06-29'));
            const isSelected = selectedDate ? isSameDay(day, selectedDate) : false;

            return (
              <div
                key={idx}
                onClick={() => setSelectedDate(day)}
                style={{
                  background: isSelected
                    ? 'rgba(94,106,210,0.08)'
                    : isToday
                      ? 'rgba(94, 106, 210, 0.04)'
                      : 'var(--color-surface-1)',
                  padding: '10px 8px 8px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 4,
                  cursor: 'pointer',
                  position: 'relative',
                  opacity: isCurrentMonth ? 1 : 0.25,
                  minHeight: 0,
                  transition: 'background 0.1s ease',
                }}
                onMouseEnter={(e) => {
                  if (!isSelected) e.currentTarget.style.background = 'var(--color-surface-2)';
                }}
                onMouseLeave={(e) => {
                  if (!isSelected) {
                    e.currentTarget.style.background = isToday ? 'rgba(94, 106, 210, 0.04)' : 'var(--color-surface-1)';
                  }
                }}
              >
                {/* Day number */}
                <span style={{
                  fontSize: 11,
                  fontWeight: isToday ? 700 : 400,
                  color: isToday
                    ? 'var(--color-primary-hover)'
                    : isSelected
                      ? 'var(--color-ink)'
                      : 'var(--color-ink-muted)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  width: 18, height: 18,
                  borderRadius: '50%',
                  background: isToday ? 'var(--color-primary-muted)' : 'transparent',
                }}>
                  {format(day, 'd')}
                </span>

                {/* Micro indicators / issue list dots */}
                <div style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 3,
                  overflow: 'hidden',
                  marginTop: 2,
                }}>
                  {dayIssues.slice(0, 3).map((issue) => {
                    const isEventIssue = issue.isEvent;
                    return (
                      <div
                        key={issue.id}
                        style={{
                          fontSize: 9,
                          padding: '1px 5px',
                          borderRadius: 3,
                          background: isEventIssue ? 'var(--color-primary-muted)' : 'var(--color-surface-3)',
                          border: `1px solid ${isEventIssue ? 'rgba(94,106,210,0.3)' : 'var(--color-hairline)'}`,
                          color: isEventIssue ? 'var(--color-primary-hover)' : 'var(--color-ink-subtle)',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                          fontWeight: isEventIssue ? 500 : 400,
                        }}
                      >
                        {isEventIssue ? '✦ ' : ''}{issue.title}
                      </div>
                    );
                  })}
                  {dayIssues.length > 3 && (
                    <span style={{ fontSize: 8, color: 'var(--color-ink-tertiary)', paddingLeft: 4 }}>
                      +{dayIssues.length - 3} more
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Right side: Detail drawer of selected day */}
      <div style={{
        width: 300,
        background: 'var(--color-surface-1)',
        borderLeft: '1px solid var(--color-hairline)',
        display: 'flex',
        flexDirection: 'column',
        overflow: 'hidden',
        flexShrink: 0,
      }}>
        {selectedDate ? (
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '20px 20px 16px', gap: 14 }}>
            <div>
              <span className="type-eyebrow" style={{ color: 'var(--color-ink-tertiary)' }}>Selected Day</span>
              <h3 style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-ink)', marginTop: 4 }}>
                {format(selectedDate, 'EEEE, dd MMMM')}
              </h3>
            </div>

            <div className="divider" />

            {/* List of issues for selected day */}
            <div style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 6 }}>
              {selectedDateIssues.length === 0 ? (
                <div style={{
                  padding: '32px 0',
                  textAlign: 'center',
                  color: 'var(--color-ink-tertiary)',
                  fontSize: 12,
                }}>
                  No tasks scheduled for this day.
                </div>
              ) : (
                selectedDateIssues.map((issue) => {
                  const isEventIssue = issue.isEvent;
                  return (
                    <div
                      key={issue.id}
                      onClick={() => onEditIssue(issue)}
                      className="card"
                      style={{
                        padding: 10,
                        cursor: 'pointer',
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 6,
                        borderColor: isEventIssue ? 'rgba(94, 106, 210, 0.4)' : 'var(--color-hairline)',
                        background: isEventIssue ? 'var(--color-primary-muted)' : 'var(--color-surface-1)',
                      }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span className="type-mono" style={{ fontSize: 9, color: 'var(--color-ink-tertiary)' }}>
                          {issue.identifier}
                        </span>
                        {isEventIssue && (
                          <span style={{ fontSize: 9, color: 'var(--color-primary-hover)', fontWeight: 600 }}>✦ EVENT</span>
                        )}
                        <div style={{ display: 'flex', gap: 4 }}>
                          <PriorityIcon priority={issue.priority} size={11} />
                          <StatusIcon status={issue.status} size={11} />
                        </div>
                      </div>
                      <p style={{
                        fontSize: 12,
                        color: isEventIssue ? 'var(--color-ink)' : 'var(--color-ink-muted)',
                        fontWeight: isEventIssue ? 600 : 400,
                        lineHeight: 1.3,
                      }}>
                        {isEventIssue ? '✦ ' : ''}{issue.title}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        ) : (
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20, textAlign: 'center' }}>
            <span style={{ color: 'var(--color-ink-tertiary)', fontSize: 12 }}>
              Select a day on the calendar to view scheduled event workflows.
            </span>
          </div>
        )}
      </div>
    </div>
  );
}
