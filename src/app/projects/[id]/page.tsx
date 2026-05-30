'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';

interface Staff { id: number; name: string }
interface Subcontractor { id: number; companyName: string }
interface Comment { id: number; text: string; author: string; createdAt: string }

interface Stage {
  id: number; stageName: string; stageOrder: number; status: string;
  assignedTo: number | null; staff: Staff | null;
  subcontractorId: number | null; subcontractor: Subcontractor | null;
  deadline: string | null; notes: string | null;
  comments: Comment[];
}

interface Expense {
  id: number; description: string; amount: number; category: string;
  date: string; vendor: string | null; notes: string | null;
}

interface Project {
  id: number; name: string; description: string | null; siteLocation: string;
  clientName: string | null; budget: number | null; status: string;
  startDate: string | null; endDate: string | null;
  stages: Stage[];
}

const statusClasses: Record<string, string> = {
  planning: 'badge-planning', in_progress: 'badge-in_progress',
  completed: 'badge-completed', on_hold: 'badge-on_hold', cancelled: 'badge-cancelled',
};
const statusLabels: Record<string, string> = {
  planning: 'Planning', in_progress: 'In Progress',
  completed: 'Completed', on_hold: 'On Hold', cancelled: 'Cancelled',
};
const stageStatusClasses: Record<string, string> = {
  pending: 'badge-pending', in_progress: 'badge-in_progress',
  completed: 'badge-completed', delayed: 'badge-delayed',
};
const stageStatusLabels: Record<string, string> = {
  pending: 'Pending', in_progress: 'In Progress',
  completed: 'Completed', delayed: 'Delayed',
};

export default function ProjectDetailPage() {
  const params = useParams();
  const [project, setProject] = useState<Project | null>(null);
  const [staff, setStaff] = useState<Staff[]>([]);
  const [subs, setSubs] = useState<Subcontractor[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<any>({});
  const [activeTab, setActiveTab] = useState<'stages' | 'expenses'>('stages');

  // Stage modal
  const [showStageModal, setShowStageModal] = useState(false);
  const [stageForm, setStageForm] = useState({
    stageName: '', stageOrder: 0, status: 'pending', assignedTo: '', subcontractorId: '', deadline: '', notes: '',
  });
  const [editingStageId, setEditingStageId] = useState<number | null>(null);

  // Expense modal
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const [expenseForm, setExpenseForm] = useState({
    description: '', amount: '', category: 'other', date: '', vendor: '', notes: '',
  });
  const [editingExpenseId, setEditingExpenseId] = useState<number | null>(null);

  // Comment state
  const [commentText, setCommentText] = useState('');
  const [commentStageId, setCommentStageId] = useState<number | null>(null);
  const [comments, setComments] = useState<Record<number, Comment[]>>({});

  const loadProject = () => {
    fetch(`/api/projects/${params.id}`)
      .then((r) => r.json())
      .then((data) => {
        setProject(data);
        setForm({
          name: data.name, description: data.description || '',
          siteLocation: data.siteLocation, clientName: data.clientName || '',
          budget: data.budget || '', startDate: data.startDate || '',
          endDate: data.endDate || '', status: data.status,
        });
        setLoading(false);
      });
  };

  const loadExpenses = () => {
    fetch(`/api/expenses?projectId=${params.id}`)
      .then((r) => r.json())
      .then(setExpenses);
  };

  const loadComments = async (stageId: number) => {
    const res = await fetch(`/api/comments/${stageId}`);
    const data = await res.json();
    setComments((prev) => ({ ...prev, [stageId]: data }));
  };

  useEffect(() => {
    loadProject();
    loadExpenses();
    fetch('/api/staff').then((r) => r.json()).then(setStaff);
    fetch('/api/subcontractors').then((r) => r.json()).then(setSubs);
  }, [params.id]);

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(`/api/projects/${params.id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
    });
    if (res.ok) { setEditing(false); loadProject(); }
    else { const err = await res.json(); alert(err.error); }
  };

  const handleSaveStage = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = {
      stageName: stageForm.stageName, stageOrder: stageForm.stageOrder,
      status: stageForm.status,
      assignedTo: stageForm.assignedTo ? parseInt(stageForm.assignedTo) : null,
      subcontractorId: stageForm.subcontractorId ? parseInt(stageForm.subcontractorId) : null,
      deadline: stageForm.deadline || null, notes: stageForm.notes || null,
    };
    const url = editingStageId ? `/api/stages/${editingStageId}` : `/api/projects/${params.id}/stages`;
    const method = editingStageId ? 'PUT' : 'POST';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (res.ok) {
      setShowStageModal(false); setEditingStageId(null);
      setStageForm({ stageName: '', stageOrder: 0, status: 'pending', assignedTo: '', subcontractorId: '', deadline: '', notes: '' });
      loadProject();
    } else { const err = await res.json(); alert(err.error); }
  };

  const handleDeleteStage = async (id: number) => {
    if (!confirm('Delete this stage?')) return;
    await fetch(`/api/stages/${id}`, { method: 'DELETE' });
    loadProject();
  };

  const openStageModal = (stage?: Stage) => {
    if (stage) {
      setStageForm({
        stageName: stage.stageName, stageOrder: stage.stageOrder, status: stage.status,
        assignedTo: stage.assignedTo?.toString() || '',
        subcontractorId: stage.subcontractorId?.toString() || '',
        deadline: stage.deadline || '', notes: stage.notes || '',
      });
      setEditingStageId(stage.id);
    } else {
      setStageForm({ stageName: '', stageOrder: project?.stages.length || 0, status: 'pending', assignedTo: '', subcontractorId: '', deadline: '', notes: '' });
      setEditingStageId(null);
    }
    setShowStageModal(true);
  };

  const handleSaveExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = { ...expenseForm, projectId: params.id, amount: parseFloat(expenseForm.amount) };
    const url = editingExpenseId ? `/api/expenses/${editingExpenseId}` : '/api/expenses';
    const method = editingExpenseId ? 'PUT' : 'POST';
    const res = await fetch(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    if (res.ok) {
      setShowExpenseModal(false); setEditingExpenseId(null);
      setExpenseForm({ description: '', amount: '', category: 'other', date: '', vendor: '', notes: '' });
      loadExpenses();
    } else { const err = await res.json(); alert(err.error); }
  };

  const handleDeleteExpense = async (id: number) => {
    if (!confirm('Delete this expense?')) return;
    await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
    loadExpenses();
  };

  const openExpenseModal = (expense?: Expense) => {
    if (expense) {
      setExpenseForm({
        description: expense.description, amount: expense.amount.toString(),
        category: expense.category, date: expense.date || '',
        vendor: expense.vendor || '', notes: expense.notes || '',
      });
      setEditingExpenseId(expense.id);
    } else {
      setExpenseForm({ description: '', amount: '', category: 'other', date: new Date().toISOString().split('T')[0], vendor: '', notes: '' });
      setEditingExpenseId(null);
    }
    setShowExpenseModal(true);
  };

  const addComment = async (stageId: number) => {
    if (!commentText.trim()) return;
    const res = await fetch(`/api/comments/${stageId}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: commentText, author: 'User' }),
    });
    if (res.ok) {
      setCommentText('');
      setCommentStageId(null);
      loadComments(stageId);
      loadProject();
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  if (!project) {
    return (
      <div className="p-8 text-center">
        <p className="text-surface-500">Project not found</p>
        <Link href="/projects" className="btn-primary mt-4 inline-block">Back to Projects</Link>
      </div>
    );
  }

  const progress = project.stages.length > 0
    ? Math.round((project.stages.filter((s) => s.status === 'completed').length / project.stages.length) * 100) : 0;

  const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
  const budgetPct = project.budget && project.budget > 0 ? Math.round((totalExpenses / project.budget) * 100) : 0;

  const categoryTotals: Record<string, number> = {};
  for (const e of expenses) {
    categoryTotals[e.category] = (categoryTotals[e.category] || 0) + e.amount;
  }

  const expenseCategories = [
    { value: 'materials', label: 'Materials' },
    { value: 'labor', label: 'Labor' },
    { value: 'equipment', label: 'Equipment' },
    { value: 'permits', label: 'Permits' },
    { value: 'subcontractor', label: 'Subcontractor' },
    { value: 'other', label: 'Other' },
  ];

  return (
    <div className="p-4 sm:p-8">
      <Link href="/projects" className="text-xs sm:text-sm text-primary-600 hover:text-primary-700 mb-3 sm:mb-4 inline-block">
        &larr; Back to Projects
      </Link>

      {editing ? (
        <form onSubmit={handleSaveProject} className="card mb-6">
          <div className="card-header"><h3 className="font-semibold text-sm sm:text-base">Edit Project</h3></div>
          <div className="card-body space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><label className="label">Name *</label><input name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" required /></div>
              <div><label className="label">Client</label><input name="clientName" value={form.clientName} onChange={(e) => setForm({ ...form, clientName: e.target.value })} className="input" /></div>
            </div>
            <div><label className="label">Site Location *</label><input name="siteLocation" value={form.siteLocation} onChange={(e) => setForm({ ...form, siteLocation: e.target.value })} className="input" required /></div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div><label className="label">Budget ($)</label><input name="budget" type="number" value={form.budget} onChange={(e) => setForm({ ...form, budget: e.target.value })} className="input" /></div>
              <div><label className="label">Status</label><select name="status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="select">
                <option value="planning">Planning</option><option value="in_progress">In Progress</option>
                <option value="on_hold">On Hold</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option>
              </select></div>
              <div><label className="label">Start Date</label><input name="startDate" type="date" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} className="input" /></div>
            </div>
            <div><label className="label">Description</label><textarea name="description" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="input" /></div>
          </div>
          <div className="modal-footer">
            <button type="button" onClick={() => setEditing(false)} className="btn-outline">Cancel</button>
            <button type="submit" className="btn-primary">Save Changes</button>
          </div>
        </form>
      ) : (
        <div className="card mb-6">
          <div className="p-4 sm:p-6">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 mb-4">
              <div>
                <div className="flex items-center gap-2 sm:gap-3 mb-1 flex-wrap">
                  <h1 className="text-xl sm:text-2xl font-bold text-surface-900">{project.name}</h1>
                  <span className={statusClasses[project.status]}>{statusLabels[project.status]}</span>
                </div>
                <p className="text-sm sm:text-base text-surface-500">{project.siteLocation}</p>
              </div>
              <button onClick={() => setEditing(true)} className="btn-outline btn-sm self-start">Edit</button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-4 text-xs sm:text-sm">
              {project.clientName && <div><span className="text-surface-400 block">Client</span><span className="font-medium">{project.clientName}</span></div>}
              {project.budget && <div><span className="text-surface-400 block">Budget</span><span className="font-medium">${project.budget.toLocaleString()}</span></div>}
              {project.startDate && <div><span className="text-surface-400 block">Start Date</span><span className="font-medium">{project.startDate}</span></div>}
              {project.endDate && <div><span className="text-surface-400 block">End Date</span><span className="font-medium">{project.endDate}</span></div>}
            </div>
            {project.description && <p className="text-sm text-surface-600 mb-4">{project.description}</p>}
            <div className="mb-2">
              <div className="flex justify-between text-xs sm:text-sm text-surface-500 mb-1">
                <span>Overall Progress</span><span>{progress}%</span>
              </div>
              <div className="w-full bg-surface-200 rounded-full h-2.5">
                <div className="bg-primary-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }} />
              </div>
            </div>
            {totalExpenses > 0 && project.budget && project.budget > 0 && (
              <div className="mt-3">
                <div className="flex justify-between text-xs sm:text-sm text-surface-500 mb-1">
                  <span>Budget Usage (${totalExpenses.toLocaleString()} spent)</span><span>{budgetPct}%</span>
                </div>
                <div className="w-full bg-surface-200 rounded-full h-2">
                  <div className={`h-2 rounded-full ${budgetPct > 100 ? 'bg-red-500' : budgetPct > 80 ? 'bg-orange-500' : 'bg-green-500'}`}
                    style={{ width: `${Math.min(budgetPct, 100)}%` }} />
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex gap-1 mb-6 bg-surface-100 p-1 rounded-lg w-fit">
        <button onClick={() => setActiveTab('stages')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'stages' ? 'bg-white text-surface-900 shadow-sm' : 'text-surface-500 hover:text-surface-700'}`}>
          Stages ({project.stages.length})
        </button>
        <button onClick={() => setActiveTab('expenses')}
          className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${activeTab === 'expenses' ? 'bg-white text-surface-900 shadow-sm' : 'text-surface-500 hover:text-surface-700'}`}>
          Expenses ({expenses.length}) {totalExpenses > 0 && <span className="text-surface-400">· ${totalExpenses.toLocaleString()}</span>}
        </button>
      </div>

      {activeTab === 'stages' && (
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-sm sm:text-base">Project Stages</h3>
            <button onClick={() => openStageModal()} className="btn-primary btn-sm">+ Add Stage</button>
          </div>
          <div className="card-body">
            {project.stages.length === 0 ? (
              <p className="text-sm text-surface-400 text-center py-4">No stages defined yet</p>
            ) : (
              <div className="space-y-3">
                {project.stages.map((stage, idx) => (
                  <div key={stage.id} className="p-3 sm:p-4 bg-surface-50 rounded-lg border border-surface-200">
                    <div className="flex items-start gap-3 sm:gap-4">
                      <div className="flex items-center justify-center w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-primary-100 text-primary-700 text-xs sm:text-sm font-bold flex-shrink-0 mt-0.5">
                        {idx + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-1">
                          <h4 className="font-medium text-surface-900 text-sm sm:text-base">{stage.stageName}</h4>
                          <span className={stageStatusClasses[stage.status]}>{stageStatusLabels[stage.status]}</span>
                        </div>
                        <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-surface-500">
                          {stage.staff && <span>👤 {stage.staff.name}</span>}
                          {stage.subcontractor && <span>🤝 {stage.subcontractor.companyName}</span>}
                          {stage.deadline && <span>📅 {stage.deadline}</span>}
                          {stage.notes && <span className="truncate max-w-[200px]">{stage.notes}</span>}
                        </div>

                        {/* Comments */}
                        <div className="mt-3">
                          <button onClick={() => { setCommentStageId(commentStageId === stage.id ? null : stage.id); if (!comments[stage.id]) loadComments(stage.id); }}
                            className="text-xs text-primary-600 hover:text-primary-700 font-medium">
                            💬 Comments ({stage.comments?.length || 0})
                          </button>
                          {commentStageId === stage.id && (
                            <div className="mt-2 space-y-2">
                              {(comments[stage.id] || []).map((c) => (
                                <div key={c.id} className="text-xs bg-white p-2 rounded border border-surface-200">
                                  <p className="text-surface-700">{c.text}</p>
                                  <p className="text-surface-400 mt-0.5">{c.author} · {new Date(c.createdAt).toLocaleDateString()}</p>
                                </div>
                              ))}
                              <div className="flex gap-2">
                                <input value={commentText} onChange={(e) => setCommentText(e.target.value)}
                                  className="input flex-1 text-xs" placeholder="Add a comment..." />
                                <button onClick={() => addComment(stage.id)} className="btn-primary btn-sm">Send</button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 sm:gap-2 flex-shrink-0">
                        <button onClick={() => openStageModal(stage)} className="btn-outline btn-sm text-xs">Edit</button>
                        <button onClick={() => handleDeleteStage(stage.id)} className="btn-danger btn-sm text-xs">Del</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'expenses' && (
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-sm sm:text-base">Expense Tracking</h3>
            <button onClick={() => openExpenseModal()} className="btn-primary btn-sm">+ Add Expense</button>
          </div>
          <div className="card-body">
            {/* Category summary */}
            {Object.keys(categoryTotals).length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
                {Object.entries(categoryTotals).map(([cat, total]) => (
                  <div key={cat} className="text-center p-3 bg-surface-50 rounded-lg border border-surface-200">
                    <p className="text-lg font-bold text-surface-900">${Math.round(total).toLocaleString()}</p>
                    <p className="text-xs text-surface-500 capitalize">{cat}</p>
                  </div>
                ))}
                <div className="text-center p-3 bg-primary-50 rounded-lg border border-primary-200">
                  <p className="text-lg font-bold text-primary-700">${Math.round(totalExpenses).toLocaleString()}</p>
                  <p className="text-xs text-primary-500">Total</p>
                </div>
              </div>
            )}

            {expenses.length === 0 ? (
              <p className="text-sm text-surface-400 text-center py-4">No expenses recorded yet</p>
            ) : (
              <div className="overflow-x-auto -mx-6">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-surface-200 text-surface-500 text-xs uppercase">
                      <th className="text-left px-6 py-3 font-medium">Date</th>
                      <th className="text-left px-6 py-3 font-medium">Description</th>
                      <th className="text-left px-6 py-3 font-medium">Category</th>
                      <th className="text-left px-6 py-3 font-medium">Vendor</th>
                      <th className="text-right px-6 py-3 font-medium">Amount</th>
                      <th className="px-6 py-3"></th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-surface-100">
                    {expenses.map((e) => (
                      <tr key={e.id} className="hover:bg-surface-50">
                        <td className="px-6 py-3 text-surface-600 whitespace-nowrap">{e.date || '-'}</td>
                        <td className="px-6 py-3 text-surface-800 font-medium">{e.description}</td>
                        <td className="px-6 py-3"><span className="badge bg-surface-100 text-surface-600 capitalize">{e.category}</span></td>
                        <td className="px-6 py-3 text-surface-500">{e.vendor || '-'}</td>
                        <td className="px-6 py-3 text-right font-medium text-surface-800">${e.amount.toLocaleString()}</td>
                        <td className="px-6 py-3 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button onClick={() => openExpenseModal(e)} className="btn-outline btn-sm text-xs">Edit</button>
                            <button onClick={() => handleDeleteExpense(e.id)} className="btn-danger btn-sm text-xs">Del</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Stage Modal */}
      {showStageModal && (
        <div className="modal-overlay" onClick={() => setShowStageModal(false)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="font-semibold text-sm sm:text-base">{editingStageId ? 'Edit Stage' : 'New Stage'}</h3>
              <button onClick={() => setShowStageModal(false)} className="modal-close">&times;</button>
            </div>
            <form onSubmit={handleSaveStage}>
              <div className="modal-body space-y-4">
                <div><label className="label">Stage Name *</label><input value={stageForm.stageName} onChange={(e) => setStageForm({ ...stageForm, stageName: e.target.value })} className="input" required /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="label">Status</label><select value={stageForm.status} onChange={(e) => setStageForm({ ...stageForm, status: e.target.value })} className="select">
                    <option value="pending">Pending</option><option value="in_progress">In Progress</option>
                    <option value="completed">Completed</option><option value="delayed">Delayed</option>
                  </select></div>
                  <div><label className="label">Order</label><input type="number" value={stageForm.stageOrder} onChange={(e) => setStageForm({ ...stageForm, stageOrder: parseInt(e.target.value) || 0 })} className="input" min="0" /></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="label">Assigned To</label><select value={stageForm.assignedTo} onChange={(e) => setStageForm({ ...stageForm, assignedTo: e.target.value })} className="select">
                    <option value="">Unassigned</option>
                    {staff.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select></div>
                  <div><label className="label">Subcontractor</label><select value={stageForm.subcontractorId} onChange={(e) => setStageForm({ ...stageForm, subcontractorId: e.target.value })} className="select">
                    <option value="">None</option>
                    {subs.map((s) => <option key={s.id} value={s.id}>{s.companyName}</option>)}
                  </select></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="label">Deadline</label><input type="date" value={stageForm.deadline} onChange={(e) => setStageForm({ ...stageForm, deadline: e.target.value })} className="input" /></div>
                </div>
                <div><label className="label">Notes</label><textarea rows={2} value={stageForm.notes} onChange={(e) => setStageForm({ ...stageForm, notes: e.target.value })} className="input" /></div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setShowStageModal(false)} className="btn-outline">Cancel</button>
                <button type="submit" className="btn-primary">{editingStageId ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Expense Modal */}
      {showExpenseModal && (
        <div className="modal-overlay" onClick={() => setShowExpenseModal(false)}>
          <div className="modal modal-sm" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3 className="font-semibold text-sm sm:text-base">{editingExpenseId ? 'Edit Expense' : 'Add Expense'}</h3>
              <button onClick={() => setShowExpenseModal(false)} className="modal-close">&times;</button>
            </div>
            <form onSubmit={handleSaveExpense}>
              <div className="modal-body space-y-4">
                <div><label className="label">Description *</label><input value={expenseForm.description} onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })} className="input" required /></div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="label">Amount ($) *</label><input type="number" step="0.01" min="0" value={expenseForm.amount} onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })} className="input" required /></div>
                  <div><label className="label">Category</label><select value={expenseForm.category} onChange={(e) => setExpenseForm({ ...expenseForm, category: e.target.value })} className="select">
                    {expenseCategories.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  </select></div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="label">Date</label><input type="date" value={expenseForm.date} onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })} className="input" /></div>
                  <div><label className="label">Vendor</label><input value={expenseForm.vendor} onChange={(e) => setExpenseForm({ ...expenseForm, vendor: e.target.value })} className="input" /></div>
                </div>
                <div><label className="label">Notes</label><textarea rows={2} value={expenseForm.notes} onChange={(e) => setExpenseForm({ ...expenseForm, notes: e.target.value })} className="input" /></div>
              </div>
              <div className="modal-footer">
                <button type="button" onClick={() => setShowExpenseModal(false)} className="btn-outline">Cancel</button>
                <button type="submit" className="btn-primary">{editingExpenseId ? 'Update' : 'Add'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
