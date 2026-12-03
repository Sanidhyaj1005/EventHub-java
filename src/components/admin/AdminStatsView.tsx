import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Calendar,
  CheckCircle2,
  Clock,
  DollarSign,
  Users,
  Ticket,
  TrendingUp,
  ArrowUpRight,
  ShieldCheck,
} from 'lucide-react';

export const AdminStatsView: React.FC = () => {
  const { events, orders, users, setActiveTab } = useApp();

  const totalEvents = events.length;
  const approvedEvents = events.filter(e => e.status === 'Approved').length;
  const pendingEvents = events.filter(e => e.status === 'Pending').length;
  const rejectedEvents = events.filter(e => e.status === 'Rejected').length;

  const paidOrders = orders.filter(o => o.paymentStatus === 'paid');
  const totalTicketsSold = paidOrders.reduce((sum, o) => sum + o.quantity, 0);
  const totalGMV = paidOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const platformFee = totalGMV * 0.035; // 3.5% commission

  // Category breakdown
  const categoryCounts: Record<string, number> = {};
  events.forEach(e => {
    categoryCounts[e.category] = (categoryCounts[e.category] || 0) + 1;
  });

  return (
    <div className="space-y-6">
      {/* Welcome & Context Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Platform Administration Console</h1>
          <p className="text-xs text-slate-500 mt-1">
            Global governance, event approvals, ticket inventory metrics, and system audit logs.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {pendingEvents > 0 && (
            <button
              onClick={() => setActiveTab('approvals')}
              className="px-3.5 py-2 text-xs font-medium text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors flex items-center gap-1.5"
            >
              <Clock className="w-3.5 h-3.5 text-amber-600" />
              <span>{pendingEvents} Event{pendingEvents > 1 ? 's' : ''} Awaiting Review</span>
            </button>
          )}
          <button
            onClick={() => setActiveTab('users')}
            className="px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5"
          >
            <Users className="w-3.5 h-3.5" />
            <span>Manage Users</span>
          </button>
        </div>
      </div>

      {/* KPI Stat Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Gross Ticket Volume</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            ${totalGMV.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-1 text-xs text-slate-500 flex items-center gap-1">
            <span className="text-emerald-700 font-medium">Est. Platform Fee:</span>
            <span className="font-mono tabular-nums">${platformFee.toFixed(2)}</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Tickets Dispensed</span>
            <Ticket className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {totalTicketsSold}
          </div>
          <div className="mt-1 text-xs text-slate-500 flex items-center gap-1">
            <span>Across {paidOrders.length} completed transactions</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Approved Events</span>
            <CheckCircle2 className="w-4 h-4 text-teal-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {approvedEvents} <span className="text-sm font-normal text-slate-400">/ {totalEvents}</span>
          </div>
          <div className="mt-1 text-xs text-slate-500 flex items-center gap-1">
            <span>{pendingEvents} pending · {rejectedEvents} rejected</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Registered Accounts</span>
            <Users className="w-4 h-4 text-slate-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {users.length}
          </div>
          <div className="mt-1 text-xs text-slate-500 flex items-center gap-1">
            <span>{users.filter(u => u.role === 'organizer').length} organizers · {users.filter(u => u.role === 'attendee').length} attendees</span>
          </div>
        </div>
      </div>

      {/* Analytics Breakdown & System Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category distribution */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 lg:col-span-1 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">Events by Domain Category</h2>
          <div className="space-y-3">
            {Object.entries(categoryCounts).map(([cat, count]) => {
              const percentage = Math.round((count / totalEvents) * 100);
              return (
                <div key={cat} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{cat}</span>
                    <span className="text-slate-500 font-mono tabular-nums">{count} events ({percentage}%)</span>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-slate-800 rounded-full"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Public visibility rate</span>
            <span className="font-mono tabular-nums font-semibold text-slate-900">
              {Math.round((approvedEvents / (totalEvents || 1)) * 100)}%
            </span>
          </div>
        </div>

        {/* Ticket Volume by Event */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Live Inventory & Sales Pace</h2>
            <span className="text-xs text-slate-500 font-mono">Real-time sync</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500">
                  <th className="py-2.5 font-medium">Event</th>
                  <th className="py-2.5 font-medium">Organizer</th>
                  <th className="py-2.5 font-medium">Status</th>
                  <th className="py-2.5 font-medium text-right">Sold / Capacity</th>
                  <th className="py-2.5 font-medium text-right">Fill Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {events.slice(0, 5).map(evt => {
                  const totalCapacity = evt.ticketTiers.reduce((acc, t) => acc + t.quantity, 0);
                  const totalSold = evt.ticketTiers.reduce((acc, t) => acc + t.sold, 0);
                  const fill = totalCapacity > 0 ? Math.round((totalSold / totalCapacity) * 100) : 0;

                  return (
                    <tr key={evt.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-2.5 font-medium text-slate-900 truncate max-w-[180px]">
                        {evt.title}
                      </td>
                      <td className="py-2.5 text-slate-600 truncate max-w-[120px]">
                        {evt.organizerName}
                      </td>
                      <td className="py-2.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${
                          evt.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                          evt.status === 'Pending' ? 'bg-amber-50 text-amber-700' :
                          evt.status === 'Rejected' ? 'bg-rose-50 text-rose-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {evt.status}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums text-slate-700">
                        {totalSold} / {totalCapacity}
                      </td>
                      <td className="py-2.5 text-right font-mono tabular-nums font-semibold text-slate-900">
                        {fill}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
