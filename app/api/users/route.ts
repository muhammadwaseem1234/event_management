import { NextRequest, NextResponse } from 'next/server';
import { readUsers, createUser } from '@/lib/db';

export async function GET() {
  try {
    const users = readUsers();
    return NextResponse.json(users);
  } catch (err) {
    return NextResponse.json({ error: 'Failed to read users' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, email, role, color } = body;
    if (!name || !email || !role) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }
    const user = createUser({
      name,
      email,
      role,
      color: color || '#6475e8',
      isActive: true,
    });
    return NextResponse.json(user, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: 'Failed to create user' }, { status: 500 });
  }
}
