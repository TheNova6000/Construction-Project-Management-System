import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function GET(request: NextRequest, { params }: { params: { stageId: string } }) {
  try {
    const stageId = parseInt(params.stageId);
    const comments = await prisma.comment.findMany({
      where: { stageId },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(comments);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest, { params }: { params: { stageId: string } }) {
  try {
    const stageId = parseInt(params.stageId);
    const body = await request.json();
    const { text, author } = body;

    if (!text || !author) {
      return NextResponse.json({ error: 'Text and author are required' }, { status: 400 });
    }

    const stage = await prisma.stage.findUnique({ where: { id: stageId } });
    if (!stage) return NextResponse.json({ error: 'Stage not found' }, { status: 404 });

    const comment = await prisma.comment.create({
      data: { stageId, text, author },
    });

    await prisma.activityLog.create({
      data: {
        action: 'created',
        entity: 'comment',
        entityId: comment.id,
        details: `Comment added to stage #${stageId}`,
      },
    });

    return NextResponse.json(comment, { status: 201 });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
