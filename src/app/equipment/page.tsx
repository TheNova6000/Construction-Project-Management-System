'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface EquipmentItem {
  id: number;
  name: string;
  type: string;
  serialNumber: string | null;
  status: string;
  project: { id: number; name: string } | null;
  lastMaintenance: string | null;
  nextMaintenance: string | null;
}

const statusColors: Record<string, string> = {
  available: 'bg-green-100 text-green-800',
  in_use: 'bg-blue-100 text-blue-800',
  maintenance: 'bg-orange-100 text-orange-800',
  retired: 'bg-red-100 text-red-800',
};

const statusLabels: Record<string, string> = {
  available: 'Available',
  in_use: 'In Use',
  maintenance: 'Maintenance',
  retired: 'Retired',
};

export default function EquipmentPage() {
  const [equipment, setEquipment] = useState<EquipmentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');

  const load = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    fetch(`/api/equipment?${params}`)
      .then((r) => r.json())
      .then((data) => { setEquipment(data); setLoading(false); });
  };

  useEffect(() => { load(); }, [statusFilter]);

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete equipment "${name}"?`)) return;
    await fetch(`/api/equipment/${id}`, { method: 'DELETE' });
    load();
  };

  return (
    <div className="p-4 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 sm:mb-8">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-surface-900">Equipment</h1>
          <p className="text-surface-500 mt-1 text-sm sm:text-base">Track tools, vehicles, and machinery</p>
        </div>
        <div className="flex items-center gap-3">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="select w-36 text-sm">
            <option value="">All Status</option>
            <option value="available">Available</option>
            <option value="in_use">In Use</option>
            <option value="maintenance">Maintenance</option>
            <option value="retired">Retired</option>
          </select>
          <Link href="/equipment/new" className="btn-primary btn-sm">+ Add Equipment</Link>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      ) : equipment.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-12">
            <p className="text-surface-400 text-lg mb-2">No equipment found</p>
            <Link href="/equipment/new" className="btn-primary">+ Add Equipment</Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {equipment.map((eq) => (
            <div key={eq.id} className="card hover:shadow-md transition-shadow">
              <div className="p-4 sm:p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="min-w-0 mr-2">
                    <h3 className="font-semibold text-surface-900 truncate">{eq.name}</h3>
                    <p className="text-xs text-surface-500 capitalize">{eq.type}{eq.serialNumber ? ` · ${eq.serialNumber}` : ''}</p>
                  </div>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-medium whitespace-nowrap ${statusColors[eq.status]}`}>
                    {statusLabels[eq.status] || eq.status}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-surface-500 mb-4">
                  {eq.project && <span className="block">🔧 Assigned to: <span className="font-medium text-surface-700">{eq.project.name}</span></span>}
                  {eq.lastMaintenance && <span className="block">🔧 Last maintenance: {eq.lastMaintenance}</span>}
                  {eq.nextMaintenance && <span className="block">📅 Next maintenance: {eq.nextMaintenance}</span>}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-surface-100">
                  <div className="flex gap-1">
                    <button onClick={() => handleDelete(eq.id, eq.name)} className="btn-danger btn-sm text-xs">Remove</button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
