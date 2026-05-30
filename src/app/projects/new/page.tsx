'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewProjectPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    description: '',
    siteLocation: '',
    clientName: '',
    budget: '',
    startDate: '',
    endDate: '',
    status: 'planning',
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.siteLocation) {
      alert('Name and site location are required');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      router.push('/projects');
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-2xl">
      <div className="mb-8">
        <Link href="/projects" className="text-sm text-primary-600 hover:text-primary-700 mb-2 inline-block">
          &larr; Back to Projects
        </Link>
        <h1 className="text-2xl font-bold text-surface-900">New Project</h1>
        <p className="text-surface-500 mt-1">Create a new construction project</p>
      </div>

      <form onSubmit={handleSubmit} className="card">
        <div className="card-body space-y-5">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Project Name *</label>
              <input name="name" value={form.name} onChange={handleChange} className="input" required />
            </div>
            <div>
              <label className="label">Client Name</label>
              <input name="clientName" value={form.clientName} onChange={handleChange} className="input" />
            </div>
          </div>

          <div>
            <label className="label">Site Location *</label>
            <input name="siteLocation" value={form.siteLocation} onChange={handleChange} className="input" required />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Budget ($)</label>
              <input name="budget" type="number" step="0.01" min="0" value={form.budget} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Status</label>
              <select name="status" value={form.status} onChange={handleChange} className="select">
                <option value="planning">Planning</option>
                <option value="in_progress">In Progress</option>
                <option value="on_hold">On Hold</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Start Date</label>
              <input name="startDate" type="date" value={form.startDate} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">End Date</label>
              <input name="endDate" type="date" value={form.endDate} onChange={handleChange} className="input" />
            </div>
          </div>

          <div>
            <label className="label">Description</label>
            <textarea name="description" rows={3} value={form.description} onChange={handleChange} className="input" />
          </div>
        </div>

        <div className="modal-footer">
          <Link href="/projects" className="btn-outline">Cancel</Link>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Save Project'}
          </button>
        </div>
      </form>
    </div>
  );
}
