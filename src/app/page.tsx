'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Dashboard {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  totalStaff: number;
  totalStages: number;
  completedStages: number;
  totalExpenses: number;
  totalEquipment: number;
  totalSubcontractors: number;
  upcomingDeadlines: { id: number; stageName: string; deadline: string; project: { name: string } }[];
  statusBreakdown: { status: string; count: number }[];
  recentActivity: { id: number; action: string; entity: string; details: string; createdAt: string }[];
}

const statusColors: Record<string, string> = {
  planning: 'bg-yellow-500',
  in_progress: 'bg-blue-500',
  completed: 'bg-green-500',
  on_hold: 'bg-orange-500',
  cancelled: 'bg-red-500',
};

const statusLabels: Record<string, string> = {
  planning: 'Planning',
  in_progress: 'In Progress',
  completed: 'Completed',
  on_hold: 'On Hold',
  cancelled: 'Cancelled',
};

const actionIcons: Record<string, string> = {
  created: '🟢',
  updated: '🔵',
  deleted: '🔴',
};

export default function DashboardPage() {
  const [data, setData] = useState<Dashboard | null>(null);

  useEffect(() => {
    fetch('/api/dashboard')
      .then((r) => r.json())
      .then(setData);
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  const stats = [
    { label: 'Total Projects', value: data.totalProjects, color: 'bg-blue-500', link: '/projects' },
    { label: 'Active Projects', value: data.activeProjects, color: 'bg-green-500', link: '/projects?status=in_progress' },
    { label: 'Completed', value: data.completedProjects, color: 'bg-emerald-500', link: '/projects?status=completed' },
    { label: 'Staff', value: data.totalStaff, color: 'bg-purple-500', link: '/staff' },
    { label: 'Equipment', value: data.totalEquipment, color: 'bg-orange-500', link: '/equipment' },
    { label: 'Subcontractors', value: data.totalSubcontractors, color: 'bg-teal-500', link: '/subcontractors' },
  ];

  const progress = data.totalStages > 0 ? Math.round((data.completedStages / data.totalStages) * 100) : 0;

  return (
    <div className="p-4 sm:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-surface-900">Dashboard</h1>
        <p className="text-surface-500 mt-1 text-sm sm:text-base">Overview of all construction operations</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4 mb-6 sm:mb-8">
        {stats.map((stat) => (
          <Link key={stat.label} href={stat.link} className="card hover:shadow-md transition-shadow">
            <div className="p-4 sm:p-5">
              <div className="flex items-center justify-between mb-2 sm:mb-3">
                <span className="text-xs sm:text-sm font-medium text-surface-500">{stat.label}</span>
                <span className={`w-2.5 h-2.5 sm:w-3 sm:h-3 rounded-full ${stat.color}`} />
              </div>
              <p className="text-xl sm:text-2xl font-bold text-surface-900">{stat.value}</p>
            </div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6 mb-6">
        {/* Status Breakdown */}
        <div className="card lg:col-span-1">
          <div className="card-header">
            <h3 className="font-semibold text-sm sm:text-base">Project Status</h3>
          </div>
          <div className="card-body">
            <div className="space-y-3 sm:space-y-4">
              {data.statusBreakdown.map((s) => {
                const pct = data.totalProjects > 0 ? (s.count / data.totalProjects) * 100 : 0;
                return (
                  <div key={s.status}>
                    <div className="flex justify-between text-xs sm:text-sm mb-1">
                      <span className="font-medium text-surface-700">{statusLabels[s.status] || s.status}</span>
                      <span className="text-surface-500">{s.count}</span>
                    </div>
                    <div className="w-full bg-surface-200 rounded-full h-2">
                      <div className={`h-2 rounded-full transition-all duration-500 ${statusColors[s.status]}`} style={{ width: `${pct}%` }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Upcoming Deadlines */}
        <div className="card lg:col-span-1">
          <div className="card-header">
            <h3 className="font-semibold text-sm sm:text-base">Upcoming Deadlines</h3>
          </div>
          <div className="card-body">
            {data.upcomingDeadlines.length === 0 ? (
              <p className="text-sm text-surface-400 text-center py-4">No upcoming deadlines</p>
            ) : (
              <ul className="divide-y divide-surface-100">
                {data.upcomingDeadlines.map((d) => (
                  <li key={d.id} className="py-2.5 sm:py-3 flex items-center justify-between">
                    <div className="min-w-0 mr-2">
                      <p className="text-sm font-medium text-surface-900 truncate">{d.stageName}</p>
                      <p className="text-xs text-surface-500 truncate">{d.project.name}</p>
                    </div>
                    <span className="text-xs sm:text-sm text-surface-600 font-medium flex-shrink-0">{d.deadline}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        {/* Stage Progress */}
        <div className="card lg:col-span-1">
          <div className="card-header">
            <h3 className="font-semibold text-sm sm:text-base">Stage Progress</h3>
          </div>
          <div className="card-body flex flex-col items-center justify-center">
            <div className="relative w-24 h-24 sm:w-32 sm:h-32 mb-3">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e2e8f0" strokeWidth="3" />
                <circle
                  cx="18" cy="18" r="15.5" fill="none" stroke="#3b82f6" strokeWidth="3"
                  strokeDasharray={`${progress * 1.01} ${100 - progress * 1.01}`}
                  strokeLinecap="round"
                />
              </svg>
              <span className="absolute inset-0 flex items-center justify-center text-xl sm:text-2xl font-bold text-surface-700">
                {progress}%
              </span>
            </div>
            <p className="text-xs sm:text-sm text-surface-500">
              {data.completedStages} / {data.totalStages} stages done
            </p>
            <div className="flex items-center gap-4 mt-3 text-xs sm:text-sm text-surface-500">
              <span>💰 {data.totalExpenses} expenses</span>
              <span>🔧 {data.totalEquipment} equipment</span>
              <span>🤝 {data.totalSubcontractors} subs</span>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="flex flex-wrap gap-2 sm:gap-3 mb-6">
        <Link href="/projects/new" className="btn-primary btn-sm">+ New Project</Link>
        <Link href="/analytics" className="btn-outline btn-sm">📈 View Analytics</Link>
        <Link href="/equipment/new" className="btn-outline btn-sm">+ Add Equipment</Link>
        <Link href="/subcontractors/new" className="btn-outline btn-sm">+ Add Subcontractor</Link>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <div className="card-header">
          <h3 className="font-semibold text-sm sm:text-base">Recent Activity</h3>
        </div>
        <div className="card-body">
          {data.recentActivity.length === 0 ? (
            <p className="text-sm text-surface-400 text-center py-4">No activity yet</p>
          ) : (
            <div className="divide-y divide-surface-100">
              {data.recentActivity.map((a) => (
                <div key={a.id} className="py-2.5 sm:py-3 flex items-start gap-3">
                  <span className="text-base sm:text-lg mt-0.5">{actionIcons[a.action] || '📌'}</span>
                  <div className="min-w-0">
                    <p className="text-sm text-surface-800 truncate">{a.details}</p>
                    <p className="text-xs text-surface-400 mt-0.5">
                      {a.entity} · {new Date(a.createdAt).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
