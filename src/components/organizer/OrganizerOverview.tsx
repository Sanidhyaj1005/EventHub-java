import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  Calendar,
  Ticket,
  DollarSign,
  Users,
  PlusCircle,
  Clock,
  ArrowRight,
  Send,
  AlertCircle,
} from 'lucide-react';

export const OrganizerOverview: React.FC = () => {
  const { currentUser, events, orders, setActiveTab } = useApp();

  // Filter events belonging to current organizer
  const myEvents = events.filter(e => e.organizerId === currentUser.id);

  // Filter orders for my events
  const myEventIds = new Set(myEvents.map(e => e.id));
  const myOrders = orders.filter(o => myEventIds.has(o.eventId) && o.paymentStatus === 'paid');

  const totalSold = myOrders.reduce((sum, o) => sum + o.quantity, 0);
  const totalRevenue = myOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const activeEventsCount = myEvents.filter(e => e.status === 'Approved').length;
  const pendingCount = myEvents.filter(e => e.status === 'Pending').length;
  const rejectedCount = myEvents.filter(e => e.status === 'Rejected').length;

  // Upcoming events
  const upcomingEvents = myEvents
    .filter(e => e.status === 'Approved' && new Date(e.date) >= new Date())
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Organizer Control Center</h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage your schedule, track ticket distributions, check in guests, and message registered attendees.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveTab('events')}
            className="px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Create New Event</span>
          </button>
        </div>
      </div>

      {/* Rejection Alert Banner if any rejected events */}
      {rejectedCount > 0 && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-xl flex items-start justify-between gap-3 text-xs text-rose-900">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-600 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">
                {rejectedCount} event submission{rejectedCount > 1 ? 's require' : ' requires'} attention
              </p>
              <p className="text-rose-700 mt-0.5">
                The administrator provided feedback on rejected proposals. Review comments and resubmit.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('events')}
            className="font-semibold underline hover:text-rose-950 shrink-0"
          >
            View Submissions
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-4 bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Ticket Sales Revenue</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            ${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            <span>Across all active ticket tiers</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Confirmed Attendees</span>
            <Users className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {totalSold}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            <span>{myOrders.length} confirmed orders</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Approved & Live</span>
            <Calendar className="w-4 h-4 text-teal-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {activeEventsCount}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            <span>{myEvents.length} total events managed</span>
          </div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>In Admin Review</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {pendingCount}
          </div>
          <div className="mt-1 text-xs text-slate-500">
            <span>Pending admin verification</span>
          </div>
        </div>
      </div>

      {/* Upcoming Events Schedule & Quick Broadcast Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-5 bg-white rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">Upcoming Events & Milestones</h2>
            <button
              onClick={() => setActiveTab('events')}
              className="text-xs font-medium text-indigo-600 hover:text-indigo-800 flex items-center gap-1"
            >
              <span>Manage all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {upcomingEvents.length === 0 ? (
              <div className="py-6 text-center text-slate-400 text-xs">
                No upcoming events scheduled. Create one to get started.
              </div>
            ) : (
              upcomingEvents.map(evt => {
                const totalCap = evt.ticketTiers.reduce((acc, t) => acc + t.quantity, 0);
                const totalSld = evt.ticketTiers.reduce((acc, t) => acc + t.sold, 0);
                const pct = totalCap > 0 ? Math.round((totalSld / totalCap) * 100) : 0;

                return (
                  <div key={evt.id} className="py-3 flex items-center justify-between gap-4">
                    <div className="min-w-0">
                      <div className="text-xs text-slate-500 flex items-center gap-2">
                        <span>{evt.category}</span>
                        <span>·</span>
                        <span className="font-mono">{evt.date}</span>
                      </div>
                      <div className="text-sm font-semibold text-slate-900 truncate mt-0.5">{evt.title}</div>
                      <div className="text-xs text-slate-500 truncate mt-0.5">{evt.venue}</div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-xs font-mono tabular-nums text-slate-700">
                        {totalSld} / {totalCap} sold
                      </div>
                      <div className="w-24 h-1.5 bg-slate-100 rounded-full mt-1.5 overflow-hidden">
                        <div
                          className="h-full bg-slate-800 rounded-full"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quick Actions Column */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-4">
          <h2 className="text-sm font-semibold text-slate-900">Organizer Toolkit</h2>

          <div className="space-y-2">
            <button
              onClick={() => setActiveTab('events')}
              className="w-full p-3 text-left border border-slate-200 rounded-lg hover:border-slate-300 transition-colors flex items-center justify-between text-xs"
            >
              <div>
                <div className="font-semibold text-slate-900">Create / Edit Event</div>
                <div className="text-slate-500 text-[11px]">Draft events & submit for review</div>
              </div>
              <Calendar className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => setActiveTab('tickets')}
              className="w-full p-3 text-left border border-slate-200 rounded-lg hover:border-slate-300 transition-colors flex items-center justify-between text-xs"
            >
              <div>
                <div className="font-semibold text-slate-900">Manage Ticket Tiers</div>
                <div className="text-slate-500 text-[11px]">Free passes, VIP & live QR scanner</div>
              </div>
              <Ticket className="w-4 h-4 text-slate-400" />
            </button>

            <button
              onClick={() => setActiveTab('messages')}
              className="w-full p-3 text-left border border-slate-200 rounded-lg hover:border-slate-300 transition-colors flex items-center justify-between text-xs"
            >
              <div>
                <div className="font-semibold text-slate-900">Broadcast Announcement</div>
                <div className="text-slate-500 text-[11px]">Email & in-app updates to attendees</div>
              </div>
              <Send className="w-4 h-4 text-slate-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
