const API = {
  dashboard: '/api/dashboard',
  projects: '/api/projects',
  stages: '/api/stages',
  staff: '/api/staff',
  seed: '/api/seed'
};

// ─── NAVIGATION ──────────────────────────────────────────────

document.querySelectorAll('.nav-links li').forEach(li => {
  li.addEventListener('click', () => {
    document.querySelectorAll('.nav-links li').forEach(l => l.classList.remove('active'));
    li.classList.add('active');
    const view = li.dataset.view;
    document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
    document.getElementById('view-' + view).classList.add('active');
    if (view === 'dashboard') loadDashboard();
    if (view === 'projects') loadProjects();
    if (view === 'staff') loadStaff();
  });
});

// ─── MODAL HELPERS ──────────────────────────────────────────

function openModal(id) { document.getElementById(id).classList.add('active'); }
function closeModal(id) { document.getElementById(id).classList.remove('active'); }
document.querySelectorAll('.modal-overlay').forEach(el => {
  el.addEventListener('click', e => { if (e.target === el) el.classList.remove('active'); });
});

// ─── DASHBOARD ──────────────────────────────────────────────

async function loadDashboard() {
  try {
    const res = await fetch(API.dashboard);
    const data = await res.json();

    document.getElementById('statsGrid').innerHTML = `
      <div class="stat-card" style="border-left-color:var(--info)"><div class="stat-value">${data.totalProjects}</div><div class="stat-label">Total Projects</div></div>
      <div class="stat-card" style="border-left-color:var(--warning)"><div class="stat-value">${data.activeProjects}</div><div class="stat-label">Active Projects</div></div>
      <div class="stat-card" style="border-left-color:var(--success)"><div class="stat-value">${data.completedProjects}</div><div class="stat-label">Completed</div></div>
      <div class="stat-card" style="border-left-color:var(--primary)"><div class="stat-value">${data.totalStaff}</div><div class="stat-label">Staff Members</div></div>
      <div class="stat-card" style="border-left-color:var(--info)"><div class="stat-value">${data.totalStages}</div><div class="stat-label">Total Stages</div></div>
      <div class="stat-card" style="border-left-color:var(--success)"><div class="stat-value">${data.completedStages}/${data.totalStages}</div><div class="stat-label">Stages Complete</div></div>
    `;

    // Status breakdown chart
    const chart = document.getElementById('statusChart');
    const colors = { planning: '#636e72', in_progress: '#0984e3', on_hold: '#f39c12', completed: '#27ae60', cancelled: '#e74c3c' };
    const labels = { planning: 'Planning', in_progress: 'In Progress', on_hold: 'On Hold', completed: 'Completed', cancelled: 'Cancelled' };

    if (data.statusBreakdown && data.statusBreakdown.length) {
      chart.innerHTML = `<div style="display:flex;flex-direction:column;gap:12px">`;
      for (const item of data.statusBreakdown) {
        const pct = data.totalProjects ? Math.round((item.count / data.totalProjects) * 100) : 0;
        chart.innerHTML += `
          <div>
            <div style="display:flex;justify-content:space-between;font-size:13px;margin-bottom:4px">
              <span>${labels[item.status] || item.status}</span>
              <span><strong>${item.count}</strong> (${pct}%)</span>
            </div>
            <div class="progress-bar" style="width:100%">
              <div class="progress-fill" style="width:${pct}%;background:${colors[item.status] || '#636e72'}"></div>
            </div>
          </div>
        `;
      }
      chart.innerHTML += `</div>`;
    } else {
      chart.innerHTML = '<p style="color:var(--text-muted)">No project data yet.</p>';
    }

    // Upcoming deadlines
    const dl = document.getElementById('deadlineList');
    if (data.upcomingDeadlines && data.upcomingDeadlines.length) {
      dl.innerHTML = data.upcomingDeadlines.map(d =>
        `<li><span><strong>${d.stage_name}</strong> — ${d.project_name}</span><span class="deadline-date">${d.deadline}</span></li>`
      ).join('');
    } else {
      dl.innerHTML = '<li style="color:var(--text-muted)">No upcoming deadlines.</li>';
    }
  } catch (err) {
    console.error('Dashboard error:', err);
  }
}

// ─── PROJECTS ────────────────────────────────────────────────

async function loadProjects() {
  try {
    const search = document.getElementById('projectSearch').value;
    const status = document.getElementById('statusFilter').value;
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (status) params.set('status', status);

    const res = await fetch(API.projects + '?' + params.toString());
    const projects = await res.json();

    const container = document.getElementById('projectsTable');
    if (!projects.length) {
      container.innerHTML = '<div class="card"><div class="card-body"><p style="color:var(--text-muted);text-align:center;padding:40px">No projects found. Click "New Project" to get started or seed sample data.</p></div></div>';
      return;
    }

    let html = `<table><thead><tr>
      <th>Project</th><th>Location</th><th>Status</th><th>Progress</th><th>Budget</th><th>Timeline</th><th>Actions</th>
    </tr></thead><tbody>`;

    for (const p of projects) {
      const pct = p.stages.total ? Math.round((p.stages.completed / p.stages.total) * 100) : 0;
      const budgetStr = p.budget ? '$' + Number(p.budget).toLocaleString() : '—';
      const timeline = p.start_date ? `${p.start_date} ${p.end_date ? '→ ' + p.end_date : ''}` : '—';

      html += `<tr>
        <td><strong>${esc(p.name)}</strong>${p.client_name ? '<br><small style="color:var(--text-muted)">' + esc(p.client_name) + '</small>' : ''}</td>
        <td>${esc(p.site_location)}</td>
        <td><span class="badge badge-${p.status}">${p.status.replace('_', ' ')}</span></td>
        <td>
          <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
          <span style="font-size:12px">${p.stages.completed}/${p.stages.total} stages</span>
        </td>
        <td>${budgetStr}</td>
        <td style="font-size:12px">${timeline}</td>
        <td>
          <button class="btn-icon" title="View Details" onclick="viewProject(${p.id})">👁️</button>
          <button class="btn-icon" title="Edit" onclick="openProjectModal(${p.id})">✏️</button>
          <button class="btn-icon btn-danger" title="Delete" onclick="deleteProject(${p.id})">🗑️</button>
        </td>
      </tr>`;
    }

    html += '</tbody></table>';
    container.innerHTML = html;
  } catch (err) {
    console.error('Load projects error:', err);
  }
}

async function openProjectModal(id) {
  document.getElementById('projectForm').reset();
  document.getElementById('projectId').value = '';
  document.getElementById('projectModalTitle').textContent = 'New Project';

  if (id) {
    try {
      const res = await fetch(API.projects + '/' + id);
      const p = await res.json();
      document.getElementById('projectId').value = p.id;
      document.getElementById('projectName').value = p.name;
      document.getElementById('projectDescription').value = p.description || '';
      document.getElementById('projectLocation').value = p.site_location;
      document.getElementById('projectClient').value = p.client_name || '';
      document.getElementById('projectBudget').value = p.budget || '';
      document.getElementById('projectStart').value = p.start_date || '';
      document.getElementById('projectEnd').value = p.end_date || '';
      document.getElementById('projectStatus').value = p.status;
      document.getElementById('projectModalTitle').textContent = 'Edit Project';
    } catch (err) {
      console.error(err);
    }
  }
  openModal('projectModal');
}

async function saveProject(e) {
  e.preventDefault();
  const id = document.getElementById('projectId').value;
  const body = {
    name: document.getElementById('projectName').value,
    description: document.getElementById('projectDescription').value,
    site_location: document.getElementById('projectLocation').value,
    client_name: document.getElementById('projectClient').value,
    budget: parseFloat(document.getElementById('projectBudget').value) || 0,
    start_date: document.getElementById('projectStart').value || null,
    end_date: document.getElementById('projectEnd').value || null,
    status: document.getElementById('projectStatus').value
  };

  try {
    const url = id ? API.projects + '/' + id : API.projects;
    const method = id ? 'PUT' : 'POST';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw await res.json();
    closeModal('projectModal');
    loadProjects();
  } catch (err) {
    alert('Error: ' + (err.error || 'Something went wrong'));
  }
}

async function deleteProject(id) {
  if (!confirm('Delete this project? This will also delete all associated stages.')) return;
  try {
    await fetch(API.projects + '/' + id, { method: 'DELETE' });
    loadProjects();
  } catch (err) {
    console.error(err);
  }
}

// ─── PROJECT DETAIL ─────────────────────────────────────────

async function viewProject(id) {
  try {
    const res = await fetch(API.projects + '/' + id);
    const p = await res.json();

    document.getElementById('detailTitle').textContent = p.name;

    document.getElementById('detailBody').innerHTML = `
      <div class="detail-section">
        <div class="detail-grid">
          <div class="detail-item"><label>Status</label><span><span class="badge badge-${p.status}">${p.status.replace('_',' ')}</span></span></div>
          <div class="detail-item"><label>Location</label><span>${esc(p.site_location)}</span></div>
          <div class="detail-item"><label>Client</label><span>${p.client_name || '—'}</span></div>
          <div class="detail-item"><label>Budget</label><span>${p.budget ? '$' + Number(p.budget).toLocaleString() : '—'}</span></div>
          <div class="detail-item"><label>Start Date</label><span>${p.start_date || '—'}</span></div>
          <div class="detail-item"><label>End Date</label><span>${p.end_date || '—'}</span></div>
        </div>
        ${p.description ? '<p style="margin-top:8px;color:var(--text-muted)">' + esc(p.description) + '</p>' : ''}
      </div>
      <div class="detail-section" style="border-top:1px solid var(--border)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px">
          <h4>Project Stages</h4>
          <button class="btn btn-primary btn-sm" onclick="openStageModal(${p.id})">+ Add Stage</button>
        </div>
        <div class="stage-list" id="detailStages"></div>
      </div>
    `;

    // Load stages
    const stagesRes = await fetch(API.projects + '/' + p.id + '/stages');
    const stages = await stagesRes.json();
    const stagesContainer = document.getElementById('detailStages');

    if (stages.length) {
      stagesContainer.innerHTML = stages.map(s => `
        <div class="stage-item">
          <div class="stage-dot ${s.status}"></div>
          <div style="flex:1">
            <strong>${esc(s.stage_name)}</strong>
            ${s.assigned_name ? '<br><small style="color:var(--text-muted)">👷 ' + esc(s.assigned_name) + '</small>' : ''}
            ${s.deadline ? '<br><small style="color:var(--text-muted)">📅 ' + s.deadline + '</small>' : ''}
            ${s.notes ? '<br><small style="color:var(--text-muted)">' + esc(s.notes) + '</small>' : ''}
          </div>
          <span class="badge badge-${s.status}">${s.status.replace('_',' ')}</span>
          <button class="btn-icon" title="Edit" onclick="openStageModal(${p.id}, ${s.id})">✏️</button>
          <button class="btn-icon btn-danger" title="Delete" onclick="deleteStage(${s.id})">🗑️</button>
        </div>
      `).join('');
    } else {
      stagesContainer.innerHTML = '<p style="color:var(--text-muted);padding:12px 0">No stages defined yet.</p>';
    }

    openModal('detailModal');
  } catch (err) {
    console.error(err);
  }
}

// ─── STAGES ──────────────────────────────────────────────────

async function openStageModal(projectId, stageId) {
  document.getElementById('stageForm').reset();
  document.getElementById('stageId').value = '';
  document.getElementById('stageProjectId').value = projectId;
  document.getElementById('stageModalTitle').textContent = 'New Stage';
  document.getElementById('stageOrder').value = '0';

  // Load staff for assignment dropdown
  try {
    const staffRes = await fetch(API.staff);
    const staff = await staffRes.json();
    const sel = document.getElementById('stageAssigned');
    sel.innerHTML = '<option value="">— Unassigned —</option>' + staff.map(s =>
      `<option value="${s.id}">${esc(s.name)} (${esc(s.role)})</option>`
    ).join('');
  } catch (err) { console.error(err); }

  if (stageId) {
    try {
      // We need to fetch all stages for this project to find the right one
      const res = await fetch(API.projects + '/' + projectId + '/stages');
      const stages = await res.json();
      const s = stages.find(st => st.id === stageId);
      if (s) {
        document.getElementById('stageId').value = s.id;
        document.getElementById('stageName').value = s.stage_name;
        document.getElementById('stageStatus').value = s.status;
        document.getElementById('stageOrder').value = s.stage_order;
        document.getElementById('stageAssigned').value = s.assigned_to || '';
        document.getElementById('stageDeadline').value = s.deadline || '';
        document.getElementById('stageNotes').value = s.notes || '';
        document.getElementById('stageModalTitle').textContent = 'Edit Stage';
      }
    } catch (err) { console.error(err); }
  }
  openModal('stageModal');
}

async function saveStage(e) {
  e.preventDefault();
  const id = document.getElementById('stageId').value;
  const body = {
    project_id: parseInt(document.getElementById('stageProjectId').value),
    stage_name: document.getElementById('stageName').value,
    stage_order: parseInt(document.getElementById('stageOrder').value) || 0,
    status: document.getElementById('stageStatus').value,
    assigned_to: document.getElementById('stageAssigned').value || null,
    deadline: document.getElementById('stageDeadline').value || null,
    notes: document.getElementById('stageNotes').value || null
  };

  try {
    const url = id ? API.stages + '/' + id : API.stages;
    const method = id ? 'PUT' : 'POST';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw await res.json();
    closeModal('stageModal');
    viewProject(body.project_id);
  } catch (err) {
    alert('Error: ' + (err.error || 'Something went wrong'));
  }
}

async function deleteStage(id) {
  if (!confirm('Delete this stage?')) return;
  try {
    const res = await fetch(API.stages + '/' + id, { method: 'DELETE' });
    const data = await res.json();
    closeModal('detailModal');
    loadProjects();
  } catch (err) {
    console.error(err);
  }
}

// ─── STAFF ───────────────────────────────────────────────────

async function loadStaff() {
  try {
    const res = await fetch(API.staff);
    const staff = await res.json();

    const container = document.getElementById('staffTable');
    if (!staff.length) {
      container.innerHTML = '<div class="card"><div class="card-body"><p style="color:var(--text-muted);text-align:center;padding:40px">No staff members yet.</p></div></div>';
      return;
    }

    let html = `<table><thead><tr>
      <th>Name</th><th>Role</th><th>Specialization</th><th>Contact</th><th>Active Tasks</th><th>Actions</th>
    </tr></thead><tbody>`;

    for (const s of staff) {
      html += `<tr>
        <td><strong>${esc(s.name)}</strong></td>
        <td>${esc(s.role)}</td>
        <td>${s.specialization || '—'}</td>
        <td>
          ${s.email ? '<small>✉️ ' + esc(s.email) + '</small><br>' : ''}
          ${s.phone ? '<small>📞 ' + esc(s.phone) + '</small>' : ''}
          ${!s.email && !s.phone ? '—' : ''}
        </td>
        <td><span class="badge ${s.active_tasks > 0 ? 'badge-in_progress' : 'badge-completed'}">${s.active_tasks}</span></td>
        <td>
          <button class="btn-icon" title="Edit" onclick="openStaffModal(${s.id})">✏️</button>
          <button class="btn-icon btn-danger" title="Delete" onclick="deleteStaff(${s.id})">🗑️</button>
        </td>
      </tr>`;
    }

    html += '</tbody></table>';
    container.innerHTML = html;
  } catch (err) {
    console.error(err);
  }
}

async function openStaffModal(id) {
  document.getElementById('staffForm').reset();
  document.getElementById('staffId').value = '';
  document.getElementById('staffModalTitle').textContent = 'Add Staff';

  if (id) {
    try {
      const res = await fetch(API.staff);
      const all = await res.json();
      const s = all.find(x => x.id === id);
      if (s) {
        document.getElementById('staffId').value = s.id;
        document.getElementById('staffName').value = s.name;
        document.getElementById('staffRole').value = s.role;
        document.getElementById('staffEmail').value = s.email || '';
        document.getElementById('staffPhone').value = s.phone || '';
        document.getElementById('staffSpecialization').value = s.specialization || '';
        document.getElementById('staffModalTitle').textContent = 'Edit Staff';
      }
    } catch (err) { console.error(err); }
  }
  openModal('staffModal');
}

async function saveStaff(e) {
  e.preventDefault();
  const id = document.getElementById('staffId').value;
  const body = {
    name: document.getElementById('staffName').value,
    role: document.getElementById('staffRole').value,
    email: document.getElementById('staffEmail').value || null,
    phone: document.getElementById('staffPhone').value || null,
    specialization: document.getElementById('staffSpecialization').value || null
  };

  try {
    const url = id ? API.staff + '/' + id : API.staff;
    const method = id ? 'PUT' : 'POST';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (!res.ok) throw await res.json();
    closeModal('staffModal');
    loadStaff();
  } catch (err) {
    alert('Error: ' + (err.error || 'Something went wrong'));
  }
}

async function deleteStaff(id) {
  if (!confirm('Delete this staff member?')) return;
  try {
    await fetch(API.staff + '/' + id, { method: 'DELETE' });
    loadStaff();
  } catch (err) {
    console.error(err);
  }
}

// ─── SEED DATA ───────────────────────────────────────────────

async function seedData() {
  if (!confirm('This will add sample projects, staff, and stages. Continue?')) return;
  try {
    const res = await fetch(API.seed, { method: 'POST' });
    const data = await res.json();
    alert(data.message);
    loadDashboard();
    loadProjects();
    loadStaff();
  } catch (err) {
    console.error(err);
  }
}

// ─── UTILITY ─────────────────────────────────────────────────

function esc(str) {
  if (!str) return '';
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// ─── INIT ───────────────────────────────────────────────────

loadDashboard();
