const express = require('express');
const cors = require('cors');
const path = require('path');
const { getDb, get, all, run } = require('./database');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

let ready = false;
app.use(async (req, res, next) => {
  if (ready || req.path.startsWith('/api/seed') || req.path === '/api/dashboard') return next();
  try {
    await getDb();
    ready = true;
    next();
  } catch (err) {
    res.status(500).json({ error: 'Database init failed' });
  }
});

app.get('/api/projects', (req, res) => {
  try {
    const { status, search } = req.query;
    let sql = 'SELECT * FROM projects';
    const params = [];
    const conditions = [];

    if (status) {
      conditions.push('status = ?');
      params.push(status);
    }
    if (search) {
      conditions.push('(name LIKE ? OR site_location LIKE ? OR client_name LIKE ?)');
      params.push(`%${search}%`, `%${search}%`, `%${search}%`);
    }
    if (conditions.length) sql += ' WHERE ' + conditions.join(' AND ');
    sql += ' ORDER BY created_at DESC';

    const projects = all(sql, params);

    const stageCounts = all(
      `SELECT project_id,
              COUNT(*) AS total,
              SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed
       FROM stages GROUP BY project_id`
    );

    const countMap = {};
    for (const s of stageCounts) {
      countMap[s.project_id] = { total: s.total, completed: s.completed };
    }

    const result = projects.map(p => ({
      ...p,
      stages: countMap[p.id] || { total: 0, completed: 0 }
    }));

    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/projects/:id', (req, res) => {
  try {
    const project = get('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (!project) return res.status(404).json({ error: 'Project not found' });
    const stages = all('SELECT * FROM stages WHERE project_id = ? ORDER BY stage_order', [req.params.id]);
    project.stages = stages;
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/projects', (req, res) => {
  try {
    const { name, description, site_location, client_name, budget, start_date, end_date, status } = req.body;
    if (!name || !site_location) {
      return res.status(400).json({ error: 'Name and site location are required' });
    }
    const result = run(
      `INSERT INTO projects (name, description, site_location, client_name, budget, start_date, end_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, description, site_location, client_name, budget, start_date, end_date, status || 'planning']
    );

    const project = get('SELECT * FROM projects WHERE id = ?', [result.lastInsertRowid]);
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/projects/:id', (req, res) => {
  try {
    const { name, description, site_location, client_name, budget, start_date, end_date, status } = req.body;
    const existing = get('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Project not found' });

    run(
      `UPDATE projects SET name=?, description=?, site_location=?, client_name=?, budget=?,
       start_date=?, end_date=?, status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
      [
        name ?? existing.name,
        description ?? existing.description,
        site_location ?? existing.site_location,
        client_name ?? existing.client_name,
        budget ?? existing.budget,
        start_date ?? existing.start_date,
        end_date ?? existing.end_date,
        status ?? existing.status,
        req.params.id
      ]
    );

    const project = get('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    res.json(project);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/projects/:id', (req, res) => {
  try {
    const existing = get('SELECT * FROM projects WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Project not found' });
    run('DELETE FROM projects WHERE id = ?', [req.params.id]);
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/projects/:id/stages', (req, res) => {
  try {
    const stages = all(
      'SELECT s.*, st.name AS assigned_name FROM stages s LEFT JOIN staff st ON s.assigned_to = st.id WHERE s.project_id = ? ORDER BY s.stage_order',
      [req.params.id]
    );
    res.json(stages);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/stages', (req, res) => {
  try {
    const { project_id, stage_name, stage_order, status, assigned_to, deadline, notes } = req.body;
    if (!project_id || !stage_name) {
      return res.status(400).json({ error: 'Project ID and stage name are required' });
    }
    const result = run(
      `INSERT INTO stages (project_id, stage_name, stage_order, status, assigned_to, deadline, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [project_id, stage_name, stage_order || 0, status || 'pending', assigned_to || null, deadline, notes]
    );

    const stage = get(
      'SELECT s.*, st.name AS assigned_name FROM stages s LEFT JOIN staff st ON s.assigned_to = st.id WHERE s.id = ?',
      [result.lastInsertRowid]
    );
    res.status(201).json(stage);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/stages/:id', (req, res) => {
  try {
    const { stage_name, stage_order, status, assigned_to, deadline, notes } = req.body;
    const existing = get('SELECT * FROM stages WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Stage not found' });

    run(
      `UPDATE stages SET stage_name=?, stage_order=?, status=?, assigned_to=?, deadline=?, notes=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
      [
        stage_name ?? existing.stage_name,
        stage_order ?? existing.stage_order,
        status ?? existing.status,
        assigned_to !== undefined ? assigned_to : existing.assigned_to,
        deadline ?? existing.deadline,
        notes ?? existing.notes,
        req.params.id
      ]
    );

    const stage = get(
      'SELECT s.*, st.name AS assigned_name FROM stages s LEFT JOIN staff st ON s.assigned_to = st.id WHERE s.id = ?',
      [req.params.id]
    );
    res.json(stage);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/stages/:id', (req, res) => {
  try {
    const existing = get('SELECT * FROM stages WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Stage not found' });
    run('DELETE FROM stages WHERE id = ?', [req.params.id]);
    res.json({ message: 'Stage deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/staff', (req, res) => {
  try {
    const staff = all('SELECT * FROM staff ORDER BY name');

    for (const person of staff) {
      const activeStages = get(
        `SELECT COUNT(*) AS count FROM stages WHERE assigned_to = ? AND status IN ('pending','in_progress')`,
        [person.id]
      );
      person.active_tasks = activeStages.count;
    }

    res.json(staff);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/staff', (req, res) => {
  try {
    const { name, role, email, phone, specialization } = req.body;
    if (!name || !role) {
      return res.status(400).json({ error: 'Name and role are required' });
    }
    const result = run(
      `INSERT INTO staff (name, role, email, phone, specialization) VALUES (?, ?, ?, ?, ?)`,
      [name, role, email, phone, specialization]
    );

    const person = get('SELECT * FROM staff WHERE id = ?', [result.lastInsertRowid]);
    person.active_tasks = 0;
    res.status(201).json(person);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/staff/:id', (req, res) => {
  try {
    const { name, role, email, phone, specialization } = req.body;
    const existing = get('SELECT * FROM staff WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Staff not found' });

    run(
      `UPDATE staff SET name=?, role=?, email=?, phone=?, specialization=? WHERE id=?`,
      [
        name ?? existing.name,
        role ?? existing.role,
        email ?? existing.email,
        phone ?? existing.phone,
        specialization ?? existing.specialization,
        req.params.id
      ]
    );

    const person = get('SELECT * FROM staff WHERE id = ?', [req.params.id]);
    res.json(person);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/staff/:id', (req, res) => {
  try {
    const existing = get('SELECT * FROM staff WHERE id = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ error: 'Staff not found' });
    run('DELETE FROM staff WHERE id = ?', [req.params.id]);
    res.json({ message: 'Staff deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/dashboard', (req, res) => {
  try {
    const totalProjects = get('SELECT COUNT(*) AS count FROM projects').count;
    const activeProjects = get("SELECT COUNT(*) AS count FROM projects WHERE status = 'in_progress'").count;
    const completedProjects = get("SELECT COUNT(*) AS count FROM projects WHERE status = 'completed'").count;
    const totalStaff = get('SELECT COUNT(*) AS count FROM staff').count;
    const totalStages = get('SELECT COUNT(*) AS count FROM stages').count;
    const completedStages = get("SELECT COUNT(*) AS count FROM stages WHERE status = 'completed'").count;
    const upcomingDeadlines = all(
      "SELECT s.id, s.stage_name, s.deadline, p.name AS project_name FROM stages s JOIN projects p ON s.project_id = p.id WHERE s.deadline IS NOT NULL AND s.status != 'completed' ORDER BY s.deadline ASC LIMIT 5"
    );
    const statusBreakdown = all("SELECT status, COUNT(*) AS count FROM projects GROUP BY status");

    res.json({
      totalProjects, activeProjects, completedProjects, totalStaff,
      totalStages, completedStages, upcomingDeadlines, statusBreakdown
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/seed', (req, res) => {
  try {
    const count = get('SELECT COUNT(*) AS c FROM projects').c;
    if (count > 0) return res.json({ message: 'Data already exists' });

    const p1 = run(
      `INSERT INTO projects (name, description, site_location, client_name, budget, start_date, end_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Riverside Commercial Tower', '12-story commercial building with underground parking',
       '42 Riverside Drive, NY', 'Urban Develop Corp', 45000000, '2025-01-15', '2026-08-30', 'in_progress']
    );
    const p2 = run(
      `INSERT INTO projects (name, description, site_location, client_name, budget, start_date, end_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Greenfield Housing Estate', '200-unit residential community with park',
       'Greenfield Valley, Austin TX', 'HomeFirst Realty', 28000000, '2025-03-01', '2027-06-15', 'planning']
    );
    const p3 = run(
      `INSERT INTO projects (name, description, site_location, client_name, budget, start_date, end_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Harbor Bridge Rehabilitation', 'Structural reinforcement and repainting',
       'Harbor Crossing, Seattle WA', 'City Transport Authority', 12000000, '2024-09-01', '2025-12-20', 'completed']
    );
    const p4 = run(
      `INSERT INTO projects (name, description, site_location, client_name, budget, start_date, end_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Downtown Metro Station', 'New subway station entrance and concourse',
       '5th & Main, Los Angeles CA', 'LA Metro Transit', 35000000, '2025-06-01', '2027-03-31', 'in_progress']
    );
    const p5 = run(
      `INSERT INTO projects (name, description, site_location, client_name, budget, start_date, end_date, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      ['Lakeside Medical Center', 'Regional hospital with 300 beds',
       'Shoreline Dr, Chicago IL', 'MedHealth Systems', 85000000, '2025-04-15', '2028-01-31', 'on_hold']
    );

    run(`INSERT INTO staff (name, role, email, phone, specialization) VALUES (?, ?, ?, ?, ?)`,
      ['John MacArthur', 'Project Manager', 'john.m@construct.com', '555-0101', 'Commercial Buildings']);
    run(`INSERT INTO staff (name, role, email, phone, specialization) VALUES (?, ?, ?, ?, ?)`,
      ['Sarah Chen', 'Site Engineer', 'sarah.c@construct.com', '555-0102', 'Structural Engineering']);
    run(`INSERT INTO staff (name, role, email, phone, specialization) VALUES (?, ?, ?, ?, ?)`,
      ['Mike Rodriguez', 'Safety Officer', 'mike.r@construct.com', '555-0103', 'OSHA Compliance']);
    run(`INSERT INTO staff (name, role, email, phone, specialization) VALUES (?, ?, ?, ?, ?)`,
      ['Emily Watson', 'Architect', 'emily.w@construct.com', '555-0104', 'Sustainable Design']);
    run(`INSERT INTO staff (name, role, email, phone, specialization) VALUES (?, ?, ?, ?, ?)`,
      ['David Kim', 'Electrical Engineer', 'david.k@construct.com', '555-0105', 'Power Systems']);
    run(`INSERT INTO staff (name, role, email, phone, specialization) VALUES (?, ?, ?, ?, ?)`,
      ['Lisa Thompson', 'Civil Engineer', 'lisa.t@construct.com', '555-0106', 'Infrastructure']);

    const s1 = (id, name, order, status, assign, deadline, notes) => {
      run(`INSERT INTO stages (project_id, stage_name, stage_order, status, assigned_to, deadline, notes) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [id, name, order, status, assign, deadline, notes]);
    };

    s1(p1.lastInsertRowid, 'Site Preparation', 1, 'completed', 2, '2025-02-28', 'Clearing and leveling complete');
    s1(p1.lastInsertRowid, 'Foundation Work', 2, 'in_progress', 2, '2025-05-30', 'Pilings installed, pouring foundation');
    s1(p1.lastInsertRowid, 'Structural Framing', 3, 'pending', 2, '2025-08-15', null);
    s1(p1.lastInsertRowid, 'Electrical & Plumbing', 4, 'pending', 5, '2025-11-30', null);
    s1(p1.lastInsertRowid, 'Interior Finishing', 5, 'pending', 4, '2026-04-30', null);

    s1(p2.lastInsertRowid, 'Site Survey', 1, 'in_progress', 6, '2025-04-15', 'Topography analysis underway');
    s1(p2.lastInsertRowid, 'Permitting', 2, 'pending', 1, '2025-07-01', null);
    s1(p2.lastInsertRowid, 'Utility Installation', 3, 'pending', 5, '2025-10-01', null);

    s1(p3.lastInsertRowid, 'Inspection', 1, 'completed', 6, '2024-10-15', 'Full structural assessment done');
    s1(p3.lastInsertRowid, 'Repair Work', 2, 'completed', 2, '2025-06-30', 'All reinforcements applied');
    s1(p3.lastInsertRowid, 'Painting & Finishing', 3, 'completed', 4, '2025-11-30', 'Paint job complete');

    s1(p4.lastInsertRowid, 'Excavation', 1, 'in_progress', 2, '2025-08-31', 'Underground utility relocation');
    s1(p4.lastInsertRowid, 'Concrete Structure', 2, 'pending', 6, '2025-12-31', null);

    s1(p5.lastInsertRowid, 'Environmental Review', 1, 'completed', 3, '2025-06-30', 'Permit pending city review');
    s1(p5.lastInsertRowid, 'Foundation Design', 2, 'pending', 4, '2025-10-31', null);

    res.json({ message: 'Sample data seeded successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.listen(PORT, () => {
  console.log(`Construction PMS running on http://localhost:${PORT}`);
});
