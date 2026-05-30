'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Analytics {
  budgetStats: { id: number; name: string; budget: number; totalExpenses: number; expenseCount: number }[];
  staffWorkload: { id: number; name: string; role: string; activeCount: number }[];
  statusBreakdown: { status: string; count: number }[];
  categoryBreakdown: { category: string; total: number }[];
  equipmentStatus: { status: string; count: number }[];
  monthlyExpenses: { month: string; total: number }[];
}

const statusColors: Record<string, string> = {
  planning: '#eab308',
  in_progress: '#3b82f6',
  completed: '#22c55e',
  on_hold: '#f97316',
  cancelled: '#ef4444',
};

const chartColors = ['#3b82f6', '#22c55e', '#f97316', '#8b5cf6', '#ec4899', '#14b8a6'];

export default function AnalyticsPage() {
  const [data, setData] = useState<Analytics | null>(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/projects').then((r) => r.json()),
      fetch('/api/staff').then((r) => r.json()),
      fetch('/api/expenses').then((r) => r.json()),
      fetch('/api/equipment').then((r) => r.json()),
    ]).then(([projects, staff, expenses, equipment]) => {
      const budgetStats = projects.map((p: any) => ({
        id: p.id,
        name: p.name,
        budget: p.budget || 0,
        totalExpenses: 0,
        expenseCount: 0,
      }));

      const catTotals: Record<string, number> = {};
      for (const e of expenses) {
        catTotals[e.category] = (catTotals[e.category] || 0) + e.amount;
        const proj = budgetStats.find((b: any) => b.id === e.projectId);
        if (proj) {
          proj.totalExpenses += e.amount;
          proj.expenseCount += 1;
        }
      }
      const categoryBreakdown = Object.entries(catTotals).map(([category, total]) => ({ category, total: Math.round(total) }));

      const staffWorkload = staff.map((s: any) => ({ id: s.id, name: s.name, role: s.role, activeCount: s.activeTasks || 0 }));

      const statusCounts: Record<string, number> = {};
      for (const p of projects) {
        statusCounts[p.status] = (statusCounts[p.status] || 0) + 1;
      }
      const statusBreakdown = Object.entries(statusCounts).map(([status, count]) => ({ status, count }));

      const eqStatusCounts: Record<string, number> = {};
      for (const eq of equipment) {
        eqStatusCounts[eq.status] = (eqStatusCounts[eq.status] || 0) + 1;
      }
      const equipmentStatus = Object.entries(eqStatusCounts).map(([status, count]) => ({ status, count }));

      setData({ budgetStats, staffWorkload, statusBreakdown, categoryBreakdown, equipmentStatus, monthlyExpenses: [] });
    });
  }, []);

  if (!data) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600" />
      </div>
    );
  }

  const maxBudget = Math.max(...data.budgetStats.map((b) => b.budget), 1);
  const maxExpense = Math.max(...data.categoryBreakdown.map((c) => c.total), 1);
  const maxWorkload = Math.max(...data.staffWorkload.map((s) => s.activeCount), 1);
  const totalBudget = data.budgetStats.reduce((s, b) => s + b.budget, 0);
  const totalSpent = data.budgetStats.reduce((s, b) => s + b.totalExpenses, 0);

  const statusLabels: Record<string, string> = {
    planning: 'Planning', in_progress: 'In Progress', completed: 'Completed', on_hold: 'On Hold', cancelled: 'Cancelled',
    available: 'Available', in_use: 'In Use', maintenance: 'Maintenance', retired: 'Retired',
  };

  return (
    <div className="p-4 sm:p-8">
      <div className="mb-6 sm:mb-8">
        <h1 className="text-xl sm:text-2xl font-bold text-surface-900">Analytics & Reports</h1>
        <p className="text-surface-500 mt-1 text-sm sm:text-base">Budget, workload, and operations overview</p>
      </div>

      {/* Top summary */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 mb-6">
        <div className="card">
          <div className="p-4 sm:p-5">
            <p className="text-xs sm:text-sm text-surface-500 mb-1">Total Budget</p>
            <p className="text-lg sm:text-xl font-bold text-surface-900">${totalBudget.toLocaleString()}</p>
          </div>
        </div>
        <div className="card">
          <div className="p-4 sm:p-5">
            <p className="text-xs sm:text-sm text-surface-500 mb-1">Total Spent</p>
            <p className="text-lg sm:text-xl font-bold text-surface-900">${totalSpent.toLocaleString()}</p>
          </div>
        </div>
        <div className="card">
          <div className="p-4 sm:p-5">
            <p className="text-xs sm:text-sm text-surface-500 mb-1">Remaining</p>
            <p className="text-lg sm:text-xl font-bold text-green-600">${(totalBudget - totalSpent).toLocaleString()}</p>
          </div>
        </div>
        <div className="card">
          <div className="p-4 sm:p-5">
            <p className="text-xs sm:text-sm text-surface-500 mb-1">Projects</p>
            <p className="text-lg sm:text-xl font-bold text-surface-900">{data.budgetStats.length}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-6">
        {/* Budget vs Actual */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-sm sm:text-base">Budget vs Expenses by Project</h3>
          </div>
          <div className="card-body space-y-4">
            {data.budgetStats.map((b, i) => {
              const pct = b.budget > 0 ? (b.totalExpenses / b.budget) * 100 : 0;
              return (
                <div key={b.id}>
                  <div className="flex justify-between text-xs sm:text-sm mb-1">
                    <Link href={`/projects/${b.id}`} className="font-medium text-surface-800 hover:text-primary-600 truncate mr-2">
                      {b.name}
                    </Link>
                    <span className="text-surface-500 flex-shrink-0">
                      ${b.totalExpenses.toLocaleString()} / ${b.budget.toLocaleString()}
                    </span>
                  </div>
                  <div className="w-full bg-surface-200 rounded-full h-2.5 relative">
                    <div
                      className="h-2.5 rounded-full transition-all duration-500"
                      style={{ width: `${Math.min(pct, 100)}%`, backgroundColor: pct > 100 ? '#ef4444' : pct > 80 ? '#f97316' : chartColors[i % chartColors.length] }}
                    />
                  </div>
                  <p className="text-xs text-surface-400 mt-0.5">{b.expenseCount} expenses · {Math.round(pct)}% of budget</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Breakdown */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-sm sm:text-base">Expenses by Category</h3>
          </div>
          <div className="card-body">
            {data.categoryBreakdown.length === 0 ? (
              <p className="text-sm text-surface-400 text-center py-4">No expense data</p>
            ) : (
              <div className="space-y-4">
                {data.categoryBreakdown.sort((a, b) => b.total - a.total).map((c, i) => (
                  <div key={c.category}>
                    <div className="flex justify-between text-xs sm:text-sm mb-1">
                      <span className="font-medium text-surface-700 capitalize">{c.category}</span>
                      <span className="text-surface-500">${c.total.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-surface-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full"
                        style={{ width: `${(c.total / maxExpense) * 100}%`, backgroundColor: chartColors[i % chartColors.length] }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Staff Workload */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-sm sm:text-base">Staff Workload</h3>
          </div>
          <div className="card-body">
            {data.staffWorkload.length === 0 ? (
              <p className="text-sm text-surface-400 text-center py-4">No staff data</p>
            ) : (
              <div className="space-y-4">
                {data.staffWorkload.sort((a, b) => b.activeCount - a.activeCount).map((s, i) => (
                  <div key={s.id}>
                    <div className="flex justify-between text-xs sm:text-sm mb-1">
                      <span className="font-medium text-surface-700">{s.name}</span>
                      <span className="text-surface-500">{s.activeCount} active</span>
                    </div>
                    <div className="w-full bg-surface-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full"
                        style={{ width: `${(s.activeCount / maxWorkload) * 100}%`, backgroundColor: chartColors[i % chartColors.length] }}
                      />
                    </div>
                    <p className="text-xs text-surface-400 mt-0.5">{s.role}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Equipment Status */}
        <div className="card">
          <div className="card-header">
            <h3 className="font-semibold text-sm sm:text-base">Equipment Status</h3>
          </div>
          <div className="card-body">
            {data.equipmentStatus.length === 0 ? (
              <p className="text-sm text-surface-400 text-center py-4">No equipment data</p>
            ) : (
              <div className="space-y-4">
                {data.equipmentStatus.map((e, i) => (
                  <div key={e.status}>
                    <div className="flex justify-between text-xs sm:text-sm mb-1">
                      <span className="font-medium text-surface-700">{statusLabels[e.status] || e.status}</span>
                      <span className="text-surface-500">{e.count}</span>
                    </div>
                    <div className="w-full bg-surface-200 rounded-full h-2">
                      <div
                        className="h-2 rounded-full"
                        style={{ width: `${(e.count / Math.max(...data.equipmentStatus.map((x) => x.count), 1)) * 100}%`, backgroundColor: chartColors[i % chartColors.length] }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status Breakdown */}
      <div className="card mb-6">
        <div className="card-header">
          <h3 className="font-semibold text-sm sm:text-base">Project Status Overview</h3>
        </div>
        <div className="card-body">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 sm:gap-4">
            {data.statusBreakdown.map((s) => (
              <div key={s.status} className="text-center p-4 sm:p-5 bg-surface-50 rounded-xl border border-surface-200">
                <div className="w-3 h-3 rounded-full mx-auto mb-2" style={{ backgroundColor: statusColors[s.status] }} />
                <p className="text-lg sm:text-2xl font-bold text-surface-900">{s.count}</p>
                <p className="text-xs sm:text-sm text-surface-500">{statusLabels[s.status] || s.status}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
