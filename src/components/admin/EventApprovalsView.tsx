import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { EventItem, EventStatus } from '../../types';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  MapPin,
  User as UserIcon,
  Ticket,
  ChevronRight,
  Eye,
  Info,
} from 'lucide-react';

export const EventApprovalsView: React.FC = () => {
  const { events, approveEvent, rejectEvent, resubmitEvent } = useApp();
  const [filter, setFilter] = useState<'Pending' | 'Approved' | 'Rejected' | 'all'>('Pending');
  const [selectedEvent, setSelectedEvent] = useState<EventItem | null>(null);

  // Rejection modal state
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [eventToReject, setEventToReject] = useState<EventItem | null>(null);

  const filteredEvents = events.filter(e => {
    if (filter === 'all') return true;
    return e.status === filter;
  });

  const pendingCount = events.filter(e => e.status === 'Pending').length;

  const handleApprove = (id: string) => {
    approveEvent(id);
    if (selectedEvent?.id === id) {
      setSelectedEvent(prev => prev ? { ...prev, status: 'Approved' } : null);
    }
  };

  const handleOpenReject = (event: EventItem) => {
    setEventToReject(event);
    setRejectModalOpen(true);
  };

  const handleConfirmReject = (reason?: string) => {
    if (eventToReject) {
      rejectEvent(eventToReject.id, reason);
      if (selectedEvent?.id === eventToReject.id) {
        setSelectedEvent(prev => prev ? { ...prev, status: 'Rejected', rejectionReason: reason } : null);
      }
    }
    setRejectModalOpen(false);
    setEventToReject(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Event Approvals Queue</h1>
          <p className="text-xs text-slate-500 mt-1">
            Review submitted events before they are made public for registration and ticketing.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
          <button
            onClick={() => setFilter('Pending')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors flex items-center gap-1.5 ${
              filter === 'Pending'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>Pending Review</span>
            {pendingCount > 0 && (
              <span className="px-1.5 py-0.2 bg-amber-500 text-white rounded-full text-[10px] font-mono font-bold">
                {pendingCount}
              </span>
            )}
          </button>
          <button
            onClick={() => setFilter('Approved')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filter === 'Approved' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Approved
          </button>
          <button
            onClick={() => setFilter('Rejected')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filter === 'Rejected' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Rejected
          </button>
          <button
            onClick={() => setFilter('all')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
              filter === 'all' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            All Events
          </button>
        </div>
      </div>

      {/* Main Grid: List + Detail pane */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Event List */}
        <div className="lg:col-span-7 space-y-3">
          {filteredEvents.length === 0 ? (
            <div className="p-8 text-center bg-white rounded-xl border border-slate-200">
              <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-800">No events found in this view</p>
              <p className="text-xs text-slate-500 mt-1">
                {filter === 'Pending' ? 'All submitted events have been reviewed.' : 'Change filter to see other events.'}
              </p>
            </div>
          ) : (
            filteredEvents.map(evt => {
              const isSelected = selectedEvent?.id === evt.id;
              const totalCapacity = evt.ticketTiers.reduce((acc, t) => acc + t.quantity, 0);

              return (
                <div
                  key={evt.id}
                  onClick={() => setSelectedEvent(evt)}
                  className={`p-4 bg-white rounded-xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'border-slate-900 ring-1 ring-slate-900 shadow-xs'
                      : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                        <span>{evt.category}</span>
                        <span aria-hidden="true">·</span>
                        <span>{evt.date} at {evt.time}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono tabular-nums">{totalCapacity} seats</span>
                      </div>

                      <h3 className="text-sm font-semibold text-slate-900 truncate">{evt.title}</h3>

                      <div className="mt-2 flex items-center gap-4 text-xs text-slate-600">
                        <div className="flex items-center gap-1.5 truncate">
                          <UserIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{evt.organizerName}</span>
                        </div>
                        <div className="flex items-center gap-1.5 truncate">
                          <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{evt.venue}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col items-end gap-2 shrink-0">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${
                        evt.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                        evt.status === 'Pending' ? 'bg-amber-50 text-amber-700' :
                        evt.status === 'Rejected' ? 'bg-rose-50 text-rose-700' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {evt.status}
                      </span>

                      {evt.status === 'Pending' && (
                        <div className="flex items-center gap-1.5 mt-1" onClick={e => e.stopPropagation()}>
                          <button
                            type="button"
                            onClick={() => handleApprove(evt.id)}
                            className="p-1.5 text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors"
                            title="Approve Event"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleOpenReject(evt)}
                            className="p-1.5 text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors"
                            title="Reject Event"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Detail Inspection Pane */}
        <div className="lg:col-span-5">
          {selectedEvent ? (
            <div className="p-5 bg-white rounded-xl border border-slate-200 sticky top-20 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <span className="text-xs font-semibold text-slate-900 uppercase tracking-wider">
                  Event Inspection
                </span>
                <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${
                  selectedEvent.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' :
                  selectedEvent.status === 'Pending' ? 'bg-amber-50 text-amber-700' :
                  selectedEvent.status === 'Rejected' ? 'bg-rose-50 text-rose-700' :
                  'bg-slate-100 text-slate-700'
                }`}>
                  {selectedEvent.status}
                </span>
              </div>

              {selectedEvent.bannerUrl && (
                <div className="w-full h-36 rounded-lg overflow-hidden border border-slate-100 bg-slate-100">
                  <img
                    src={selectedEvent.bannerUrl}
                    alt={selectedEvent.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div>
                <h2 className="text-base font-bold text-slate-900">{selectedEvent.title}</h2>
                <p className="text-xs text-slate-500 mt-0.5">Category: {selectedEvent.category}</p>
              </div>

              <div className="space-y-2 text-xs text-slate-600 bg-slate-50 p-3 rounded-lg border border-slate-100">
                <div className="flex items-start gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                  <span>{selectedEvent.date} at {selectedEvent.time}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                  <span>{selectedEvent.venue} ({selectedEvent.address})</span>
                </div>
                <div className="flex items-start gap-2">
                  <UserIcon className="w-3.5 h-3.5 text-slate-500 mt-0.5 shrink-0" />
                  <span>Organizer: {selectedEvent.organizerName} ({selectedEvent.organizerEmail})</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-900 mb-1">Description</h4>
                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {selectedEvent.description}
                </p>
              </div>

              {selectedEvent.rejectionReason && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs">
                  <div className="font-semibold text-rose-900 flex items-center gap-1.5">
                    <Info className="w-3.5 h-3.5 text-rose-600" />
                    <span>Rejection Reason:</span>
                  </div>
                  <p className="text-rose-700 mt-1">{selectedEvent.rejectionReason}</p>
                </div>
              )}

              {/* Ticket Tiers Review */}
              <div>
                <h4 className="text-xs font-semibold text-slate-900 mb-2">Configured Ticket Tiers</h4>
                <div className="space-y-1.5">
                  {selectedEvent.ticketTiers.map(tier => (
                    <div
                      key={tier.id}
                      className="flex items-center justify-between p-2 bg-slate-50 rounded-lg border border-slate-100 text-xs"
                    >
                      <div>
                        <div className="font-medium text-slate-900">{tier.name}</div>
                        <div className="text-[11px] text-slate-500">{tier.quantity} seats allocation</div>
                      </div>
                      <div className="text-right font-mono font-semibold text-slate-900">
                        {tier.price === 0 ? 'FREE' : `$${tier.price.toFixed(2)}`}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                {selectedEvent.status === 'Pending' && (
                  <>
                    <button
                      type="button"
                      onClick={() => handleApprove(selectedEvent.id)}
                      className="flex-1 py-2 text-xs font-medium text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Approve & Publish</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenReject(selectedEvent)}
                      className="py-2 px-3 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors cursor-pointer"
                    >
                      Reject
                    </button>
                  </>
                )}
                {selectedEvent.status === 'Approved' && (
                  <button
                    type="button"
                    onClick={() => handleOpenReject(selectedEvent)}
                    className="w-full py-2 text-xs font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors"
                  >
                    Revoke Approval
                  </button>
                )}
                {selectedEvent.status === 'Rejected' && (
                  <button
                    type="button"
                    onClick={() => handleApprove(selectedEvent.id)}
                    className="w-full py-2 text-xs font-medium text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                  >
                    Re-approve Event
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="p-8 text-center bg-white rounded-xl border border-slate-200">
              <Eye className="w-8 h-8 text-slate-300 mx-auto mb-2" />
              <p className="text-sm font-medium text-slate-800">Select an event to inspect</p>
              <p className="text-xs text-slate-500 mt-1">
                Click any card in the queue to view complete details, venue, and ticketing.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Reject Modal */}
      <ConfirmModal
        isOpen={rejectModalOpen}
        title="Reject Event Submission"
        description={`Are you sure you want to reject "${eventToReject?.title}"? It will not be visible to attendees.`}
        confirmLabel="Confirm Rejection"
        cancelLabel="Cancel"
        isDestructive={true}
        withReasonInput={true}
        reasonPlaceholder="Specify rejection rationale (e.g. Missing venue safety permits, inappropriate content)..."
        onConfirm={handleConfirmReject}
        onCancel={() => { setRejectModalOpen(false); setEventToReject(null); }}
      />
    </div>
  );
};
