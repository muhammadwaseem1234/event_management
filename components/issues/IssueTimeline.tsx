'use client';

import { useState, useMemo } from 'react';
import { Issue, Project, STATUS_CONFIG } from '@/lib/types';
import { format, parseISO, eachDayOfInterval, startOfWeek, endOfWeek, addDays, differenceInDays, isSameDay, isWithinInterval } from 'date-fns';
import { Calendar, ChevronLeft, ChevronRight, Info } from 'lucide-react';
import StatusIcon from '@/components/ui/StatusIcon';

interface IssueTimelineProps {
  project: Project;
  issues: Issue[];
  onEditIssue: (issue: Issue) => void;
}

export default function IssueTimeline({ project, issues, onEditIssue }: IssueTimelineProps) {
  // Timeline view window (defaulting to 3 weeks around now, or 2026-06-29)
  const [viewDate, setViewDate] = useState<Date>(new Date('2026-06-29'));

  // Calculate day interval to render (e.g. 21 days: 3 weeks)
  const daysToRender = useMemo(() => {
    const start = addDays(viewDate, -7);
    const end = addDays(viewDate, 21);
    return eachDayOfInterval({ start, end });
  }, [viewDate]);

  function shiftWindow(amount: number) {
    setViewDate((prev) => addDays(prev, amount));
  }

  // Filter issues that have at least a dueDate or startDate to display in timeline
  const timelineIssues = useMemo(() => {
    return issues.filter((i) => i.dueDate || i.startDate).slice(0, 15);
  }, [issues]);

  return (
    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden', padding: '16px 20px', gap: 16 }}>
      {/* Controls */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0 }}>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: 'var(--color-ink)' }}>Project Timeline</h2>
          <p style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', marginTop: 2 }}>
            Gantt chart mapping start dates to due dates. Click on any bar to modify dates.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="btn btn-secondary btn-icon" onClick={() => shiftWindow(-7)}>
            <ChevronLeft size={14} />
          </button>
          <span style={{ fontSize: 12, fontWeight: 500, color: 'var(--color-ink-muted)', minWidth: 120, textAlign: 'center' }}>
            {format(daysToRender[0], 'dd MMM')} – {format(daysToRender[daysToRender.length - 1], 'dd MMM yyyy')}
          </span>
          <button className="btn btn-secondary btn-icon" onClick={() => shiftWindow(7)}>
            <ChevronRight size={14} />
          </button>
        </div>
      </div>

      {timelineIssues.length === 0 ? (
        <div className="empty-state" style={{ flex: 1, background: 'var(--color-surface-1)', border: '1px solid var(--color-hairline)', borderRadius: 'var(--radius-lg)' }}>
          <Calendar size={36} className="empty-state-icon" />
          <p style={{ fontSize: 14, color: 'var(--color-ink-subtle)', fontWeight: 500 }}>No timeline data</p>
          <p style={{ fontSize: 12, color: 'var(--color-ink-tertiary)', maxWidth: 280 }}>
            Set a start date or due date on issues to see them rendered in the project timeline.
          </p>
        </div>
      ) : (
        <div style={{
          flex: 1,
          border: '1px solid var(--color-hairline)',
          borderRadius: 'var(--radius-lg)',
          background: 'var(--color-surface-1)',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
        }}>
          {/* Header Row */}
          <div style={{
            display: 'flex',
            borderBottom: '1px solid var(--color-hairline)',
            background: 'var(--color-surface-2)',
            height: 38,
            alignItems: 'center',
            flexShrink: 0,
          }}>
            {/* Left label header */}
            <div style={{
              width: 280,
              paddingLeft: 16,
              fontSize: 11,
              fontWeight: 600,
              textTransform: 'uppercase',
              color: 'var(--color-ink-tertiary)',
              borderRight: '1px solid var(--color-hairline)',
              height: '100%',
              display: 'flex',
              alignItems: 'center',
            }}>
              Work Item
            </div>

            {/* Days columns */}
            <div style={{ display: 'flex', flex: 1, height: '100%' }}>
              {daysToRender.map((day, idx) => {
                const isToday = isSameDay(day, new Date('2026-06-29'));
                const isWknd = day.getDay() === 0 || day.getDay() === 6;
                return (
                  <div
                    key={idx}
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderRight: '1px solid var(--color-hairline)',
                      fontSize: 10,
                      fontWeight: isToday ? 700 : 400,
                      color: isToday ? 'var(--color-primary)' : isWknd ? 'var(--color-ink-tertiary)' : 'var(--color-ink-muted)',
                      background: isToday ? 'rgba(94, 106, 210, 0.05)' : 'transparent',
                    }}
                  >
                    <span>{format(day, 'E')[0]}</span>
                    <span>{format(day, 'd')}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rows Body */}
          <div style={{ flex: 1, overflowY: 'auto' }}>
            {timelineIssues.map((issue) => {
              const startRaw = issue.startDate || issue.createdAt.split('T')[0];
              const dueRaw = issue.dueDate || startRaw;
              const start = parseISO(startRaw);
              const due = parseISO(dueRaw);

              return (
                <div
                  key={issue.id}
                  style={{
                    display: 'flex',
                    borderBottom: '1px solid var(--color-hairline)',
                    height: 48,
                    alignItems: 'center',
                  }}
                >
                  {/* Left Label */}
                  <div
                    onClick={() => onEditIssue(issue)}
                    style={{
                      width: 280,
                      paddingLeft: 16,
                      paddingRight: 12,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      borderRight: '1px solid var(--color-hairline)',
                      height: '100%',
                      cursor: 'pointer',
                      overflow: 'hidden',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.background = 'var(--color-surface-2)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.background = 'transparent'; }}
                  >
                    <StatusIcon status={issue.status} size={13} />
                    <span className="type-mono" style={{ fontSize: 10, color: 'var(--color-ink-tertiary)', flexShrink: 0 }}>
                      {issue.identifier}
                    </span>
                    <span style={{
                      fontSize: 12,
                      color: 'var(--color-ink-muted)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}>
                      {issue.title}
                    </span>
                  </div>

                  {/* Gantt Bar Chart Grid */}
                  <div style={{ display: 'flex', flex: 1, height: '100%', position: 'relative', overflow: 'hidden' }}>
                    {/* Render grid lines */}
                    {daysToRender.map((_, idx) => (
                      <div
                        key={idx}
                        style={{
                          flex: 1,
                          height: '100%',
                          borderRight: '1px solid var(--color-hairline)',
                          pointerEvents: 'none',
                        }}
                      />
                    ))}

                    {/* Timeline bar overlay */}
                    {(() => {
                      const startIndex = daysToRender.findIndex((day) => isSameDay(day, start));
                      const endIndex = daysToRender.findIndex((day) => isSameDay(day, due));

                      // If dates fall fully outside view window
                      if (startIndex === -1 && endIndex === -1) {
                        const isAllAfter = start > daysToRender[daysToRender.length - 1];
                        const isAllBefore = due < daysToRender[0];
                        if (isAllAfter || isAllBefore) return null;
                      }

                      const totalDaysInView = daysToRender.length;
                      const dayWidthPercent = 100 / totalDaysInView;

                      let leftOffset = 0;
                      let barWidth = 0;

                      if (startIndex !== -1) {
                        leftOffset = startIndex * dayWidthPercent;
                        const daysSpan = endIndex !== -1 ? (endIndex - startIndex + 1) : (totalDaysInView - startIndex);
                        barWidth = daysSpan * dayWidthPercent;
                      } else {
                        // start date is before window
                        leftOffset = 0;
                        const daysSpan = endIndex !== -1 ? (endIndex + 1) : totalDaysInView;
                        barWidth = daysSpan * dayWidthPercent;
                      }

                      return (
                        <div
                          onClick={() => onEditIssue(issue)}
                          style={{
                            position: 'absolute',
                            left: `${leftOffset}%`,
                            width: `${barWidth}%`,
                            top: '50%',
                            transform: 'translateY(-50%)',
                            height: 24,
                            background: 'var(--color-primary-muted)',
                            border: '1px solid var(--color-primary-focus)',
                            borderRadius: 'var(--radius-md)',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            paddingLeft: 8,
                            paddingRight: 8,
                            color: 'var(--color-primary-hover)',
                            fontSize: 10,
                            fontWeight: 500,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            userSelect: 'none',
                            zIndex: 10,
                            transition: 'all 0.1s ease',
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.background = 'var(--color-primary)';
                            e.currentTarget.style.color = '#fff';
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.background = 'var(--color-primary-muted)';
                            e.currentTarget.style.color = 'var(--color-primary-hover)';
                          }}
                        >
                          {issue.identifier}
                        </div>
                      );
                    })()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
