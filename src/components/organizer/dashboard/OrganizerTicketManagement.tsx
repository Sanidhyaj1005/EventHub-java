import React, { useState } from 'react';
import { Plus, Edit2, Trash2, Ticket, IndianRupee, AlertCircle } from 'lucide-react';
import { OrganizerTicketItem, OrganizerTicketFormModal } from './OrganizerTicketFormModal';

interface OrganizerTicketManagementProps {
  tickets: OrganizerTicketItem[];
  eventsList: string[];
  onCreateTicket: () => void;
  onEditTicket: (ticket: OrganizerTicketItem) => void;
  onDeleteTicket: (ticketId: string) => void;
}

export const OrganizerTicketManagement: React.FC<OrganizerTicketManagementProps> = ({
  tickets,
  eventsList,
  onCreateTicket,
  onEditTicket,
  onDeleteTicket,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">Ticket Management</h3>
          <p className="text-xs text-slate-500 mt-0.5">Manage ticket types, pricing and availability.</p>
        </div>

        <button
          type="button"
          onClick={onCreateTicket}
          className="px-4 py-2 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>+ Create Ticket Type</span>
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-100 text-slate-400 font-medium">
              <th className="py-3 px-3">Ticket Type</th>
              <th className="py-3 px-3">Event</th>
              <th className="py-3 px-3">Price</th>
              <th className="py-3 px-3 text-right">Total Quantity</th>
              <th className="py-3 px-3 text-right">Sold</th>
              <th className="py-3 px-3 text-right">Remaining</th>
              <th className="py-3 px-3">Status</th>
              <th className="py-3 px-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {tickets.length === 0 ? (
              <tr>
                <td colSpan={8} className="py-8 text-center text-slate-400">
                  No ticket tiers configured. Click "+ Create Ticket Type" to add one.
                </td>
              </tr>
            ) : (
              tickets.map(tkt => {
                const isSoldOut = tkt.remaining <= 0;

                return (
                  <tr key={tkt.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-3 font-semibold text-slate-900">
                      {tkt.name}
                    </td>

                    <td className="py-3.5 px-3 text-slate-600 truncate max-w-[170px]">
                      {tkt.eventName}
                    </td>

                    <td className="py-3.5 px-3 font-mono font-semibold text-slate-900">
                      {tkt.price === 0 ? (
                        <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full text-[11px] font-sans font-bold">
                          Free
                        </span>
                      ) : (
                        `₹${tkt.price}`
                      )}
                    </td>

                    <td className="py-3.5 px-3 text-right font-mono font-medium text-slate-800 tabular-nums">
                      {tkt.totalQuantity}
                    </td>

                    <td className="py-3.5 px-3 text-right font-mono font-medium text-emerald-600 tabular-nums">
                      {tkt.sold}
                    </td>

                    <td className="py-3.5 px-3 text-right font-mono font-semibold text-slate-900 tabular-nums">
                      <span className={isSoldOut ? 'text-rose-600' : 'text-slate-900'}>
                        {tkt.remaining}
                      </span>
                    </td>

                    <td className="py-3.5 px-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          isSoldOut
                            ? 'bg-rose-50 text-rose-700 border border-rose-200/50'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200/50'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            isSoldOut ? 'bg-rose-500' : 'bg-emerald-500'
                          }`}
                        />
                        {isSoldOut ? 'Sold Out' : tkt.status}
                      </span>
                    </td>

                    <td className="py-3.5 px-3 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          onClick={() => onEditTicket(tkt)}
                          className="p-1.5 text-slate-500 hover:text-[#4F6BED] rounded-lg hover:bg-indigo-50 transition-colors"
                          title="Edit ticket tier"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteTicket(tkt.id)}
                          className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                          title="Delete ticket tier"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};
