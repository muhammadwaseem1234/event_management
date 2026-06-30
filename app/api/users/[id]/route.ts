import { NextRequest, NextResponse } from 'next/server';
import { getUser, updateUser, deleteUser } from '@/lib/db';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const user = getUser(id);
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  return NextResponse.json(user);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await req.json();
    const updated = updateUser(id, body);
    if (!updated) return NextResponse.json({ error: 'Not found' }, { status: 404 });
    return NextResponse.json(updated);
  } catch {
    return NextResponse.json({ error: 'Failed to update user' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  // Prevent deleting the last super_admin
  const { readUsers } = await import('@/lib/db');
  const users = readUsers();
  const target = users.find((u) => u.id === id);
  if (!target) return NextResponse.json({ error: 'Not found' }, { status: 404 });
  const superAdmins = users.filter((u) => u.role === 'super_admin');
  if (target.role === 'super_admin' && superAdmins.length <= 1) {
    return NextResponse.json({ error: 'Cannot delete the last Super Admin' }, { status: 403 });
  }
  deleteUser(id);
  return NextResponse.json({ ok: true });
}
