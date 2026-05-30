'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface StaffMember {
  id: number;
  name: string;
  role: string;
  email: string | null;
  phone: string | null;
  specialization: string | null;
  activeTasks: number;
}

export default function StaffPage() {
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [loading, setLoading] = useState(true);

  const loadStaff = () => {
    setLoading(true);
    fetch('/api/staff')
      .then((r) => r.json())
      .then((data) => {
        setStaff(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadStaff();
  }, []);

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Remove ${name} from staff?`)) return;
    await fetch(`/api/staff/${id}`, { method: 'DELETE' });
    loadStaff();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Staff</h1>
          <p className="text-surface-500 mt-1">Manage project personnel</p>
        </div>
        <Link href="/staff/new" className="btn-primary">
          + Add Staff
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      ) : staff.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-12">
            <p className="text-surface-400 text-lg mb-2">No staff members yet</p>
            <p className="text-surface-400 text-sm mb-4">Add your first team member</p>
            <Link href="/staff/new" className="btn-primary">+ Add Staff</Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {staff.map((person) => (
            <div key={person.id} className="card hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 rounded-full bg-primary-100 text-primary-700 flex items-center justify-center text-lg font-bold flex-shrink-0">
                    {person.name.charAt(0)}
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-surface-900 truncate">{person.name}</h3>
                    <p className="text-sm text-surface-500">{person.role}</p>
                  </div>
                </div>

                <div className="space-y-2 text-sm mb-4">
                  {person.specialization && (
                    <div className="flex items-center gap-2">
                      <span className="text-surface-400">🔧</span>
                      <span className="text-surface-600">{person.specialization}</span>
                    </div>
                  )}
                  {person.email && (
                    <div className="flex items-center gap-2">
                      <span className="text-surface-400">📧</span>
                      <span className="text-surface-600 truncate">{person.email}</span>
                    </div>
                  )}
                  {person.phone && (
                    <div className="flex items-center gap-2">
                      <span className="text-surface-400">📞</span>
                      <span className="text-surface-600">{person.phone}</span>
                    </div>
                  )}
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-surface-100">
                  <span className="text-sm text-surface-500">
                    <span className="font-medium text-surface-700">{person.activeTasks}</span> active task{person.activeTasks !== 1 ? 's' : ''}
                  </span>
                  <button onClick={() => handleDelete(person.id, person.name)} className="btn-danger btn-sm">
                    Remove
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
