import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');
    const status = searchParams.get('status');

    const where: any = {};
    if (projectId) where.projectId = parseInt(projectId);
    if (status) where.status = status;

    const equipment = await prisma.equipment.findMany({
      where,
      include: { project: { select: { id: true, name: true } } },
      orderBy: { name: 'asc' },
    });
    return NextResponse.json(equipment);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, type, serialNumber, status, projectId, lastMaintenance, nextMaintenance, notes } = body;

    if (!name) {
      return NextResponse.json({ error: 'Equipment name is required' }, { status: 400 });
    }

    const equipment = await prisma.equipment.create({
      data: {
        name,
        type: type || 'tool',
        serialNumber,
        status: status || 'available',
        projectId: projectId ? parseInt(projectId) : null,
        lastMaintenance,
        nextMaintenance,
        notes,
      },
    });

    await prisma.activityLog.create({
      data: {
        action: 'created',
        entity: 'equipment',
        entityId: equipment.id,
        details: `Equipment "${name}" added`,
      },
    });

    return NextResponse.json(equipment, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
