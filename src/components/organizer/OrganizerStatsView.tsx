import React from 'react';
import { useApp } from '../../context/AppContext';
import {
  DollarSign,
  Ticket,
  Users,
  Download,
  Calendar,
  TrendingUp,
} from 'lucide-react';

export const OrganizerStatsView: React.FC = () => {
  const { currentUser, events, orders, addToast } = useApp();

  const myEvents = events.filter(e => e.organizerId === currentUser.id);
  const myEventIds = new Set(myEvents.map(e => e.id));
  const myOrders = orders.filter(o => myEventIds.has(o.eventId) && o.paymentStatus === 'paid');

  const totalRevenue = myOrders.reduce((sum, o) => sum + o.totalAmount, 0);
  const totalTickets = myOrders.reduce((sum, o) => sum + o.quantity, 0);

  const handleExportCSV = (eventId?: string) => {
    const targetOrders = eventId ? myOrders.filter(o => o.eventId === eventId) : myOrders;
    if (targetOrders.length === 0) {
      addToast('info', 'No Data', 'No attendee orders to export.');
      return;
    }

    const headers = ['Order ID', 'Event Title', 'Attendee Name', 'Attendee Email', 'Ticket Tier', 'Quantity', 'Amount', 'Date', 'Ticket Code', 'Checked In'];
    const rows = targetOrders.map(o => [
      o.id,
      `"${o.eventTitle.replace(/"/g, '""')}"`,
      `"${o.attendeeName.replace(/"/g, '""')}"`,
      o.attendeeEmail,
      `"${o.ticketTierName.replace(/"/g, '""')}"`,
      o.quantity,
      o.totalAmount,
      o.createdAt,
      o.ticketCode,
      o.checkedIn ? 'Yes' : 'No',
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `attendee_roster_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    addToast('success', 'Roster Exported', `Generated CSV with ${targetOrders.length} registrations.`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Sales Analytics & Attendee Roster</h1>
          <p className="text-xs text-slate-500 mt-1">
            Track performance metrics, ticket tier conversion rates, and export attendee data rosters.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleExportCSV()}
          className="px-3.5 py-2 text-xs font-medium text-slate-800 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Complete Roster (CSV)</span>
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 bg-white rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500 flex items-center justify-between">
            <span>Total Gross Sales</span>
            <DollarSign className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            ${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-xs text-slate-500 mt-1">Across all events</div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500 flex items-center justify-between">
            <span>Total Tickets Dispensed</span>
            <Ticket className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            {totalTickets}
          </div>
          <div className="text-xs text-slate-500 mt-1">{myOrders.length} transactions</div>
        </div>

        <div className="p-4 bg-white rounded-xl border border-slate-200">
          <div className="text-xs text-slate-500 flex items-center justify-between">
            <span>Average Order Value</span>
            <TrendingUp className="w-4 h-4 text-teal-600" />
          </div>
          <div className="mt-2 text-2xl font-bold text-slate-900 font-mono tabular-nums">
            ${myOrders.length > 0 ? (totalRevenue / myOrders.length).toFixed(2) : '0.00'}
          </div>
          <div className="text-xs text-slate-500 mt-1">Per checkout session</div>
        </div>
      </div>

      {/* Per Event Breakdown */}
      <div className="space-y-4">
        <h2 className="text-sm font-semibold text-slate-900">Performance Breakdown by Event</h2>

        <div className="grid grid-cols-1 gap-4">
          {myEvents.map(evt => {
            const eventOrders = myOrders.filter(o => o.eventId === evt.id);
            const eventRevenue = eventOrders.reduce((sum, o) => sum + o.totalAmount, 0);
            const eventTickets = eventOrders.reduce((sum, o) => sum + o.quantity, 0);
            const totalCapacity = evt.ticketTiers.reduce((acc, t) => acc + t.quantity, 0);

            return (
              <div key={evt.id} className="bg-white p-5 rounded-xl border border-slate-200 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-3 border-b border-slate-100">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{evt.title}</h3>
                    <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>{evt.category}</span>
                      <span>·</span>
                      <span className="font-mono">{evt.date}</span>
                      <span>·</span>
                      <span>{evt.venue}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <div className="text-xs text-slate-500">Gross Sales</div>
                      <div className="text-sm font-bold font-mono tabular-nums text-slate-900">
                        ${eventRevenue.toFixed(2)}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleExportCSV(evt.id)}
                      className="px-2.5 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      <Download className="w-3 h-3" />
                      <span>CSV</span>
                    </button>
                  </div>
                </div>

                {/* Tier stats list */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {evt.ticketTiers.map(tier => {
                    const pct = tier.quantity > 0 ? Math.round((tier.sold / tier.quantity) * 100) : 0;
                    return (
                      <div key={tier.id} className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs">
                        <div className="flex items-center justify-between font-medium text-slate-900">
                          <span>{tier.name}</span>
                          <span className="font-mono">{tier.price === 0 ? 'FREE' : `$${tier.price}`}</span>
                        </div>
                        <div className="mt-2 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                          <span>{tier.sold} / {tier.quantity} sold</span>
                          <span>{pct}%</span>
                        </div>
                        <div className="mt-1 w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-slate-800 rounded-full"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
