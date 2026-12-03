import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Send,
  Users,
  CheckCircle2,
  Clock,
  AlertTriangle,
  Mail,
  MessageSquare,
} from 'lucide-react';

export const AttendeeCommunicationView: React.FC = () => {
  const { currentUser, events, orders, messages, sendMessageToAttendees, addToast } = useApp();

  const myEvents = events.filter(e => e.organizerId === currentUser.id);
  const [selectedEventId, setSelectedEventId] = useState<string>(myEvents[0]?.id || '');

  const activeEvent = myEvents.find(e => e.id === selectedEventId) || myEvents[0];

  // Registered attendees for active event
  const registeredOrders = orders.filter(
    o => o.eventId === activeEvent?.id && o.paymentStatus === 'paid'
  );
  const uniqueAttendeeIds = Array.from(new Set(registeredOrders.map(o => o.attendeeId)));

  // Messages sent for this event (ORG-10)
  const eventMessages = messages.filter(m => m.eventId === activeEvent?.id);

  // Composer state
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [urgency, setUrgency] = useState<'normal' | 'urgent'>('normal');
  const [lastDeliveredCount, setLastDeliveredCount] = useState<number | null>(null);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;

    if (!subject.trim() || !content.trim()) {
      addToast('error', 'Missing Content', 'Subject line and message body are required.');
      return;
    }

    if (uniqueAttendeeIds.length === 0) {
      addToast('info', 'No Registered Attendees', 'There are currently 0 registered attendees for this event.');
    }

    const res = sendMessageToAttendees(activeEvent.id, subject.trim(), content.trim(), urgency);
    if (res.success) {
      setLastDeliveredCount(res.recipientsCount);
      setSubject('');
      setContent('');
      setUrgency('normal');
      setTimeout(() => setLastDeliveredCount(null), 5000);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Attendee Communication Desk</h1>
          <p className="text-xs text-slate-500 mt-1">
            ORG-8 to ORG-10: Broadcast announcements and logistics updates to registered attendees.
          </p>
        </div>

        {lastDeliveredCount !== null && (
          <div className="flex items-center gap-2 px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-xs font-medium animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>ORG-9: Broadcast confirmed dispatched to {lastDeliveredCount} attendee(s).</span>
          </div>
        )}
      </div>

      {/* Event Selection Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <label className="text-xs font-medium text-slate-700 whitespace-nowrap">
          Target Event:
        </label>
        <select
          value={selectedEventId}
          onChange={e => setSelectedEventId(e.target.value)}
          className="w-full sm:w-auto text-xs font-medium px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
        >
          {myEvents.map(evt => (
            <option key={evt.id} value={evt.id}>
              {evt.title} ({evt.date})
            </option>
          ))}
        </select>
      </div>

      {!activeEvent ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">No events found. Please create an event first.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Message Composer */}
          <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <Send className="w-4 h-4 text-slate-700" />
                <h2 className="text-sm font-semibold text-slate-900">Compose Broadcast</h2>
              </div>
              <div className="flex items-center gap-1.5 text-xs text-slate-500">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                <span>
                  Reaching <strong className="text-slate-900 font-mono">{uniqueAttendeeIds.length}</strong> attendee{uniqueAttendeeIds.length === 1 ? '' : 's'}
                </span>
              </div>
            </div>

            <form onSubmit={handleSend} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Subject Line *</label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={e => setSubject(e.target.value)}
                  placeholder="e.g., Important Venue Parking & Registration Details"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Broadcast Priority</label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setUrgency('normal')}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-lg border text-center transition-colors ${
                      urgency === 'normal'
                        ? 'border-slate-900 bg-slate-900 text-white'
                        : 'border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    Standard Announcement
                  </button>
                  <button
                    type="button"
                    onClick={() => setUrgency('urgent')}
                    className={`flex-1 py-1.5 text-xs font-medium rounded-lg border text-center transition-colors flex items-center justify-center gap-1.5 ${
                      urgency === 'urgent'
                        ? 'border-amber-600 bg-amber-600 text-white'
                        : 'border-slate-200 text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5" />
                    <span>Urgent Notice</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Message Body *</label>
                <textarea
                  required
                  rows={5}
                  value={content}
                  onChange={e => setContent(e.target.value)}
                  placeholder="Provide instructions, check-in requirements, schedule shifts, or links for attendees..."
                  className="w-full text-xs p-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none leading-relaxed"
                />
              </div>

              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <span className="text-[11px] text-slate-400">
                  Dispatched via In-App Notification & Registered Email
                </span>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Broadcast</span>
                </button>
              </div>
            </form>
          </div>

          {/* Message History Thread (ORG-10) */}
          <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-slate-700" />
                <h2 className="text-sm font-semibold text-slate-900">Broadcast History</h2>
              </div>
              <span className="text-[11px] font-mono text-slate-500">
                {eventMessages.length} message{eventMessages.length === 1 ? '' : 's'} sent
              </span>
            </div>

            <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
              {eventMessages.length === 0 ? (
                <div className="py-8 text-center text-slate-400 text-xs">
                  No announcements dispatched yet for this event.
                </div>
              ) : (
                eventMessages.map(msg => (
                  <div key={msg.id} className="p-3.5 bg-slate-50 rounded-lg border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-slate-900 leading-snug">{msg.subject}</div>
                      {msg.urgency === 'urgent' && (
                        <span className="px-1.5 py-0.2 bg-amber-100 text-amber-800 rounded text-[10px] font-bold">
                          Urgent
                        </span>
                      )}
                    </div>

                    <p className="text-slate-600 text-xs leading-relaxed line-clamp-3">
                      {msg.content}
                    </p>

                    <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-500 font-mono">
                      <span>Delivered to {msg.recipientsCount} attendees</span>
                      <span>{new Date(msg.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
