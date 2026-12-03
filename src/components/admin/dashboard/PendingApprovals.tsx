import React from 'react';
import { ShieldCheck, CheckCircle2, XCircle, Clock } from 'lucide-react';
import { PendingEventData } from './EventDetailsModal';

interface PendingApprovalsProps {
  events: PendingEventData[];
  onView: (event: PendingEventData) => void;
  onApprove: (id: string) => void;
  onReject: (event: PendingEventData) => void;
}

export const PendingApprovals: React.FC<PendingApprovalsProps> = ({
  events,
  onView,
  onApprove,
  onReject,
}) => {
  const pendingEvents = events.filter(e => e.status === 'Pending');

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-bold text-slate-900 tracking-tight">
              Pending Event Approvals
            </h3>
            <span className="px-2.5 py-0.5 text-[11px] font-bold font-mono rounded-full bg-amber-50 text-amber-800 border border-amber-200/70">
              {pendingEvents.length} Pending Approval
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Verify organizer identity, Faculty NOC permits, and venue clearance before publishing to Galgotias University students.
          </p>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-medium">
              <th className="py-3 px-3">Event &amp; NOC ID</th>
              <th className="py-3 px-3">Organizer / Club</th>
              <th className="py-3 px-3">Date</th>
              <th className="py-3 px-3">Campus Venue</th>
              <th className="py-3 px-3 text-right">Seats</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {pendingEvents.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400">
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    <Clock className="w-5 h-5 text-slate-300" />
                    <span>All submitted campus events have been reviewed.</span>
                  </div>
                </td>
              </tr>
            ) : (
              pendingEvents.map(evt => (
                <tr key={evt.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-3 px-3 max-w-[220px]">
                    <div className="font-semibold text-slate-900 truncate">{evt.name}</div>
                    {evt.verification?.nocReferenceId && (
                      <div className="text-[10px] font-mono text-[#B54723] font-semibold mt-0.5">
                        {evt.verification.nocReferenceId}
                      </div>
                    )}
                  </td>

                  <td className="py-3 px-3 text-slate-600 truncate max-w-[170px]">
                    {evt.organizer}
                  </td>

                  <td className="py-3 px-3 text-slate-600 font-mono text-[11px] whitespace-nowrap">
                    {evt.date}
                  </td>

                  <td className="py-3 px-3 text-slate-600 truncate max-w-[170px]">
                    {evt.venue}
                  </td>

                  <td className="py-3 px-3 text-right font-mono font-medium text-slate-800 tabular-nums">
                    {evt.tickets}
                  </td>

                  <td className="py-3 px-3">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-800 border border-amber-200/60 whitespace-nowrap">
                      Pending Approval
                    </span>
                  </td>

                  <td className="py-3 px-3 text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => onView(evt)}
                        className="px-2.5 py-1.5 text-[11px] font-semibold text-[#153E35] bg-[#FAF7F2] hover:bg-[#F3ECE3] border border-[#EAE5DF] rounded-lg transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        title="Open full verification review modal"
                      >
                        <ShieldCheck className="w-3.5 h-3.5 text-[#B54723]" />
                        <span>Review Details</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onApprove(evt.id)}
                        className="px-2.5 py-1.5 text-[11px] font-semibold text-white bg-[#153E35] hover:bg-[#0F2E27] rounded-lg transition-colors flex items-center gap-1 cursor-pointer shadow-2xs whitespace-nowrap"
                        title="Approve and publish event to Student Discover"
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Approve</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onReject(evt)}
                        className="px-2 py-1.5 text-[11px] font-medium text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200/60 rounded-lg transition-colors flex items-center gap-1 cursor-pointer whitespace-nowrap"
                        title="Reject event with required reason"
                      >
                        <XCircle className="w-3 h-3" />
                        <span>Reject</span>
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
