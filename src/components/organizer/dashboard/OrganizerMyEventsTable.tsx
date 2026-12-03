import React, { useState } from 'react';
import {
  Search,
  Plus,
  Eye,
  Edit2,
  Trash2,
  Calendar,
  MapPin,
  Clock,
  Filter,
} from 'lucide-react';
import { OrganizerEventItem } from './OrganizerEventDetailsModal';

interface OrganizerMyEventsTableProps {
  events: OrganizerEventItem[];
  onCreateEvent: () => void;
  onViewEvent: (event: OrganizerEventItem) => void;
  onEditEvent: (event: OrganizerEventItem) => void;
  onDeleteEvent: (event: OrganizerEventItem) => void;
}

export const OrganizerMyEventsTable: React.FC<OrganizerMyEventsTableProps> = ({
  events,
  onCreateEvent,
  onViewEvent,
  onEditEvent,
  onDeleteEvent,
}) => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'All' | 'Upcoming' | 'Pending Approval' | 'Approved' | 'Rejected' | 'Completed'>('All');

  const filteredEvents = events.filter(evt => {
    const matchesSearch =
      evt.name.toLowerCase().includes(search.toLowerCase()) ||
      evt.venue.toLowerCase().includes(search.toLowerCase()) ||
      evt.category.toLowerCase().includes(search.toLowerCase());

    if (statusFilter === 'All') return matchesSearch;
    if (statusFilter === 'Upcoming') {
      return matchesSearch && evt.status === 'Approved';
    }
    return matchesSearch && evt.status === statusFilter;
  });

  const getStatusBadge = (status: OrganizerEventItem['status']) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
      case 'Pending Approval':
        return 'bg-amber-50 text-amber-700 border-amber-200/60';
      case 'Rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200/60';
      case 'Draft':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Completed':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200/60';
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
      {/* Title & Top Right CTA */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">My Events</h3>
          <p className="text-xs text-slate-500 mt-0.5">Create, manage and monitor your events.</p>
        </div>

        <button
          type="button"
          onClick={onCreateEvent}
          className="px-4 py-2 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>+ Create Event</span>
        </button>
      </div>

      {/* Filter Tabs and Search Bar */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-1">
        {/* Status filter tabs */}
        <div className="flex items-center gap-1 p-1 bg-slate-50 rounded-xl border border-slate-100 overflow-x-auto text-xs">
          {(['All', 'Upcoming', 'Pending Approval', 'Approved', 'Rejected', 'Completed'] as const).map(tab => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                statusFilter === tab
                  ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                  : 'text-slate-500 hover:text-slate-900'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search events..."
            className="w-full text-xs pl-8.5 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED]"
          />
        </div>
      </div>

      {/* Events Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-medium">
              <th className="py-3 px-3">Event</th>
              <th className="py-3 px-3">Date</th>
              <th className="py-3 px-3">Venue</th>
              <th className="py-3 px-3 text-right">Registrations</th>
              <th className="py-3 px-3 text-right">Tickets Sold</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {filteredEvents.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400">
                  No events found matching your criteria.
                </td>
              </tr>
            ) : (
              filteredEvents.map(evt => (
                <tr key={evt.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-3">
                    <div className="font-semibold text-slate-900 truncate max-w-[180px]">
                      {evt.name}
                    </div>
                    <div className="text-[10px] text-slate-400">{evt.category}</div>
                  </td>

                  <td className="py-3.5 px-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                    {evt.date}
                  </td>

                  <td className="py-3.5 px-3 text-slate-600 truncate max-w-[150px]">
                    {evt.venue}
                  </td>

                  <td className="py-3.5 px-3 text-right font-mono font-medium text-slate-800 tabular-nums">
                    {evt.registrations}
                  </td>

                  <td className="py-3.5 px-3 text-right font-mono font-medium text-slate-800 tabular-nums">
                    {evt.ticketsSold}
                  </td>

                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium border ${getStatusBadge(
                        evt.status
                      )}`}
                    >
                      {evt.status}
                    </span>
                  </td>

                  <td className="py-3.5 px-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onViewEvent(evt)}
                        className="p-1.5 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
                        title="View details"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEditEvent(evt)}
                        className="p-1.5 text-slate-500 hover:text-[#4F6BED] rounded-lg hover:bg-indigo-50 transition-colors"
                        title="Edit event"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteEvent(evt)}
                        className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                        title="Delete event"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
