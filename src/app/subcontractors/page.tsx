'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Subcontractor {
  id: number;
  companyName: string;
  contactName: string | null;
  email: string | null;
  phone: string | null;
  trade: string | null;
  licenseNo: string | null;
  notes: string | null;
  stages: { id: number; stageName: string; project: { name: string } }[];
}

export default function SubcontractorsPage() {
  const [subs, setSubs] = useState<Subcontractor[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch('/api/subcontractors')
      .then((r) => r.json())
      .then((data) => { setSubs(data); setLoading(false); });
  };

  useEffect(() => { load(); }, []);

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Remove subcontractor "${name}"?`)) return;
    await fetch(`/api/subcontractors/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="p-4 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-surface-900">Subcontractors</h1>
          <p className="text-surface-500 mt-1 text-sm sm:text-base">Manage partnered companies</p>
        </div>
        <Link href="/subcontractors/new" className="btn-primary btn-sm">+ Add Subcontractor</Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      ) : subs.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-12">
            <p className="text-surface-400 text-lg mb-2">No subcontractors yet</p>
            <Link href="/subcontractors/new" className="btn-primary">+ Add Subcontractor</Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {subs.map((sub) => (
            <div key={sub.id} className="card hover:shadow-md transition-shadow">
              <div className="p-4 sm:p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0 mr-2">
                    <h3 className="font-semibold text-surface-900 truncate">{sub.companyName}</h3>
                    {sub.trade && <p className="text-xs text-surface-500 capitalize">{sub.trade}</p>}
                  </div>
                  {sub.licenseNo && <span className="badge bg-surface-100 text-surface-600 text-xs flex-shrink-0">{sub.licenseNo}</span>}
                </div>

                <div className="space-y-1.5 text-xs text-surface-500 mb-3">
                  {sub.contactName && <span className="block">👤 {sub.contactName}</span>}
                  {sub.email && <span className="block">📧 {sub.email}</span>}
                  {sub.phone && <span className="block">📞 {sub.phone}</span>}
                </div>

                {sub.stages.length > 0 && (
                  <div className="pt-3 border-t border-surface-100">
                    <p className="text-xs text-surface-400 mb-1">Recent stages:</p>
                    {sub.stages.slice(0, 3).map((st) => (
                      <p key={st.id} className="text-xs text-surface-600 truncate">· {st.stageName} ({st.project.name})</p>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between pt-3 mt-2 border-t border-surface-100">
                  <span className="text-xs text-surface-400">{sub.stages.length} stage{sub.stages.length !== 1 ? 's' : ''}</span>
                  <button onClick={() => handleDelete(sub.id, sub.companyName)} className="btn-danger btn-sm text-xs">Remove</button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
