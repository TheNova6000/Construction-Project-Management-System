import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);
    const project = await prisma.project.findUnique({
      where: { id },
      include: {
        stages: {
          include: { staff: { select: { id: true, name: true } } },
          orderBy: { stageOrder: 'asc' },
        },
      },
    });

    if (!project) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    return NextResponse.json(project);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    const body = await request.json();
    const { name, description, siteLocation, clientName, budget, startDate, endDate, status } = body;

    const project = await prisma.project.update({
      where: { id },
      data: {
        name: name ?? existing.name,
        description: description ?? existing.description,
        siteLocation: siteLocation ?? existing.siteLocation,
        clientName: clientName ?? existing.clientName,
        budget: budget !== undefined ? parseFloat(budget) : existing.budget,
        startDate: startDate ?? existing.startDate,
        endDate: endDate ?? existing.endDate,
        status: status ?? existing.status,
      },
    });

    return NextResponse.json(project);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);
    const existing = await prisma.project.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: 'Project not found' }, { status: 404 });
    }

    await prisma.project.delete({ where: { id } });
    return NextResponse.json({ message: 'Project deleted' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
