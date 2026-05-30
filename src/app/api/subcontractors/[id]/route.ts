import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function PUT(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);
    const existing = await prisma.subcontractor.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Subcontractor not found' }, { status: 404 });

    const body = await request.json();
    const { companyName, contactName, email, phone, trade, licenseNo, notes } = body;

    const sub = await prisma.subcontractor.update({
      where: { id },
      data: {
        companyName: companyName ?? existing.companyName,
        contactName: contactName ?? existing.contactName,
        email: email ?? existing.email,
        phone: phone ?? existing.phone,
        trade: trade ?? existing.trade,
        licenseNo: licenseNo ?? existing.licenseNo,
        notes: notes ?? existing.notes,
      },
    });

    return NextResponse.json(sub);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest, { params }: { params: { id: string } }) {
  try {
    const id = parseInt(params.id);
    const existing = await prisma.subcontractor.findUnique({ where: { id } });
    if (!existing) return NextResponse.json({ error: 'Subcontractor not found' }, { status: 404 });

    await prisma.subcontractor.delete({ where: { id } });
    return NextResponse.json({ message: 'Subcontractor deleted' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
