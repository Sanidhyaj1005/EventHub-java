import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { Order } from '../../types';
import {
  Ticket,
  Calendar,
  MapPin,
  Clock,
  Printer,
  QrCode,
  CheckCircle2,
  X,
  Compass,
  ShieldCheck,
} from 'lucide-react';

export const MyTicketsView: React.FC = () => {
  const { currentUser, orders, setActiveTab } = useApp();

  const myPaidOrders = orders.filter(
    o => o.attendeeId === currentUser.id && o.paymentStatus === 'paid'
  );

  const [selectedTicket, setSelectedTicket] = useState<Order | null>(null);

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">My Active Event Passes</h1>
          <p className="text-xs text-slate-500 mt-1">
            Section 5.3.1 & 5.3.2: Digital event credentials, barcode verification passes, and gate check-in tokens.
          </p>
        </div>

        {myPaidOrders.length > 0 && (
          <button
            type="button"
            onClick={handlePrint}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print Passes</span>
          </button>
        )}
      </div>

      {myPaidOrders.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200 space-y-3">
          <Ticket className="w-8 h-8 text-slate-300 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-800">No active tickets found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You have not registered for any events yet. Explore our curated events catalog to claim passes.
          </p>
          <button
            type="button"
            onClick={() => setActiveTab('explore')}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg inline-flex items-center gap-1.5"
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Browse Events</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {myPaidOrders.map(order => (
            <div
              key={order.id}
              className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:border-slate-300 transition-all flex flex-col justify-between"
            >
              {/* Ticket Top */}
              <div className="p-5 border-b border-slate-100 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[10px] font-mono uppercase tracking-wider text-indigo-600 font-bold">
                      {order.ticketTierName} · {order.quantity} Seat{order.quantity > 1 ? 's' : ''}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{order.eventTitle}</h3>
                  </div>

                  <span
                    className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium shrink-0 ${
                      order.checkedIn
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-indigo-50 text-indigo-700'
                    }`}
                  >
                    {order.checkedIn ? 'Checked In' : 'Valid Ticket'}
                  </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span>{order.eventDate}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <span className="truncate">{order.eventVenue}</span>
                  </div>
                </div>
              </div>

              {/* Ticket Stub & Barcode */}
              <div className="p-5 bg-slate-50/80 flex items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="text-[10px] text-slate-500 uppercase tracking-wider">Attendee</div>
                  <div className="text-xs font-semibold text-slate-900">{order.attendeeName}</div>
                  <div className="text-[11px] text-slate-500 font-mono">Order #{order.id}</div>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <button
                    type="button"
                    onClick={() => setSelectedTicket(order)}
                    className="px-3 py-1.5 text-xs font-medium text-slate-900 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <QrCode className="w-3.5 h-3.5 text-indigo-600" />
                    <span>View Digital Pass</span>
                  </button>
                  <span className="text-[10px] font-mono text-slate-400 tracking-wider">
                    {order.ticketCode}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Ticket Pass Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full overflow-hidden">
            {/* Header */}
            <div className="bg-slate-900 text-white p-5 relative">
              <button
                onClick={() => setSelectedTicket(null)}
                className="absolute top-4 right-4 p-1 rounded-full text-slate-300 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
              <span className="text-[11px] font-mono uppercase text-indigo-300 tracking-wider">
                EventHub Pass
              </span>
              <h3 className="text-base font-bold mt-1 leading-snug">{selectedTicket.eventTitle}</h3>
              <p className="text-xs text-slate-300 mt-1">{selectedTicket.eventVenue}</p>
            </div>

            {/* Ticket Information */}
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs pb-3 border-b border-slate-100">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Attendee</span>
                  <span className="font-semibold text-slate-900">{selectedTicket.attendeeName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Tier</span>
                  <span className="font-semibold text-slate-900">{selectedTicket.ticketTierName}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Date</span>
                  <span className="font-semibold text-slate-900">{selectedTicket.eventDate}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Quantity</span>
                  <span className="font-semibold text-slate-900">{selectedTicket.quantity} Ticket(s)</span>
                </div>
                <div className="col-span-2 pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-slate-400 text-[10px] uppercase">Verification</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[11px]">
                    <ShieldCheck className="w-3 h-3" />
                    Payment Status: Simulated / Verified
                  </span>
                </div>
              </div>

              {/* Simulated QR Code */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex flex-col items-center justify-center space-y-2">
                <div className="w-32 h-32 bg-white p-2 rounded-lg border border-slate-200 flex items-center justify-center shadow-2xs">
                  {/* Clean SVG QR code representation */}
                  <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900">
                    <rect x="10" y="10" width="24" height="24" fill="currentColor" />
                    <rect x="14" y="14" width="16" height="16" fill="white" />
                    <rect x="18" y="18" width="8" height="8" fill="currentColor" />

                    <rect x="66" y="10" width="24" height="24" fill="currentColor" />
                    <rect x="70" y="14" width="16" height="16" fill="white" />
                    <rect x="74" y="18" width="8" height="8" fill="currentColor" />

                    <rect x="10" y="66" width="24" height="24" fill="currentColor" />
                    <rect x="14" y="70" width="16" height="16" fill="white" />
                    <rect x="18" y="74" width="8" height="8" fill="currentColor" />

                    <rect x="42" y="12" width="6" height="18" fill="currentColor" />
                    <rect x="42" y="38" width="18" height="6" fill="currentColor" />
                    <rect x="66" y="44" width="8" height="16" fill="currentColor" />
                    <rect x="44" y="64" width="14" height="14" fill="currentColor" />
                    <rect x="64" y="72" width="22" height="6" fill="currentColor" />
                    <rect x="78" y="60" width="8" height="8" fill="currentColor" />
                  </svg>
                </div>
                <div className="font-mono text-xs font-bold text-slate-800 tracking-wider">
                  {selectedTicket.ticketCode}
                </div>
                <div className="text-[10px] text-slate-400">Present this QR token at the entry gate</div>
              </div>

              <button
                type="button"
                onClick={handlePrint}
                className="w-full py-2.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <Printer className="w-3.5 h-3.5" />
                <span>Print Ticket Voucher</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
