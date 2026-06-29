'use client';

import { Status } from '@/lib/types';

interface StatusIconProps {
  status: Status;
  size?: number;
}

export default function StatusIcon({ status, size = 14 }: StatusIconProps) {
  if (status === 'backlog') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
        <circle cx="8" cy="8" r="6" stroke="#62666d" strokeWidth="1.5" strokeDasharray="3 2"/>
      </svg>
    );
  }
  if (status === 'todo') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
        <circle cx="8" cy="8" r="6" stroke="#8a8f98" strokeWidth="1.5"/>
      </svg>
    );
  }
  if (status === 'in_progress') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
        <circle cx="8" cy="8" r="6" stroke="#d97c14" strokeWidth="1.5"/>
        <path d="M8 2a6 6 0 0 1 6 6" stroke="#d97c14" strokeWidth="2.5" strokeLinecap="round"/>
      </svg>
    );
  }
  if (status === 'done') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
        <circle cx="8" cy="8" r="6.5" fill="#27a644" opacity="0.15"/>
        <circle cx="8" cy="8" r="6" stroke="#27a644" strokeWidth="1.5"/>
        <path d="M5 8l2 2 4-4" stroke="#27a644" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    );
  }
  if (status === 'cancelled') {
    return (
      <svg width={size} height={size} viewBox="0 0 16 16" fill="none" style={{ flexShrink: 0 }}>
        <circle cx="8" cy="8" r="6" stroke="#e54d4d" strokeWidth="1.5"/>
        <path d="M5.5 5.5l5 5M10.5 5.5l-5 5" stroke="#e54d4d" strokeWidth="1.5" strokeLinecap="round"/>
      </svg>
    );
  }
  return null;
}
