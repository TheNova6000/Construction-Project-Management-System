import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const projectId = parseInt(params.id);
    const stages = await prisma.stage.findMany({
      where: { projectId },
      include: {
        staff: { select: { id: true, name: true } },
        subcontractor: { select: { id: true, companyName: true } },
        comments: { orderBy: { createdAt: 'desc' }, take: 3 },
      },
      orderBy: { stageOrder: 'asc' },
    });
    return NextResponse.json(stages);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const projectId = parseInt(params.id);
    const body = await request.json();
    const { stageName, stageOrder, status, assignedTo, subcontractorId, deadline, notes } = body;

    if (!stageName) {
      return NextResponse.json({ error: 'Stage name is required' }, { status: 400 });
    }

    const stage = await prisma.stage.create({
      data: {
        projectId,
        stageName,
        stageOrder: stageOrder ?? 0,
        status: status || 'pending',
        assignedTo: assignedTo || null,
        subcontractorId: subcontractorId || null,
        deadline,
        notes,
      },
      include: {
        staff: { select: { id: true, name: true } },
        subcontractor: { select: { id: true, companyName: true } },
      },
    });

    await prisma.activityLog.create({
      data: {
        action: 'created',
        entity: 'stage',
        entityId: stage.id,
        details: `Stage "${stageName}" added to project #${projectId}`,
      },
    });

    return NextResponse.json(stage, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
