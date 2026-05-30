import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const search = searchParams.get('search');

    const where: any = {};
    if (status) where.status = status;
    if (search) {
      where.OR = [
        { name: { contains: search } },
        { siteLocation: { contains: search } },
        { clientName: { contains: search } },
      ];
    }

    const projects = await prisma.project.findMany({
      where,
      include: {
        stages: { select: { id: true, status: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    const result = projects.map((p) => ({
      ...p,
      stages: {
        total: p.stages.length,
        completed: p.stages.filter((s) => s.status === 'completed').length,
      },
    }));

    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, description, siteLocation, clientName, budget, startDate, endDate, status } = body;

    if (!name || !siteLocation) {
      return NextResponse.json({ error: 'Name and site location are required' }, { status: 400 });
    }

    const project = await prisma.project.create({
      data: {
        name,
        description,
        siteLocation,
        clientName,
        budget: budget ? parseFloat(budget) : 0,
        startDate,
        endDate,
        status: status || 'planning',
      },
    });

    return NextResponse.json(project, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
