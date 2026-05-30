import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get('projectId');

    const where: any = {};
    if (projectId) where.projectId = parseInt(projectId);

    const expenses = await prisma.expense.findMany({
      where,
      include: { project: { select: { name: true } } },
      orderBy: { date: 'desc' },
    });
    return NextResponse.json(expenses);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { projectId, description, amount, category, date, vendor, notes } = body;

    if (!projectId || !description || amount === undefined) {
      return NextResponse.json({ error: 'Project ID, description, and amount are required' }, { status: 400 });
    }

    const expense = await prisma.expense.create({
      data: {
        projectId: parseInt(projectId),
        description,
        amount: parseFloat(amount),
        category: category || 'other',
        date,
        vendor,
        notes,
      },
    });

    await prisma.activityLog.create({
      data: {
        action: 'created',
        entity: 'expense',
        entityId: expense.id,
        details: `Expense $${amount} added to project #${projectId}`,
      },
    });

    return NextResponse.json(expense, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
