import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);
    const existing = await prisma.equipment.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Equipment not found' }, { status: 404 });

    const body = await request.json();
    const { name, type, serialNumber, status, projectId, lastMaintenance, nextMaintenance, notes } = body;

    const equipment = await prisma.equipment.update({
      where: { id },
      data: {
        name: name ?? existing.name,
        type: type ?? existing.type,
        serialNumber: serialNumber ?? existing.serialNumber,
        status: status ?? existing.status,
        projectId: projectId !== undefined ? (projectId ? parseInt(projectId) : null) : existing.projectId,
        lastMaintenance: lastMaintenance ?? existing.lastMaintenance,
        nextMaintenance: nextMaintenance ?? existing.nextMaintenance,
        notes: notes ?? existing.notes,
      },
    });

    return NextResponse.json(equipment);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);
    const existing = await prisma.equipment.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Equipment not found' }, { status: 404 });

    await prisma.equipment.delete({ where: { id } });
    return NextResponse.json({ message: 'Equipment deleted' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
