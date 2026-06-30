import fs from 'fs';
import path from 'path';
import { Project, Issue, Cycle, Activity, User } from './types';

const DATA_DIR = path.join(process.cwd(), 'data');
const PROJECTS_FILE = path.join(DATA_DIR, 'projects.json');
const ISSUES_FILE = path.join(DATA_DIR, 'issues.json');
const USERS_FILE = path.join(DATA_DIR, 'users.json');

// Default users (seeded on first run)
const DEFAULT_USERS: User[] = [
  {
    id: 'user_1',
    name: 'Aryaan Abdullah',
    email: 'aryaan@ecwc.org',
    role: 'super_admin',
    color: '#6475e8',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user_2',
    name: 'Sarah Chen',
    email: 'sarah@ecwc.org',
    role: 'admin',
    color: '#27a644',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user_3',
    name: 'Marcus Li',
    email: 'marcus@ecwc.org',
    role: 'member',
    color: '#e8813a',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'user_4',
    name: 'Sana Khan',
    email: 'sana@ecwc.org',
    role: 'member',
    color: '#9b6ac9',
    isActive: true,
    createdAt: new Date().toISOString(),
  },
];


function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

// Projects
export function readProjects(): Project[] {
  ensureDataDir();
  if (!fs.existsSync(PROJECTS_FILE)) return [];
  const raw = fs.readFileSync(PROJECTS_FILE, 'utf-8');
  return JSON.parse(raw) as Project[];
}

export function writeProjects(projects: Project[]): void {
  ensureDataDir();
  fs.writeFileSync(PROJECTS_FILE, JSON.stringify(projects, null, 2), 'utf-8');
}

export function getProject(id: string): Project | undefined {
  return readProjects().find((p) => p.id === id);
}

export function createProject(project: Omit<Project, 'id' | 'createdAt'>): Project {
  const projects = readProjects();
  const newProject: Project = {
    ...project,
    id: `proj_${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  projects.push(newProject);
  writeProjects(projects);
  return newProject;
}

export function updateProject(id: string, updates: Partial<Project>): Project | null {
  const projects = readProjects();
  const index = projects.findIndex((p) => p.id === id);
  if (index === -1) return null;
  projects[index] = { ...projects[index], ...updates };
  writeProjects(projects);
  return projects[index];
}

export function deleteProject(id: string): boolean {
  const projects = readProjects();
  const filtered = projects.filter((p) => p.id !== id);
  if (filtered.length === projects.length) return false;
  writeProjects(filtered);
  // Also delete all issues for this project
  const issues = readIssues();
  writeIssues(issues.filter((i) => i.projectId !== id));
  return true;
}

// Issues
export function readIssues(): Issue[] {
  ensureDataDir();
  if (!fs.existsSync(ISSUES_FILE)) return [];
  const raw = fs.readFileSync(ISSUES_FILE, 'utf-8');
  return JSON.parse(raw) as Issue[];
}

export function writeIssues(issues: Issue[]): void {
  ensureDataDir();
  fs.writeFileSync(ISSUES_FILE, JSON.stringify(issues, null, 2), 'utf-8');
}

export function getIssuesByProject(projectId: string): Issue[] {
  return readIssues().filter((i) => i.projectId === projectId);
}

export function getIssue(id: string): Issue | undefined {
  return readIssues().find((i) => i.id === id);
}

export function createIssue(issue: Omit<Issue, 'id' | 'createdAt' | 'identifier'>): Issue {
  const issues = readIssues();
  const project = getProject(issue.projectId);
  const projectIssues = issues.filter((i) => i.projectId === issue.projectId);
  const count = projectIssues.length + 1;
  const identifier = `${project?.identifier ?? 'ISSUE'}-${count}`;

  const newIssue: Issue = {
    ...issue,
    id: `issue_${Date.now()}`,
    identifier,
    createdAt: new Date().toISOString(),
  };
  issues.push(newIssue);
  writeIssues(issues);

  logActivity({
    userId: 'user_1',
    userName: 'Aryaan Khan',
    projectId: issue.projectId,
    projectName: project?.name ?? 'Unknown Project',
    issueId: newIssue.id,
    issueIdentifier: newIssue.identifier,
    action: 'create',
    details: `created issue: ${newIssue.title}`,
  });

  return newIssue;
}

export function updateIssue(id: string, updates: Partial<Issue>): Issue | null {
  const issues = readIssues();
  const index = issues.findIndex((i) => i.id === id);
  if (index === -1) return null;
  const oldIssue = issues[index];
  const project = getProject(oldIssue.projectId);
  const updatedIssue = { ...oldIssue, ...updates };
  issues[index] = updatedIssue;
  writeIssues(issues);

  // Compare to find what changed
  let action: 'create' | 'update_status' | 'update_priority' | 'assign' | 'comment' | 'overdue' | 'delete' = 'update_status';
  let details = 'updated issue';
  if (updates.status && updates.status !== oldIssue.status) {
    action = 'update_status';
    details = `updated status to ${updates.status}`;
  } else if (updates.priority && updates.priority !== oldIssue.priority) {
    action = 'update_priority';
    details = `updated priority to ${updates.priority}`;
  } else if (updates.assignees && JSON.stringify(updates.assignees) !== JSON.stringify(oldIssue.assignees)) {
    action = 'assign';
    details = `assigned to ${updates.assignees.join(', ') || 'no one'}`;
  } else {
    details = `updated fields: ${Object.keys(updates).join(', ')}`;
  }

  logActivity({
    userId: 'user_1',
    userName: 'Aryaan Khan',
    projectId: oldIssue.projectId,
    projectName: project?.name ?? 'Unknown Project',
    issueId: oldIssue.id,
    issueIdentifier: oldIssue.identifier,
    action,
    details,
  });

  return updatedIssue;
}

export function deleteIssue(id: string): boolean {
  const issues = readIssues();
  const oldIssue = issues.find((i) => i.id === id);
  if (!oldIssue) return false;
  const filtered = issues.filter((i) => i.id !== id);
  writeIssues(filtered);
  const project = getProject(oldIssue.projectId);

  logActivity({
    userId: 'user_1',
    userName: 'Aryaan Khan',
    projectId: oldIssue.projectId,
    projectName: project?.name ?? 'Unknown Project',
    issueId: oldIssue.id,
    issueIdentifier: oldIssue.identifier,
    action: 'delete',
    details: `deleted issue: ${oldIssue.title}`,
  });

  return true;
}

// Cycles
const CYCLES_FILE = path.join(DATA_DIR, 'cycles.json');

export function readCycles(): Cycle[] {
  ensureDataDir();
  if (!fs.existsSync(CYCLES_FILE)) return [];
  const raw = fs.readFileSync(CYCLES_FILE, 'utf-8');
  return JSON.parse(raw) as Cycle[];
}

export function writeCycles(cycles: Cycle[]): void {
  ensureDataDir();
  fs.writeFileSync(CYCLES_FILE, JSON.stringify(cycles, null, 2), 'utf-8');
}

export function getCyclesByProject(projectId: string): Cycle[] {
  return readCycles().filter((c) => c.projectId === projectId);
}

export function getCycle(id: string): Cycle | undefined {
  return readCycles().find((c) => c.id === id);
}

export function createCycle(cycle: Omit<Cycle, 'id' | 'createdAt'>): Cycle {
  const cycles = readCycles();
  const newCycle: Cycle = {
    ...cycle,
    id: `cycle_${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  cycles.push(newCycle);
  writeCycles(cycles);
  return newCycle;
}

export function updateCycle(id: string, updates: Partial<Cycle>): Cycle | null {
  const cycles = readCycles();
  const index = cycles.findIndex((c) => c.id === id);
  if (index === -1) return null;
  cycles[index] = { ...cycles[index], ...updates };
  writeCycles(cycles);
  return cycles[index];
}

export function deleteCycle(id: string): boolean {
  const cycles = readCycles();
  const filtered = cycles.filter((c) => c.id !== id);
  if (filtered.length === cycles.length) return false;
  writeCycles(filtered);
  // Unassign issues assigned to this cycle
  const issues = readIssues();
  writeIssues(issues.map((i) => i.cycleId === id ? { ...i, cycleId: undefined } : i));
  return true;
}

// Activities / Notification Feed
const ACTIVITIES_FILE = path.join(DATA_DIR, 'activities.json');

export function readActivities(): Activity[] {
  ensureDataDir();
  if (!fs.existsSync(ACTIVITIES_FILE)) return [];
  const raw = fs.readFileSync(ACTIVITIES_FILE, 'utf-8');
  return JSON.parse(raw) as Activity[];
}

export function writeActivities(activities: Activity[]): void {
  ensureDataDir();
  fs.writeFileSync(ACTIVITIES_FILE, JSON.stringify(activities, null, 2), 'utf-8');
}

export function logActivity(activity: Omit<Activity, 'id' | 'createdAt'>): Activity {
  const activities = readActivities();
  const newActivity: Activity = {
    ...activity,
    id: `act_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
    createdAt: new Date().toISOString(),
  };
  activities.unshift(newActivity); // newest first
  writeActivities(activities.slice(0, 100)); // keep last 100
  return newActivity;
}

// ── Users ──────────────────────────────────────────────────────────
export function readUsers(): User[] {
  ensureDataDir();
  if (!fs.existsSync(USERS_FILE)) {
    // Seed default users on first run
    fs.writeFileSync(USERS_FILE, JSON.stringify(DEFAULT_USERS, null, 2), 'utf-8');
    return DEFAULT_USERS;
  }
  const raw = fs.readFileSync(USERS_FILE, 'utf-8');
  return JSON.parse(raw) as User[];
}

export function writeUsers(users: User[]): void {
  ensureDataDir();
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), 'utf-8');
}

export function getUser(id: string): User | undefined {
  return readUsers().find((u) => u.id === id);
}

export function createUser(user: Omit<User, 'id' | 'createdAt'>): User {
  const users = readUsers();
  const newUser: User = {
    ...user,
    id: `user_${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  writeUsers(users);
  return newUser;
}

export function updateUser(id: string, updates: Partial<User>): User | null {
  const users = readUsers();
  const index = users.findIndex((u) => u.id === id);
  if (index === -1) return null;
  users[index] = { ...users[index], ...updates };
  writeUsers(users);
  return users[index];
}

export function deleteUser(id: string): boolean {
  const users = readUsers();
  const filtered = users.filter((u) => u.id !== id);
  if (filtered.length === users.length) return false;
  writeUsers(filtered);
  return true;
}
