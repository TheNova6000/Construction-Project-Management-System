'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function NewSubcontractorPage() {
  const router = useRouter();
  const [form, setForm] = useState({
    companyName: '', contactName: '', email: '', phone: '',
    trade: '', licenseNo: '', notes: '',
  });
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.companyName) { alert('Company name is required'); return; }
    setSaving(true);
    try {
      const res = await fetch('/api/subcontractors', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.error); }
      router.push('/subcontractors');
      router.refresh();
    } catch (err: any) { alert(err.message); }
    finally { setSaving(false); }
  };

  const trades = ['Electrical', 'Plumbing', 'Roofing', 'HVAC', 'Masonry', 'Carpentry', 'Painting', 'Landscaping', 'Concrete', 'Steel', 'Other'];

  return (
    <div className="p-4 sm:p-8 max-w-lg">
      <div className="mb-8">
        <Link href="/subcontractors" className="text-sm text-primary-600 hover:text-primary-700 mb-2 inline-block">&larr; Back to Subcontractors</Link>
        <h1 className="text-xl sm:text-2xl font-bold text-surface-900">Add Subcontractor</h1>
        <p className="text-surface-500 mt-1 text-sm">Register a new partner company</p>
      </div>
      <form onSubmit={handleSubmit} className="card">
        <div className="card-body space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Company Name *</label><input name="companyName" value={form.companyName} onChange={(e) => setForm({ ...form, companyName: e.target.value })} className="input" required /></div>
            <div><label className="label">Trade</label><select name="trade" value={form.trade} onChange={(e) => setForm({ ...form, trade: e.target.value })} className="select">
              <option value="">Select...</option>
              {trades.map((t) => <option key={t} value={t.toLowerCase()}>{t}</option>)}
            </select></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Contact Name</label><input name="contactName" value={form.contactName} onChange={(e) => setForm({ ...form, contactName: e.target.value })} className="input" /></div>
            <div><label className="label">License No</label><input name="licenseNo" value={form.licenseNo} onChange={(e) => setForm({ ...form, licenseNo: e.target.value })} className="input" /></div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div><label className="label">Email</label><input type="email" name="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input" /></div>
            <div><label className="label">Phone</label><input name="phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="input" /></div>
          </div>
          <div><label className="label">Notes</label><textarea rows={2} name="notes" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className="input" /></div>
        </div>
        <div className="modal-footer">
          <Link href="/subcontractors" className="btn-outline">Cancel</Link>
          <button type="submit" className="btn-primary" disabled={saving}>{saving ? 'Saving...' : 'Add Subcontractor'}</button>
        </div>
      </form>
    </div>
  );
}
