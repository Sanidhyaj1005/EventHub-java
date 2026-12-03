import React from 'react';
import { useApp } from '../../context/AppContext';
import { Bell, CheckCheck, AlertTriangle, Calendar, Info } from 'lucide-react';

export const EventUpdatesView: React.FC = () => {
  const { currentUser, messages, orders, markMessageRead, addToast } = useApp();

  // Find events attendee has tickets for
  const attendeeEventIds = new Set(
    orders.filter(o => o.attendeeId === currentUser.id && o.paymentStatus === 'paid').map(o => o.eventId)
  );

  // Relevant updates
  const attendeeUpdates = messages.filter(
    m => attendeeEventIds.has(m.eventId) || attendeeEventIds.size === 0 // Show all if hasn't registered yet so they can inspect sample updates
  );

  const handleMarkAllRead = () => {
    attendeeUpdates.forEach(m => markMessageRead(m.id));
    addToast('info', 'Notifications Marked', 'All event updates marked as read.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Event Announcements & Updates</h1>
          <p className="text-xs text-slate-500 mt-1">
            ATT-8 & Section 5.3.3: In-app notices and broadcasts from event organizers for your registered summits.
          </p>
        </div>

        {attendeeUpdates.length > 0 && (
          <button
            type="button"
            onClick={handleMarkAllRead}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <CheckCheck className="w-3.5 h-3.5 text-indigo-600" />
            <span>Mark All as Read</span>
          </button>
        )}
      </div>

      <div className="space-y-3">
        {attendeeUpdates.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-xl border border-slate-200 space-y-2">
            <Bell className="w-8 h-8 text-slate-300 mx-auto" />
            <h3 className="text-sm font-semibold text-slate-800">No active event updates</h3>
            <p className="text-xs text-slate-500">
              When organizers broadcast schedule shifts, venue notes, or keynotes, they will appear here.
            </p>
          </div>
        ) : (
          attendeeUpdates.map(msg => {
            const isRead = msg.readBy.includes(currentUser.id);

            return (
              <div
                key={msg.id}
                onClick={() => !isRead && markMessageRead(msg.id)}
                className={`p-5 rounded-xl border transition-all ${
                  isRead
                    ? 'bg-white border-slate-200'
                    : 'bg-slate-50/70 border-slate-300 ring-1 ring-slate-900/10'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span className="font-semibold text-slate-800">{msg.eventTitle}</span>
                      <span>·</span>
                      <span>By {msg.senderName}</span>
                      <span>·</span>
                      <span className="font-mono tabular-nums">
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <span>{msg.subject}</span>
                      {msg.urgency === 'urgent' && (
                        <span className="px-1.5 py-0.2 bg-amber-100 text-amber-900 text-[10px] rounded font-semibold flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3 text-amber-700" />
                          <span>Urgent Notice</span>
                        </span>
                      )}
                    </h3>
                  </div>

                  {!isRead && (
                    <span className="w-2 h-2 rounded-full bg-indigo-600 shrink-0 mt-1" title="Unread notice" />
                  )}
                </div>

                <p className="text-xs text-slate-600 leading-relaxed mt-3 whitespace-pre-wrap">
                  {msg.content}
                </p>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
