'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewEquipmentPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<{ id: number; name: string }[]>([]);
  const [form, setForm] = useState({
    name: '', type: 'tool', serialNumber: '', status: 'available',
    projectId: '', lastMaintenance: '', nextMaintenance: '', notes: '',
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/projects').then((r) => r.json()).then(setProjects);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name) { alert('Equipment name is required'); return; }
    setSaving(true);
    try {
      const res = await fetch('/api/equipment', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.error); }
      router.push('/equipment');
      router.refresh();
    } catch (err: any) { alert(err.message); }
    finally { setSaving(false); }
  };

  const types = ['heavy', 'light', 'vehicle', 'tool', 'safety', 'other'];

  return (
    <div className="p-4 sm:p-8 max-w-lg">
      <div className="mb-8">
        <Link href="/equipment" className="text-sm text-primary-600 hover:text-primary-700 mb-2 inline-block">&larr; Back to Equipment</Link>
        <h1 className="text-xl sm:text-2xl font-bold text-surface-900">Add Equipment</h1>
        <p className="text-surface-500 mt-1 text-sm">Register new equipment in inventory</p>
      </div>
      <form onSubmit={handleSubmit} className="card">
        <div className="card-body space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Name *</label><input name="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="input" required /></div>
            <div><label className="label">Type</label><select name="type" value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="select">
              {types.map((t) => <option key={t} value={t} className="capitalize">{t}</option>)}
            </select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Serial Number</label><input name="serialNumber" value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} className="input" /></div>
            <div><label className="label">Status</label><select name="status" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="select">
              <option value="available">Available</option><option value="in_use">In Use</option>
              <option value="maintenance">Maintenance</option><option value="retired">Retired</option>
            </select></div>
          </div>
          <div><label className="label">Assign to Project</label><select name="projectId" value={form.projectId} onChange={(e) => setForm({ ...form, projectId: e.target.value })} className="select">
            <option value="">Not assigned</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select></div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Last Maintenance</label><input type="date" name="lastMaintenance" value={form.lastMaintenance} onChange={(e) => setForm({ ...form, lastMaintenance: e.target.value })} className="input" /></div>
            <div><label className="label">Next Maintenance</label><input type="date" name="nextMaintenance" value={form.nextMaintenance} onChange={(e) => setForm({ ...form, nextMaintenance: e.target.value })} className="input" /></div>
          </div>
          <div><label className="label">Notes</label><textarea rows={2} name="notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input" /></div>
        </div>
        <div className="modal-footer">
          <Link href="/equipment" className="btn-outline">Cancel</Link>
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Add Equipment'}</button>
        </div>
      </form>
    </div>
  );
}
