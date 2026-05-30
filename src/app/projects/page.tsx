'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

interface Project {
  id: number;
  name: string;
  siteLocation: string;
  clientName: string | null;
  budget: number | null;
  status: string;
  startDate: string | null;
  endDate: string | null;
  stages: { total: number; completed: number };
}

const statusClasses: Record<string, string> = {
  planning: 'badge-planning',
  in_progress: 'badge-in_progress',
  completed: 'badge-completed',
  on_hold: 'badge-on_hold',
  cancelled: 'badge-cancelled',
};

const statusLabels: Record<string, string> = {
  planning: 'Planning',
  in_progress: 'In Progress',
  completed: 'Completed',
  on_hold: 'On Hold',
  cancelled: 'Cancelled',
};

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadProjects = () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter) params.set('status', statusFilter);
    if (search) params.set('search', search);

    fetch(`/api/projects?${params}`)
      .then((r) => r.json())
      .then((data) => {
        setProjects(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  };

  useEffect(() => {
    loadProjects();
  }, [statusFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    loadProjects();
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`Delete "${name}"? This will also remove all associated stages.`)) return;
    await fetch(`/api/projects/${id}`, { method: 'DELETE' });
    loadProjects();
  };

  const progress = (p: Project) => {
    if (p.stages.total === 0) return 0;
    return Math.round((p.stages.completed / p.stages.total) * 100);
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-surface-900">Projects</h1>
          <p className="text-surface-500 mt-1">Manage all construction projects</p>
        </div>
        <Link href="/projects/new" className="btn-primary">
          + New Project
        </Link>
      </div>

      <div className="card mb-6">
        <div className="card-body">
          <form onSubmit={handleSearch} className="flex gap-3">
            <input
              type="text"
              placeholder="Search projects..."
              className="input flex-1"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <select className="select w-44" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="">All Statuses</option>
              <option value="planning">Planning</option>
              <option value="in_progress">In Progress</option>
              <option value="on_hold">On Hold</option>
              <option value="completed">Completed</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <button type="submit" className="btn-primary">Search</button>
          </form>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
        </div>
      ) : projects.length === 0 ? (
        <div className="card">
          <div className="card-body text-center py-12">
            <p className="text-surface-400 text-lg mb-2">No projects found</p>
            <p className="text-surface-400 text-sm mb-4">Get started by creating your first project</p>
            <Link href="/projects/new" className="btn-primary">+ New Project</Link>
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {projects.map((p) => (
            <div key={p.id} className="card hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-lg font-semibold text-surface-900 truncate">{p.name}</h3>
                      <span className={statusClasses[p.status]}>{statusLabels[p.status]}</span>
                    </div>
                    <p className="text-sm text-surface-500 truncate">{p.siteLocation}</p>
                  </div>
                  <div className="flex items-center gap-2 ml-4 flex-shrink-0">
                    <Link href={`/projects/${p.id}`} className="btn-outline btn-sm">View</Link>
                    <button onClick={() => handleDelete(p.id, p.name)} className="btn-danger btn-sm">Delete</button>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-3 text-sm">
                  {p.clientName && (
                    <div>
                      <span className="text-surface-400">Client:</span>{' '}
                      <span className="font-medium text-surface-700">{p.clientName}</span>
                    </div>
                  )}
                  {p.budget && (
                    <div>
                      <span className="text-surface-400">Budget:</span>{' '}
                      <span className="font-medium text-surface-700">${p.budget.toLocaleString()}</span>
                    </div>
                  )}
                  {p.startDate && (
                    <div>
                      <span className="text-surface-400">Start:</span>{' '}
                      <span className="font-medium text-surface-700">{p.startDate}</span>
                    </div>
                  )}
                </div>

                <div>
                  <div className="flex justify-between text-xs text-surface-500 mb-1">
                    <span>Progress ({p.stages.completed}/{p.stages.total} stages)</span>
                    <span>{progress(p)}%</span>
                  </div>
                  <div className="w-full bg-surface-200 rounded-full h-2">
                    <div
                      className="bg-primary-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${progress(p)}%` }}
                    />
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
