import React from 'react';
import { Calendar, MapPin, Users } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export const UpcomingEventsList: React.FC = () => {
  const { events, orders } = useApp();

  const upcomingApprovedEvents = events
    .filter(e => e.status === 'Approved')
    .slice(0, 4);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
      <div>
        <h3 className="text-base font-bold text-slate-900 tracking-tight">Upcoming Events</h3>
        <p className="text-xs text-slate-500 mt-0.5">Approved events nearing scheduled date</p>
      </div>

      <div className="space-y-3">
        {upcomingApprovedEvents.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">No upcoming approved events scheduled.</p>
        ) : (
          upcomingApprovedEvents.map(evt => {
            const regCount = orders.filter(
              o => o.eventId === evt.id && o.paymentStatus === 'paid'
            ).length;

            return (
              <div
                key={evt.id}
                className="p-3.5 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-200 transition-all flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 truncate">{evt.title}</h4>

                  <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-1">
                    <span className="flex items-center gap-1 font-mono text-slate-600">
                      <Calendar className="w-3 h-3 text-[#4F6BED]" />
                      <span>{new Date(evt.date).toLocaleDateString('en-US', { day: 'numeric', month: 'short' })}</span>
                    </span>
                    <span className="flex items-center gap-1 truncate max-w-[150px]">
                      <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                      <span className="truncate">{evt.venue}</span>
                    </span>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-indigo-50 text-[#4F6BED] font-mono font-bold text-xs">
                    <Users className="w-3 h-3" />
                    <span>{regCount}</span>
                  </span>
                  <span className="text-[10px] text-slate-400 block mt-0.5">attendees</span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
