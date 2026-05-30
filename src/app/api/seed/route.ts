import { NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

export async function POST() {
  try {
    const count = await prisma.project.count();
    if (count > 0) {
      return NextResponse.json({ message: 'Data already exists. Delete the DB file to reseed.' });
    }

    const p1 = await prisma.project.create({ data: { name: 'Riverside Commercial Tower', description: '12-story commercial building with underground parking', siteLocation: '42 Riverside Drive, NY', clientName: 'Urban Develop Corp', budget: 45000000, startDate: '2025-01-15', endDate: '2026-08-30', status: 'in_progress' } });
    const p2 = await prisma.project.create({ data: { name: 'Greenfield Housing Estate', description: '200-unit residential community with park', siteLocation: 'Greenfield Valley, Austin TX', clientName: 'HomeFirst Realty', budget: 28000000, startDate: '2025-03-01', endDate: '2027-06-15', status: 'planning' } });
    const p3 = await prisma.project.create({ data: { name: 'Harbor Bridge Rehabilitation', description: 'Structural reinforcement and repainting', siteLocation: 'Harbor Crossing, Seattle WA', clientName: 'City Transport Authority', budget: 12000000, startDate: '2024-09-01', endDate: '2025-12-20', status: 'completed' } });
    const p4 = await prisma.project.create({ data: { name: 'Downtown Metro Station', description: 'New subway station entrance and concourse', siteLocation: '5th and Main, Los Angeles CA', clientName: 'LA Metro Transit', budget: 35000000, startDate: '2025-06-01', endDate: '2027-03-31', status: 'in_progress' } });
    const p5 = await prisma.project.create({ data: { name: 'Lakeside Medical Center', description: 'Regional hospital with 300 beds', siteLocation: 'Shoreline Dr, Chicago IL', clientName: 'MedHealth Systems', budget: 85000000, startDate: '2025-04-15', endDate: '2028-01-31', status: 'on_hold' } });

    const staffData = [
      { name: 'John MacArthur', role: 'Project Manager', email: 'john.m@construct.com', phone: '555-0101', specialization: 'Commercial Buildings' },
      { name: 'Sarah Chen', role: 'Site Engineer', email: 'sarah.c@construct.com', phone: '555-0102', specialization: 'Structural Engineering' },
      { name: 'Mike Rodriguez', role: 'Safety Officer', email: 'mike.r@construct.com', phone: '555-0103', specialization: 'OSHA Compliance' },
      { name: 'Emily Watson', role: 'Architect', email: 'emily.w@construct.com', phone: '555-0104', specialization: 'Sustainable Design' },
      { name: 'David Kim', role: 'Electrical Engineer', email: 'david.k@construct.com', phone: '555-0105', specialization: 'Power Systems' },
      { name: 'Lisa Thompson', role: 'Civil Engineer', email: 'lisa.t@construct.com', phone: '555-0106', specialization: 'Infrastructure' },
    ];
    const staff: any[] = [];
    for (const s of staffData) staff.push(await prisma.staff.create({ data: s }));

    const stageDefs = [
      { projectId: p1.id, stageName: 'Site Preparation', stageOrder: 1, status: 'completed', assignedTo: staff[1].id, deadline: '2025-02-28' },
      { projectId: p1.id, stageName: 'Foundation Work', stageOrder: 2, status: 'in_progress', assignedTo: staff[1].id, deadline: '2025-05-30' },
      { projectId: p1.id, stageName: 'Structural Framing', stageOrder: 3, status: 'pending', assignedTo: staff[1].id, deadline: '2025-08-15' },
      { projectId: p1.id, stageName: 'Electrical and Plumbing', stageOrder: 4, status: 'pending', assignedTo: staff[4].id, deadline: '2025-11-30' },
      { projectId: p1.id, stageName: 'Interior Finishing', stageOrder: 5, status: 'pending', assignedTo: staff[3].id, deadline: '2026-04-30' },
      { projectId: p2.id, stageName: 'Site Survey', stageOrder: 1, status: 'in_progress', assignedTo: staff[5].id, deadline: '2025-04-15' },
      { projectId: p2.id, stageName: 'Permitting', stageOrder: 2, status: 'pending', assignedTo: staff[0].id, deadline: '2025-07-01' },
      { projectId: p2.id, stageName: 'Utility Installation', stageOrder: 3, status: 'pending', assignedTo: staff[4].id, deadline: '2025-10-01' },
      { projectId: p3.id, stageName: 'Inspection', stageOrder: 1, status: 'completed', assignedTo: staff[5].id, deadline: '2024-10-15' },
      { projectId: p3.id, stageName: 'Repair Work', stageOrder: 2, status: 'completed', assignedTo: staff[1].id, deadline: '2025-06-30' },
      { projectId: p3.id, stageName: 'Painting and Finishing', stageOrder: 3, status: 'completed', assignedTo: staff[3].id, deadline: '2025-11-30' },
      { projectId: p4.id, stageName: 'Excavation', stageOrder: 1, status: 'in_progress', assignedTo: staff[1].id, deadline: '2025-08-31' },
      { projectId: p4.id, stageName: 'Concrete Structure', stageOrder: 2, status: 'pending', assignedTo: staff[5].id, deadline: '2025-12-31' },
      { projectId: p5.id, stageName: 'Environmental Review', stageOrder: 1, status: 'completed', assignedTo: staff[2].id, deadline: '2025-06-30' },
      { projectId: p5.id, stageName: 'Foundation Design', stageOrder: 2, status: 'pending', assignedTo: staff[3].id, deadline: '2025-10-31' },
    ];
    for (const st of stageDefs) await prisma.stage.create({ data: st });

    await prisma.equipment.createMany({ data: [
      { name: 'Caterpillar D6 Dozer', type: 'heavy', serialNumber: 'CAT-D6-4421', status: 'in_use', projectId: p1.id, lastMaintenance: '2025-03-15', nextMaintenance: '2025-09-15' },
      { name: 'Komatsu PC200 Excavator', type: 'heavy', serialNumber: 'KOM-PC200-887', status: 'in_use', projectId: p4.id, lastMaintenance: '2025-04-01', nextMaintenance: '2025-10-01' },
      { name: 'John Deere 310L Backhoe', type: 'heavy', serialNumber: 'JD-310L-334', status: 'available', lastMaintenance: '2025-02-20', nextMaintenance: '2025-08-20' },
      { name: 'Ford F-550 Flatbed', type: 'vehicle', serialNumber: 'F550-7782', status: 'in_use', projectId: p2.id, lastMaintenance: '2025-05-10', nextMaintenance: '2025-11-10' },
      { name: 'Bosch Concrete Vibrator', type: 'tool', serialNumber: 'BOS-CV-112', status: 'available' },
      { name: 'Miller Welding Rig', type: 'light', serialNumber: 'MIL-220V-99', status: 'maintenance' },
    ] });

    await prisma.subcontractor.createMany({ data: [
      { companyName: 'Precision Electrical Inc.', contactName: 'Tom Harrison', email: 'tom@precisionelec.com', phone: '555-0201', trade: 'electrical', licenseNo: 'EL-88421' },
      { companyName: 'AquaFlow Plumbing', contactName: 'Maria Santos', email: 'maria@aquaflow.com', phone: '555-0202', trade: 'plumbing', licenseNo: 'PL-55213' },
      { companyName: 'Summit Roofing Co.', contactName: 'Robert Chen', email: 'robert@summitroof.com', phone: '555-0203', trade: 'roofing', licenseNo: 'RF-33109' },
      { companyName: 'SteelCore Fabricators', contactName: 'James Wilson', email: 'james@steelcore.com', phone: '555-0204', trade: 'steel', licenseNo: 'ST-77045' },
    ] });

    await prisma.expense.createMany({ data: [
      { projectId: p1.id, description: 'Steel beams - floor 1-4', amount: 450000, category: 'materials', date: '2025-02-15', vendor: 'SteelCo' },
      { projectId: p1.id, description: 'Foundation excavation crew', amount: 185000, category: 'labor', date: '2025-03-01', vendor: 'BuildRight Labor' },
      { projectId: p1.id, description: 'Concrete pour - foundation', amount: 320000, category: 'materials', date: '2025-03-20', vendor: 'ReadyMix Inc.' },
      { projectId: p1.id, description: 'Tower crane rental', amount: 95000, category: 'equipment', date: '2025-04-01', vendor: 'CraneWorks' },
      { projectId: p4.id, description: 'Soil testing and analysis', amount: 28000, category: 'other', date: '2025-06-15', vendor: 'GeoTest Labs' },
      { projectId: p4.id, description: 'Excavation permit', amount: 12500, category: 'permits', date: '2025-07-01', vendor: 'City of LA' },
      { projectId: p3.id, description: 'Steel reinforcement bars', amount: 89000, category: 'materials', date: '2024-10-01', vendor: 'SteelCo' },
    ] });

    return NextResponse.json({ message: 'All sample data seeded successfully' });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
