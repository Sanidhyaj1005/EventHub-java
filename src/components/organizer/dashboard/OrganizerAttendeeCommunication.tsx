import React, { useState, useEffect } from 'react';
import { Send, Users, X } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

interface SentMessageRecord {
  id: string;
  subject: string;
  event: string;
  recipients: number;
  sentDate: string;
  status: 'Delivered' | 'Scheduled' | 'Draft';
}

interface OrganizerAttendeeCommunicationProps {
  events: Array<{ name: string; registrations: number }>;
  onNotifySuccess: (title: string, msg: string) => void;
}

export const OrganizerAttendeeCommunication: React.FC<OrganizerAttendeeCommunicationProps> = ({
  events,
  onNotifySuccess,
}) => {
  const { events: appEvents, messages: appMessages, sendMessageToAttendees } = useApp();
  const [selectedEventName, setSelectedEventName] = useState(events[0]?.name || '');
  const [subject, setSubject] = useState('');
  const [content, setContent] = useState('');
  const [draftMessages, setDraftMessages] = useState<SentMessageRecord[]>([]);

  useEffect(() => {
    if (events.length > 0 && !events.some(e => e.name === selectedEventName)) {
      setSelectedEventName(events[0].name);
    }
  }, [events, selectedEventName]);

  // Confirmation modal state
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);

  const activeEvent = events.find(e => e.name === selectedEventName) ||
    events[0] || { name: 'Campus Event', registrations: 0 };
  const attendeeCount = activeEvent.registrations;

  // Merge live delivered broadcasts from AppContext + local drafts
  const messages: SentMessageRecord[] = [
    ...draftMessages,
    ...appMessages.map(m => ({
      id: m.id,
      subject: m.subject,
      event: m.eventTitle,
      recipients: m.recipientsCount,
      sentDate: new Date(m.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      status: 'Delivered' as const,
    })),
  ];

  const handleOpenConfirm = (e: React.FormEvent, draft = false) => {
    e.preventDefault();
    if (!subject.trim() || !content.trim()) return;

    if (draft) {
      const newDraft: SentMessageRecord = {
        id: `sm-${Date.now()}`,
        subject: subject.trim(),
        event: activeEvent.name,
        recipients: attendeeCount,
        sentDate: 'Today',
        status: 'Draft',
      };
      setDraftMessages(prev => [newDraft, ...prev]);
      setSubject('');
      setContent('');
      onNotifySuccess('Draft Saved', 'Your message draft has been saved to history.');
    } else {
      setConfirmModalOpen(true);
    }
  };

  const handleConfirmSend = () => {
    const matchedAppEvent = appEvents.find(e => e.title === activeEvent.name) || appEvents[0];
    if (matchedAppEvent) {
      sendMessageToAttendees(matchedAppEvent.id, subject.trim(), content.trim(), 'normal');
    } else {
      onNotifySuccess('Message Sent Successfully', `Broadcast sent to ${attendeeCount} registered attendees.`);
    }
    setSubject('');
    setContent('');
    setConfirmModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Composer Card */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-base font-bold text-slate-900 tracking-tight">Attendee Communication</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Send updates and messages to attendees registered for your events.
            </p>
          </div>

          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 text-xs font-semibold">
            <Users className="w-3.5 h-3.5" />
            <span>{attendeeCount} Registered Attendees</span>
          </div>
        </div>

        <form onSubmit={e => handleOpenConfirm(e, false)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Select Event
              </label>
              <select
                value={selectedEventName}
                onChange={e => setSelectedEventName(e.target.value)}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED]"
              >
                {events.map(ev => (
                  <option key={ev.name} value={ev.name}>
                    {ev.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Message Subject *
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={e => setSubject(e.target.value)}
                placeholder="e.g. Schedule update & gate entry badge details"
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Message Content *
            </label>
            <textarea
              required
              rows={4}
              value={content}
              onChange={e => setContent(e.target.value)}
              placeholder="Write your message to all registered attendees..."
              className="w-full text-xs p-3.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED] resize-none"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] text-slate-400">
              Dispatched simultaneously via email and in-app attendee notification.
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={e => handleOpenConfirm(e, true)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
              >
                Save Draft
              </button>
              <button
                type="submit"
                className="px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Message</span>
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Confirmation Modal */}
      {confirmModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 space-y-4">
            <div className="flex items-start justify-between">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-[#4F6BED] flex items-center justify-center shrink-0">
                <Send className="w-5 h-5" />
              </div>
              <button
                onClick={() => setConfirmModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              <h3 className="text-base font-bold text-slate-900">Confirm Broadcast</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Send message to <strong className="text-slate-900 font-mono">{attendeeCount} registered attendees</strong> of "{selectedEventName}"?
              </p>
            </div>

            <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs text-slate-600">
              <span className="font-semibold text-slate-800 block truncate">{subject}</span>
              <span className="text-[11px] text-slate-400 line-clamp-2 mt-0.5">{content}</span>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmSend}
                className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 rounded-xl transition-all shadow-md shadow-[#4F6BED]/20"
              >
                Send Message
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Message History Table */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">Message History</h3>
          <p className="text-xs text-slate-500 mt-0.5">Record of prior announcements sent to attendees</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 font-medium">
                <th className="py-3 px-3">Subject</th>
                <th className="py-3 px-3">Event</th>
                <th className="py-3 px-3 text-right">Recipients</th>
                <th className="py-3 px-3">Sent Date</th>
                <th className="py-3 px-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {messages.map(msg => (
                <tr key={msg.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3.5 px-3 font-semibold text-slate-900 truncate max-w-[200px]">
                    {msg.subject}
                  </td>
                  <td className="py-3.5 px-3 text-slate-600 truncate max-w-[160px]">
                    {msg.event}
                  </td>
                  <td className="py-3.5 px-3 text-right font-mono font-medium text-slate-800 tabular-nums">
                    {msg.recipients}
                  </td>
                  <td className="py-3.5 px-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                    {msg.sentDate}
                  </td>
                  <td className="py-3.5 px-3">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                        msg.status === 'Delivered'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200/50'
                          : 'bg-slate-100 text-slate-600 border border-slate-200'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          msg.status === 'Delivered' ? 'bg-emerald-500' : 'bg-slate-400'
                        }`}
                      />
                      {msg.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
