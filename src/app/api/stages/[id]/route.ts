import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);
    const existing = await prisma.stage.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Stage not found' }, { status: 404 });

    const body = await request.json();
    const { stageName, stageOrder, status, assignedTo, subcontractorId, deadline, notes } = body;

    const stage = await prisma.stage.update({
      where: { id },
      data: {
        stageName: stageName ?? existing.stageName,
        stageOrder: stageOrder ?? existing.stageOrder,
        status: status ?? existing.status,
        assignedTo: assignedTo !== undefined ? assignedTo : existing.assignedTo,
        subcontractorId: subcontractorId !== undefined ? subcontractorId : existing.subcontractorId,
        deadline: deadline ?? existing.deadline,
        notes: notes ?? existing.notes,
      },
      include: {
        staff: { select: { id: true, name: true } },
        subcontractor: { select: { id: true, companyName: true } },
      },
    });

    if (status && status !== existing.status) {
      await prisma.activityLog.create({
        data: {
          action: 'updated',
          entity: 'stage',
          entityId: id,
          details: `Stage "${existing.stageName}" status changed from ${existing.status} to ${status}`,
        },
      });
    }

    return NextResponse.json(stage);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);
    const existing = await prisma.stage.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Stage not found' }, { status: 404 });

    await prisma.stage.delete({ where: { id } });
    return NextResponse.json({ message: 'Stage deleted' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
