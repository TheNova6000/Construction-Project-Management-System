import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET() {
  try {
    const [
      totalProjects, activeProjects, completedProjects,
      totalStaff, totalStages, completedStages,
      totalExpenses, totalEquipment, totalSubcontractors,
      upcomingDeadlines, statusBreakdown, recentActivity,
    ] = await Promise.all([
      prisma.project.count(),
      prisma.project.count({ where: { status: 'in_progress' } }),
      prisma.project.count({ where: { status: 'completed' } }),
      prisma.staff.count(),
      prisma.stage.count(),
      prisma.stage.count({ where: { status: 'completed' } }),
      prisma.expense.count(),
      prisma.equipment.count(),
      prisma.subcontractor.count(),
      prisma.stage.findMany({
        where: { deadline: { not: null }, status: { not: 'completed' } },
        include: { project: { select: { name: true } } },
        orderBy: { deadline: 'asc' },
        take: 5,
      }),
      prisma.project.groupBy({
        by: ['status'],
        _count: { id: true },
      }),
      prisma.activityLog.findMany({
        orderBy: { createdAt: 'desc' },
        take: 8,
      }),
    ]);

    return NextResponse.json({
      totalProjects,
      activeProjects,
      completedProjects,
      totalStaff,
      totalStages,
      completedStages,
      totalExpenses,
      totalEquipment,
      totalSubcontractors,
      upcomingDeadlines,
      statusBreakdown: statusBreakdown.map((s) => ({ status: s.status, count: s._count.id })),
      recentActivity,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
