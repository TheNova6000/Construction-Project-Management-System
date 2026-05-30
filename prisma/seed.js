const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
  const count = await prisma.project.count();
  if (count > 0) {
    console.log('Data already exists, skipping seed.');
    return;
  }

  const p1 = await prisma.project.create({
    data: {
      name: 'Riverside Commercial Tower',
      description: '12-story commercial building with underground parking',
      siteLocation: '42 Riverside Drive, NY',
      clientName: 'Urban Develop Corp',
      budget: 45000000,
      startDate: '2025-01-15',
      endDate: '2026-08-30',
      status: 'in_progress',
    },
  });

  const p2 = await prisma.project.create({
    data: {
      name: 'Greenfield Housing Estate',
      description: '200-unit residential community with park',
      siteLocation: 'Greenfield Valley, Austin TX',
      clientName: 'HomeFirst Realty',
      budget: 28000000,
      startDate: '2025-03-01',
      endDate: '2027-06-15',
      status: 'planning',
    },
  });

  const p3 = await prisma.project.create({
    data: {
      name: 'Harbor Bridge Rehabilitation',
      description: 'Structural reinforcement and repainting',
      siteLocation: 'Harbor Crossing, Seattle WA',
      clientName: 'City Transport Authority',
      budget: 12000000,
      startDate: '2024-09-01',
      endDate: '2025-12-20',
      status: 'completed',
    },
  });

  const p4 = await prisma.project.create({
    data: {
      name: 'Downtown Metro Station',
      description: 'New subway station entrance and concourse',
      siteLocation: '5th & Main, Los Angeles CA',
      clientName: 'LA Metro Transit',
      budget: 35000000,
      startDate: '2025-06-01',
      endDate: '2027-03-31',
      status: 'in_progress',
    },
  });

  const p5 = await prisma.project.create({
    data: {
      name: 'Lakeside Medical Center',
      description: 'Regional hospital with 300 beds',
      siteLocation: 'Shoreline Dr, Chicago IL',
      clientName: 'MedHealth Systems',
      budget: 85000000,
      startDate: '2025-04-15',
      endDate: '2028-01-31',
      status: 'on_hold',
    },
  });

  const staffData = [
    { name: 'John MacArthur', role: 'Project Manager', email: 'john.m@construct.com', phone: '555-0101', specialization: 'Commercial Buildings' },
    { name: 'Sarah Chen', role: 'Site Engineer', email: 'sarah.c@construct.com', phone: '555-0102', specialization: 'Structural Engineering' },
    { name: 'Mike Rodriguez', role: 'Safety Officer', email: 'mike.r@construct.com', phone: '555-0103', specialization: 'OSHA Compliance' },
    { name: 'Emily Watson', role: 'Architect', email: 'emily.w@construct.com', phone: '555-0104', specialization: 'Sustainable Design' },
    { name: 'David Kim', role: 'Electrical Engineer', email: 'david.k@construct.com', phone: '555-0105', specialization: 'Power Systems' },
    { name: 'Lisa Thompson', role: 'Civil Engineer', email: 'lisa.t@construct.com', phone: '555-0106', specialization: 'Infrastructure' },
  ];

  const staff = [];
  for (const s of staffData) {
    staff.push(await prisma.staff.create({ data: s }));
  }

  const stageDefs = [
    { projectId: p1.id, stageName: 'Site Preparation', stageOrder: 1, status: 'completed', assignedTo: staff[1].id, deadline: '2025-02-28', notes: 'Clearing and leveling complete' },
    { projectId: p1.id, stageName: 'Foundation Work', stageOrder: 2, status: 'in_progress', assignedTo: staff[1].id, deadline: '2025-05-30', notes: 'Pilings installed, pouring foundation' },
    { projectId: p1.id, stageName: 'Structural Framing', stageOrder: 3, status: 'pending', assignedTo: staff[1].id, deadline: '2025-08-15' },
    { projectId: p1.id, stageName: 'Electrical & Plumbing', stageOrder: 4, status: 'pending', assignedTo: staff[4].id, deadline: '2025-11-30' },
    { projectId: p1.id, stageName: 'Interior Finishing', stageOrder: 5, status: 'pending', assignedTo: staff[3].id, deadline: '2026-04-30' },
    { projectId: p2.id, stageName: 'Site Survey', stageOrder: 1, status: 'in_progress', assignedTo: staff[5].id, deadline: '2025-04-15', notes: 'Topography analysis underway' },
    { projectId: p2.id, stageName: 'Permitting', stageOrder: 2, status: 'pending', assignedTo: staff[0].id, deadline: '2025-07-01' },
    { projectId: p2.id, stageName: 'Utility Installation', stageOrder: 3, status: 'pending', assignedTo: staff[4].id, deadline: '2025-10-01' },
    { projectId: p3.id, stageName: 'Inspection', stageOrder: 1, status: 'completed', assignedTo: staff[5].id, deadline: '2024-10-15', notes: 'Full structural assessment done' },
    { projectId: p3.id, stageName: 'Repair Work', stageOrder: 2, status: 'completed', assignedTo: staff[1].id, deadline: '2025-06-30', notes: 'All reinforcements applied' },
    { projectId: p3.id, stageName: 'Painting & Finishing', stageOrder: 3, status: 'completed', assignedTo: staff[3].id, deadline: '2025-11-30', notes: 'Paint job complete' },
    { projectId: p4.id, stageName: 'Excavation', stageOrder: 1, status: 'in_progress', assignedTo: staff[1].id, deadline: '2025-08-31', notes: 'Underground utility relocation' },
    { projectId: p4.id, stageName: 'Concrete Structure', stageOrder: 2, status: 'pending', assignedTo: staff[5].id, deadline: '2025-12-31' },
    { projectId: p5.id, stageName: 'Environmental Review', stageOrder: 1, status: 'completed', assignedTo: staff[2].id, deadline: '2025-06-30', notes: 'Permit pending city review' },
    { projectId: p5.id, stageName: 'Foundation Design', stageOrder: 2, status: 'pending', assignedTo: staff[3].id, deadline: '2025-10-31' },
  ];

  for (const st of stageDefs) {
    await prisma.stage.create({ data: st });
  }

  console.log('Seed data inserted successfully');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
