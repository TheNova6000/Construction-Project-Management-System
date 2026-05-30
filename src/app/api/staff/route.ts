import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const staff = await prisma.staff.findMany({
      include: {
        stages: {
          where: { status: { in: ['pending', 'in_progress'] } },
          select: { id: true },
        },
      },
      orderBy: { name: 'asc' },
    });

    const result = staff.map((s) => ({
      ...s,
      activeTasks: s.stages.length,
    }));

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, role, email, phone, specialization } = body;

    if (!name || !role) {
      return NextResponse.json({ error: 'Name and role are required' }, { status: 400 });
    }

    const person = await prisma.staff.create({
      data: { name, role, email, phone, specialization },
    });

    return NextResponse.json({ ...person, activeTasks: 0 }, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
