'use client';

import { Priority, PRIORITY_CONFIG } from '@/lib/types';

interface PriorityIconProps {
  priority: Priority;
  size?: number;
}

export default function PriorityIcon({ priority, size = 14 }: PriorityIconProps) {
  const color = PRIORITY_CONFIG[priority].color;

  if (priority === 'urgent') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ color, flexShrink: 0 }}>
        <rect x="1.5" y="1.5" width="13" height="13" rx="2.5" stroke="currentColor" strokeWidth="1.5" fill="none"/>
        <path d="M8 4.5v4M8 10.5v1" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    );
  }
  if (priority === 'high') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ color, flexShrink: 0 }}>
        <rect x="1" y="8" width="3" height="7" rx="1" fill="currentColor"/>
        <rect x="6" y="5" width="3" height="10" rx="1" fill="currentColor"/>
        <rect x="11" y="2" width="3" height="13" rx="1" fill="currentColor"/>
      </svg>
    );
  }
  if (priority === 'medium') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ color, flexShrink: 0 }}>
        <rect x="1" y="8" width="3" height="7" rx="1" fill="currentColor"/>
        <rect x="6" y="5" width="3" height="10" rx="1" fill="currentColor"/>
        <rect x="11" y="2" width="3" height="13" rx="1" fill="currentColor" opacity="0.3"/>
      </svg>
    );
  }
  if (priority === 'low') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ color, flexShrink: 0 }}>
        <rect x="1" y="8" width="3" height="7" rx="1" fill="currentColor"/>
        <rect x="6" y="5" width="3" height="10" rx="1" fill="currentColor" opacity="0.3"/>
        <rect x="11" y="2" width="3" height="13" rx="1" fill="currentColor" opacity="0.3"/>
      </svg>
    );
  }
  // none
  return (
    <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ color: '#3e3e44', flexShrink: 0 }}>
      <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2 2"/>
    </svg>
  );
}
