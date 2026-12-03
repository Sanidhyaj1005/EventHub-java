import React from 'react';
import {
  X,
  Ticket as TicketIcon,
  Calendar,
  Clock,
  MapPin,
  Download,
  Share2,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
} from 'lucide-react';

export interface AttendeeTicketRecord {
  id: string;
  ticketId: string;
  eventName: string;
  ticketTier: string;
  date: string;
  time: string;
  venue: string;
  status: 'Confirmed' | 'Active' | 'Used';
  price: string;
  attendeeName?: string;
  qrSeed?: string;
}

interface AttendeeTicketModalProps {
  ticket: AttendeeTicketRecord | null;
  onClose: () => void;
  onDownload: () => void;
  onViewEvent?: () => void;
  attendeeName?: string;
}

export const AttendeeTicketModal: React.FC<AttendeeTicketModalProps> = ({
  ticket,
  onClose,
  onDownload,
  onViewEvent,
  attendeeName = 'Himanshu Sharma',
}) => {
  if (!ticket) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-95 duration-150">
        {/* Top Header */}
        <div className="p-4 bg-slate-900 text-white flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-[#4F6BED] to-[#A855F7] text-white flex items-center justify-center">
              <TicketIcon className="w-4 h-4 stroke-[2.2]" />
            </div>
            <div>
              <span className="text-sm font-bold tracking-tight">EventHub Pass</span>
              <span className="block text-[10px] text-slate-400 font-mono">OFFICIAL ENTRY BADGE</span>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Digital Ticket Body */}
        <div className="p-6 space-y-5 bg-gradient-to-b from-white to-slate-50/50">
          {/* Event Header */}
          <div className="text-center space-y-1">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200/60 uppercase tracking-wider">
              {ticket.status} · TICKET CONFIRMED
            </span>
            <h3 className="text-xl font-bold text-[#0B1230] tracking-tight pt-1">
              {ticket.eventName}
            </h3>
            <p className="text-xs font-semibold text-[#4F6BED] tracking-wide uppercase">
              {ticket.ticketTier} TICKET
            </p>
          </div>

          {/* Ticket Information Grid */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-4 space-y-3.5 shadow-2xs">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">
                  Attendee
                </span>
                <span className="font-bold text-slate-800 text-sm">{attendeeName}</span>
              </div>
              <div>
                <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">
                  Ticket ID
                </span>
                <span className="font-mono font-bold text-slate-800 text-xs">{ticket.ticketId}</span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 grid grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">
                  Date
                </span>
                <span className="font-semibold text-slate-800">{ticket.date}</span>
              </div>
              <div>
                <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">
                  Time
                </span>
                <span className="font-semibold text-slate-800">{ticket.time}</span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-3 text-xs">
              <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider block">
                Venue
              </span>
              <span className="font-semibold text-slate-800 flex items-center gap-1.5 mt-0.5">
                <MapPin className="w-3.5 h-3.5 text-[#4F6BED] shrink-0" />
                <span>{ticket.venue}</span>
              </span>
            </div>

            <div className="border-t border-slate-100 pt-3 flex items-center justify-between text-xs">
              <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">
                Payment Verification
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[11px]">
                <ShieldCheck className="w-3 h-3" />
                Payment Status: Simulated / Verified
              </span>
            </div>
          </div>

          {/* Perforated separator line */}
          <div className="relative flex items-center justify-between py-1">
            <div className="w-5 h-5 rounded-full bg-slate-900/40 -ml-8.5 shrink-0" />
            <div className="w-full border-b-2 border-dashed border-slate-200" />
            <div className="w-5 h-5 rounded-full bg-slate-900/40 -mr-8.5 shrink-0" />
          </div>

          {/* QR Code Placeholder Box */}
          <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col items-center justify-center text-center space-y-2 shadow-2xs">
            <div className="w-36 h-36 p-2 bg-white border border-slate-100 rounded-xl flex items-center justify-center shadow-xs">
              <svg
                viewBox="0 0 100 100"
                className="w-full h-full text-slate-900 fill-current"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* SVG QR Code Pattern Mock */}
                <rect x="0" y="0" width="30" height="30" rx="4" fill="#0F172A" />
                <rect x="5" y="5" width="20" height="20" rx="2" fill="#FFFFFF" />
                <rect x="10" y="10" width="10" height="10" fill="#0F172A" />

                <rect x="70" y="0" width="30" height="30" rx="4" fill="#0F172A" />
                <rect x="75" y="5" width="20" height="20" rx="2" fill="#FFFFFF" />
                <rect x="80" y="10" width="10" height="10" fill="#0F172A" />

                <rect x="0" y="70" width="30" height="30" rx="4" fill="#0F172A" />
                <rect x="5" y="75" width="20" height="20" rx="2" fill="#FFFFFF" />
                <rect x="10" y="80" width="10" height="10" fill="#0F172A" />

                {/* Data blocks */}
                <rect x="36" y="10" width="8" height="8" fill="#4F6BED" />
                <rect x="48" y="10" width="8" height="8" fill="#0F172A" />
                <rect x="40" y="24" width="8" height="8" fill="#0F172A" />
                <rect x="54" y="24" width="8" height="8" fill="#4F6BED" />

                <rect x="10" y="40" width="8" height="8" fill="#0F172A" />
                <rect x="24" y="40" width="8" height="8" fill="#4F6BED" />
                <rect x="38" y="40" width="8" height="8" fill="#0F172A" />
                <rect x="52" y="40" width="8" height="8" fill="#0F172A" />
                <rect x="66" y="40" width="8" height="8" fill="#4F6BED" />
                <rect x="80" y="40" width="8" height="8" fill="#0F172A" />

                <rect x="38" y="54" width="8" height="8" fill="#4F6BED" />
                <rect x="52" y="54" width="8" height="8" fill="#0F172A" />
                <rect x="66" y="54" width="8" height="8" fill="#0F172A" />
                <rect x="80" y="54" width="8" height="8" fill="#4F6BED" />

                <rect x="38" y="68" width="8" height="8" fill="#0F172A" />
                <rect x="52" y="68" width="8" height="8" fill="#4F6BED" />
                <rect x="66" y="68" width="8" height="8" fill="#0F172A" />
                <rect x="80" y="68" width="8" height="8" fill="#0F172A" />

                <rect x="38" y="82" width="8" height="8" fill="#4F6BED" />
                <rect x="52" y="82" width="8" height="8" fill="#0F172A" />
                <rect x="66" y="82" width="8" height="8" fill="#0F172A" />
              </svg>
            </div>
            <span className="text-[11px] text-slate-400 font-mono">
              Scan at venue check-in desk for entry
            </span>
          </div>

          {/* Action CTAs */}
          <div className="pt-2 flex items-center gap-3">
            <button
              type="button"
              onClick={onDownload}
              className="flex-1 py-2.5 px-4 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download PDF Ticket</span>
            </button>

            {onViewEvent && (
              <button
                type="button"
                onClick={onViewEvent}
                className="py-2.5 px-4 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-all cursor-pointer shadow-2xs"
              >
                View Event
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
