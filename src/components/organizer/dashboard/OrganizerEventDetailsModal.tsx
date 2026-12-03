import React from 'react';
import {
  X,
  Calendar,
  MapPin,
  Users,
  Ticket,
  ShieldCheck,
  FileText,
  Building2,
  Phone,
  Mail,
} from 'lucide-react';
import { EventVerificationDetails } from '../../../types';
import { EditorialImage } from '../../common/EditorialImage';
import { getEventClubBadgeText } from '../../../data/clubsAndEvents';

export interface OrganizerTicketTierDraft {
  id?: string;
  name: string;
  price: number;
  quantity: number;
  description: string;
}

export interface OrganizerEventItem {
  id: string;
  name: string;
  date: string;
  rawDate?: string;
  time?: string;
  venue: string;
  address?: string;
  registrations: number;
  ticketsSold: number;
  totalCapacity: number;
  status: 'Draft' | 'Pending Approval' | 'Approved' | 'Rejected' | 'Completed';
  category: string;
  description: string;
  imageUrl?: string;
  fallbackGradient?: string;
  clubId?: string;
  clubName?: string;
  collaboratingClubs?: string[];
  isInterClub?: boolean;
  rejectionReason?: string;
  ticketTiers?: OrganizerTicketTierDraft[];
  verification?: EventVerificationDetails;
}

interface OrganizerEventDetailsModalProps {
  event: OrganizerEventItem | null;
  onClose: () => void;
  onEdit: (event: OrganizerEventItem) => void;
}

export const OrganizerEventDetailsModal: React.FC<OrganizerEventDetailsModalProps> = ({
  event,
  onClose,
  onEdit,
}) => {
  if (!event) return null;

  const getStatusBadge = (status: OrganizerEventItem['status']) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Pending Approval':
        return 'bg-amber-50 text-amber-800 border-amber-200';
      case 'Rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200';
      case 'Draft':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Completed':
        return 'bg-indigo-50 text-indigo-700 border-indigo-200';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/50 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl border border-[#EAE5DF] shadow-2xl max-w-xl w-full max-h-[90vh] flex flex-col overflow-hidden">
        {/* Cover / Image */}
        <div className="h-44 w-full relative overflow-hidden shrink-0">
          <EditorialImage
            src={event.imageUrl || ''}
            alt={event.name}
            fallbackTitle={event.name}
            fallbackGradient={event.fallbackGradient}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="absolute top-3 right-3 p-1.5 rounded-full bg-black/55 text-white hover:bg-black/75 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#FAF7F2] text-[#153E35] border border-[#EAE5DF]">
                {event.category}
              </span>
              {event.isInterClub && (
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#B54723] text-white">
                  Inter-Club Collaboration
                </span>
              )}
              <span
                className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${getStatusBadge(
                  event.status
                )}`}
              >
                {event.status}
              </span>
            </div>
            <h2 className="text-xl font-bold text-[#1C1917] leading-snug">{event.name}</h2>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#EAE5DF] text-[11px] font-semibold text-[#153E35]">
              <Building2 className="w-3.5 h-3.5 text-[#B54723] shrink-0" />
              <span>{getEventClubBadgeText(event)}</span>
            </div>
          </div>

          {/* Rejection notice if any */}
          {event.status === 'Rejected' && event.rejectionReason && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800">
              <span className="font-bold block mb-1">Admin Rejection Feedback:</span>
              <p className="leading-relaxed">{event.rejectionReason}</p>
            </div>
          )}

          {/* Grid stats */}
          <div className="grid grid-cols-2 gap-3 text-xs bg-[#FAF7F2] p-4 rounded-2xl border border-[#EAE5DF]">
            <div className="space-y-1">
              <span className="text-[#57534E] font-medium">Date &amp; Schedule</span>
              <div className="font-semibold text-[#1C1917] flex items-center gap-1.5 font-mono">
                <Calendar className="w-3.5 h-3.5 text-[#B54723]" />
                <span>
                  {event.date}
                  {event.time ? ` · ${event.time}` : ''}
                </span>
              </div>
            </div>

            <div className="space-y-1">
              <span className="text-[#57534E] font-medium">Total Registered</span>
              <div className="font-semibold text-[#1C1917] flex items-center gap-1.5 font-mono">
                <Users className="w-3.5 h-3.5 text-[#153E35]" />
                <span>{event.registrations} Attendees</span>
              </div>
            </div>

            <div className="space-y-1 col-span-2 pt-2 border-t border-[#EAE5DF]">
              <span className="text-[#57534E] font-medium">Venue &amp; Campus Address</span>
              <div className="font-semibold text-[#1C1917] flex items-start gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-[#B54723] shrink-0 mt-0.5" />
                <div>
                  <div>{event.venue}</div>
                  {event.address && (
                    <div className="text-[11px] font-normal text-[#57534E] mt-0.5">
                      {event.address}
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t border-[#EAE5DF]">
              <span className="text-[#57534E] font-medium">Tickets Sold</span>
              <div className="font-semibold text-[#1C1917] flex items-center gap-1.5 font-mono">
                <Ticket className="w-3.5 h-3.5 text-[#153E35]" />
                <span>
                  {event.ticketsSold} / {event.totalCapacity}
                </span>
              </div>
            </div>

            <div className="space-y-1 pt-2 border-t border-[#EAE5DF]">
              <span className="text-[#57534E] font-medium">Inventory Fill Rate</span>
              <div className="font-semibold text-[#153E35] font-mono">
                {Math.round((event.ticketsSold / (event.totalCapacity || 1)) * 100)}% sold
              </div>
            </div>
          </div>

          {/* Campus Verification Snapshot */}
          {event.verification && (
            <div className="p-4 rounded-2xl bg-white border border-[#EAE5DF] space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold text-[#153E35] uppercase tracking-wider flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" />
                  Campus Verification Record
                </span>
                <span className="font-mono font-bold text-[#B54723] bg-[#FAF7F2] px-2 py-0.5 rounded border border-[#EAE5DF]">
                  {event.verification.nocReferenceId}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[#57534E] pt-1">
                <div className="flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#153E35] shrink-0" />
                  <span className="truncate">{event.verification.clubDepartment}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#153E35] shrink-0" />
                  <span className="truncate">
                    Faculty: {event.verification.facultyCoordinatorName}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-[#57534E] shrink-0" />
                  <span className="truncate">{event.verification.officialEmail}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#57534E] shrink-0" />
                  <span>{event.verification.phoneNumber}</span>
                </div>
              </div>
              <div className="flex items-center gap-2 pt-1.5 border-t border-[#EAE5DF] text-[#1C1917]">
                <FileText className="w-3.5 h-3.5 text-[#B54723] shrink-0" />
                <span className="font-medium truncate">
                  Supporting Document: {event.verification.supportingDocName}
                </span>
              </div>
            </div>
          )}

          <div>
            <h4 className="text-xs font-semibold text-[#1C1917] uppercase tracking-wider mb-1.5">
              Event Description
            </h4>
            <p className="text-xs text-[#57534E] leading-relaxed bg-[#FAF7F2] border border-[#EAE5DF] p-3.5 rounded-2xl whitespace-pre-wrap">
              {event.description}
            </p>
          </div>
        </div>

        <div className="px-6 py-4 bg-[#FAF7F2] border-t border-[#EAE5DF] flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-xs font-semibold text-[#1C1917] bg-white border border-[#EAE5DF] rounded-xl hover:bg-slate-50 cursor-pointer"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(event);
            }}
            className="px-4 py-2 text-xs font-semibold text-white bg-[#B54723] hover:bg-[#9A3B1C] rounded-xl transition-colors cursor-pointer"
          >
            Edit Event
          </button>
        </div>
      </div>
    </div>
  );
};
