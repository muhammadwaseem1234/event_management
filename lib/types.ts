export type Priority = 'urgent' | 'high' | 'medium' | 'low' | 'none';
export type Status = 'backlog' | 'todo' | 'in_progress' | 'done' | 'cancelled' | 'routine' | 'planning' | 'speaker_confirmed' | 'material_ready';
export type UserRole = 'super_admin' | 'admin' | 'member';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatar?: string;    // initials or URL
  color: string;      // avatar bg color
  isActive: boolean;
  createdAt: string;
  lastActiveAt?: string;
}

export interface Project {
  id: string;
  name: string;
  identifier: string;
  color: string;
  emoji: string;
  description?: string;
  createdAt: string;
}

export interface Issue {
  id: string;
  projectId: string;
  identifier: string;
  title: string;
  description?: string;
  status: Status;
  priority: Priority;
  labels: string[];
  assignees: string[];  // user IDs
  assignedBy?: string;  // user ID of who assigned this task
  dueDate?: string;
  startDate?: string;
  parentId?: string;
  cycleId?: string;
  routine?: string; // ClickUp Task Routine (e.g. One time, Weekly, Half yearly)
  isEvent?: boolean; // If true, this issue acts as an Event parent
  createdAt: string;
  order: number;
}


export interface Cycle {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  startDate: string;
  endDate: string;
  isActive: boolean;
  createdAt: string;
}

export interface Activity {
  id: string;
  userId: string;
  userName: string;
  issueId?: string;
  issueIdentifier?: string;
  projectId: string;
  projectName: string;
  action: 'create' | 'update_status' | 'update_priority' | 'assign' | 'comment' | 'overdue' | 'delete';
  details: string;
  createdAt: string;
}

export interface Label {
  id: string;
  name: string;
  color: string;
}

// ClickUp inspired status mapping
export const STATUS_CONFIG: Record<Status, { label: string; color: string; bgColor: string }> = {
  backlog:           { label: 'BACKLOG',           color: '#64748b', bgColor: 'rgba(100,116,139,0.1)' },
  todo:              { label: 'TO DO',             color: '#475569', bgColor: 'rgba(71,85,105,0.1)'   },
  in_progress:       { label: 'IN PROGRESS',       color: '#f59e0b', bgColor: 'rgba(245,158,11,0.1)'  },
  done:              { label: 'DONE',              color: '#10b981', bgColor: 'rgba(16,185,129,0.1)'  },
  cancelled:         { label: 'CANCELLED',         color: '#ef4444', bgColor: 'rgba(239,68,68,0.1)'   },
  routine:           { label: 'ROUTINE',           color: '#10b981', bgColor: 'rgba(16,185,129,0.1)'  },
  planning:          { label: 'PLANNING',          color: '#0284c7', bgColor: 'rgba(2,132,199,0.1)'   },
  speaker_confirmed: { label: 'SPEAKER CONFIRMED', color: '#ea580c', bgColor: 'rgba(234,88,12,0.1)'   },
  material_ready:    { label: 'MATERIAL READY',    color: '#7b68ee', bgColor: 'rgba(123,104,238,0.1)' },
};

export const PRIORITY_CONFIG: Record<Priority, { label: string; color: string }> = {
  urgent: { label: 'Urgent',      color: '#e54d4d' },
  high:   { label: 'High',        color: '#e8813a' },
  medium: { label: 'Medium',      color: '#d97c14' },
  low:    { label: 'Low',         color: '#62666d' },
  none:   { label: 'No Priority', color: '#3e3e44' },
};

export const DEFAULT_LABELS: Label[] = [
  { id: 'label_1', name: 'Bug', color: '#ef4444' },
  { id: 'label_2', name: 'Feature', color: '#6366f1' },
  { id: 'label_3', name: 'Enhancement', color: '#8b5cf6' },
  { id: 'label_4', name: 'Documentation', color: '#06b6d4' },
  { id: 'label_5', name: 'UI/UX', color: '#ec4899' },
  { id: 'label_6', name: 'Performance', color: '#10b981' },
  { id: 'label_7', name: 'Security', color: '#f59e0b' },
  { id: 'label_8', name: 'Mobile', color: '#3b82f6' },
  { id: 'label_9', name: 'API', color: '#14b8a6' },
  { id: 'label_10', name: 'Backend', color: '#6b7280' },
];
