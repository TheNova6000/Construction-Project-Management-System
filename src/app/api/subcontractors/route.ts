import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const subcontractors = await prisma.subcontractor.findMany({
      include: {
        stages: {
          include: { project: { select: { name: true } } },
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
      orderBy: { companyName: 'asc' },
    });
    return NextResponse.json(subcontractors);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { companyName, contactName, email, phone, trade, licenseNo, notes } = body;

    if (!companyName) {
      return NextResponse.json({ error: 'Company name is required' }, { status: 400 });
    }

    const subcontractor = await prisma.subcontractor.create({
      data: { companyName, contactName, email, phone, trade, licenseNo, notes },
    });

    await prisma.activityLog.create({
      data: {
        action: 'created',
        entity: 'subcontractor',
        entityId: subcontractor.id,
        details: `Subcontractor "${companyName}" added`,
      },
    });

    return NextResponse.json(subcontractor, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
