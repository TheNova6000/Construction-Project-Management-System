'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewStaffPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    name: '',
    role: '',
    email: '',
    phone: '',
    specialization: '',
  });
  const [saving, setSaving] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.role) {
      alert('Name and role are required');
      return;
    }
    setSaving(true);
    try {
      const res = await fetch('/api/staff', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error);
      }
      router.push('/staff');
      router.refresh();
    } catch (err: any) {
      alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-8 max-w-lg">
      <div className="mb-8">
        <Link href="/staff" className="text-sm text-primary-600 hover:text-primary-700 mb-2 inline-block">
          &larr; Back to Staff
        </Link>
        <h1 className="text-2xl font-bold text-surface-900">Add Staff Member</h1>
        <p className="text-surface-500 mt-1">Add a new person to the team</p>
      </div>

      <form onSubmit={handleSubmit} className="card">
        <div className="card-body space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Name *</label>
              <input name="name" value={form.name} onChange={handleChange} className="input" required />
            </div>
            <div>
              <label className="label">Role *</label>
              <input name="role" value={form.role} onChange={handleChange} className="input" required placeholder="e.g. Site Engineer" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="label">Email</label>
              <input name="email" type="email" value={form.email} onChange={handleChange} className="input" />
            </div>
            <div>
              <label className="label">Phone</label>
              <input name="phone" value={form.phone} onChange={handleChange} className="input" />
            </div>
          </div>

          <div>
            <label className="label">Specialization</label>
            <input name="specialization" value={form.specialization} onChange={handleChange} className="input" placeholder="e.g. Structural Engineering" />
          </div>
        </div>

        <div className="modal-footer">
          <Link href="/staff" className="btn-outline">Cancel</Link>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Saving...' : 'Add Staff'}
          </button>
        </div>
      </form>
    </div>
  );
}
