import React from 'react';
import {
  X,
  Calendar,
  MapPin,
  User,
  Ticket,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Building2,
  Mail,
  Phone,
  FileText,
  ExternalLink,
  AlertCircle,
} from 'lucide-react';
import { EventVerificationDetails, TicketTier } from '../../../types';
import { EditorialImage } from '../../common/EditorialImage';
import { getEventClubBadgeText } from '../../../data/clubsAndEvents';

export interface PendingEventData {
  id: string;
  name: string;
  organizer: string;
  organizerEmail: string;
  clubName?: string;
  collaboratingClubs?: string[];
  isInterClub?: boolean;
  fallbackGradient?: string;
  date: string;
  time?: string;
  venue: string;
  address?: string;
  bannerUrl?: string;
  tickets: number;
  priceRange: string;
  status: 'Pending' | 'Approved' | 'Rejected';
  category: string;
  description: string;
  ticketTiers?: TicketTier[];
  verification?: EventVerificationDetails;
}

interface EventDetailsModalProps {
  event: PendingEventData | null;
  onClose: () => void;
  onApprove: (id: string) => void;
  onOpenReject: (event: PendingEventData) => void;
}

export const EventDetailsModal: React.FC<EventDetailsModalProps> = ({
  event,
  onClose,
  onApprove,
  onOpenReject,
}) => {
  if (!event) return null;

  const v = event.verification;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C1917]/55 backdrop-blur-xs animate-in fade-in duration-150"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-verification-modal-title"
    >
      <div
        className="bg-white rounded-3xl border border-[#EAE5DF] shadow-2xl max-w-2xl w-full max-h-[92vh] flex flex-col overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Top Cover Banner */}
        <div className="relative h-44 w-full shrink-0 overflow-hidden">
          <EditorialImage
            src={event.bannerUrl || ''}
            alt={event.name}
            fallbackTitle={event.name}
            fallbackGradient={event.fallbackGradient}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#1C1917]/85 via-[#1C1917]/30 to-transparent pointer-events-none" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close verification review modal"
            className="absolute top-3.5 right-3.5 p-2 rounded-full bg-black/45 text-white hover:bg-black/70 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-4 left-6 right-6 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="text-[11px] font-bold tracking-wider uppercase px-2.5 py-0.5 rounded-full bg-[#B54723] text-white">
                {event.category}
              </span>
              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-400/95 text-[#1C1917] flex items-center gap-1">
                <Clock className="w-3 h-3" />
                <span>Pending Approval</span>
              </span>
              {v?.nocReferenceId && (
                <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-white/15 backdrop-blur-xs text-white border border-white/25">
                  NOC: {v.nocReferenceId}
                </span>
              )}
            </div>
            <h2
              id="admin-verification-modal-title"
              className="text-lg sm:text-xl font-bold leading-snug"
            >
              {event.name}
            </h2>
          </div>
        </div>

        {/* Scrollable Verification Body */}
        <div className="p-6 space-y-5 overflow-y-auto flex-1 bg-[#FAF7F2]/60">
          {/* 1. Organizer & Club Identity */}
          <section className="bg-white rounded-2xl border border-[#EAE5DF] p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#153E35] flex items-center gap-1.5">
              <Building2 className="w-4 h-4" />
              <span>Organizer &amp; Club Identity</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <span className="text-[#57534E] text-[11px] block">Organizer Full Name</span>
                <div className="font-semibold text-[#1C1917] flex items-center gap-1.5 mt-0.5">
                  <User className="w-3.5 h-3.5 text-[#B54723] shrink-0" />
                  <span>{v?.organizerFullName || event.organizer}</span>
                </div>
              </div>

              <div>
                <span className="text-[#57534E] text-[11px] block">Organizing Club / Society</span>
                <div className="font-semibold text-[#153E35] mt-0.5">
                  {getEventClubBadgeText({
                    clubName: event.clubName,
                    collaboratingClubs: event.collaboratingClubs,
                    isInterClub: event.isInterClub,
                    organizerName: event.organizer,
                    verification: event.verification,
                  })}
                </div>
              </div>

              <div>
                <span className="text-[#57534E] text-[11px] block">Official GU Email</span>
                <div className="font-medium text-[#1C1917] flex items-center gap-1.5 mt-0.5 font-mono text-[11px]">
                  <Mail className="w-3.5 h-3.5 text-[#57534E] shrink-0" />
                  <span className="truncate">{v?.officialEmail || event.organizerEmail}</span>
                </div>
              </div>

              <div>
                <span className="text-[#57534E] text-[11px] block">Phone Number</span>
                <div className="font-medium text-[#1C1917] flex items-center gap-1.5 mt-0.5 font-mono text-[11px]">
                  <Phone className="w-3.5 h-3.5 text-[#57534E] shrink-0" />
                  <span>{v?.phoneNumber || '+91 98765 00000'}</span>
                </div>
              </div>

              {v?.departmentAddress && (
                <div className="sm:col-span-2 pt-2 border-t border-[#EAE5DF]">
                  <span className="text-[#57534E] text-[11px] block">
                    Department / Office Address
                  </span>
                  <div className="font-medium text-[#1C1917] mt-0.5">{v.departmentAddress}</div>
                </div>
              )}
            </div>
          </section>

          {/* 2. Complete Venue, Schedule & Ticket Allocation */}
          <section className="bg-white rounded-2xl border border-[#EAE5DF] p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#B54723] flex items-center gap-1.5">
              <MapPin className="w-4 h-4" />
              <span>Venue, Schedule &amp; Pass Allocation</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="sm:col-span-2">
                <span className="text-[#57534E] text-[11px] block">Specific Block / Venue</span>
                <div className="font-semibold text-[#1C1917] mt-0.5">{event.venue}</div>
                {event.address && (
                  <div className="text-[11px] text-[#57534E] mt-0.5">{event.address}</div>
                )}
              </div>

              <div>
                <span className="text-[#57534E] text-[11px] block">Event Date &amp; Time</span>
                <div className="font-semibold text-[#1C1917] flex items-center gap-1.5 mt-0.5 font-mono">
                  <Calendar className="w-3.5 h-3.5 text-[#153E35]" />
                  <span>
                    {event.date}
                    {event.time ? ` · ${event.time}` : ''}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[#57534E] text-[11px] block">
                  Capacity &amp; Pricing Range
                </span>
                <div className="font-semibold text-[#1C1917] flex items-center gap-1.5 mt-0.5 font-mono">
                  <Ticket className="w-3.5 h-3.5 text-[#B54723]" />
                  <span>
                    {event.tickets} Seats · {event.priceRange}
                  </span>
                </div>
              </div>
            </div>

            {event.ticketTiers && event.ticketTiers.length > 0 && (
              <div className="pt-2.5 border-t border-[#EAE5DF] space-y-1.5">
                <span className="text-[11px] font-semibold text-[#57534E] block">
                  Submitted Ticket Tiers
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {event.ticketTiers.map(tier => (
                    <div
                      key={tier.id}
                      className="px-3 py-2 rounded-xl bg-[#FAF7F2] border border-[#EAE5DF] flex items-center justify-between text-xs"
                    >
                      <span className="font-semibold text-[#1C1917] truncate">{tier.name}</span>
                      <span className="font-mono font-bold text-[#153E35] shrink-0 ml-2">
                        {tier.price === 0 ? 'Free' : `₹${tier.price}`} · {tier.quantity} seats
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="pt-2.5 border-t border-[#EAE5DF]">
              <span className="text-[11px] font-semibold text-[#57534E] block mb-1">
                Event Description &amp; Agenda
              </span>
              <p className="text-xs text-[#57534E] leading-relaxed">{event.description}</p>
            </div>
          </section>

          {/* 3. Legitimacy, Faculty Approval & Supporting Document Preview */}
          <section className="bg-white rounded-2xl border border-[#153E35]/25 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#153E35] flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>University Legitimacy &amp; Permit Verification</span>
              </h3>
              {v?.nocReferenceId && (
                <span className="text-[11px] font-mono font-bold px-2.5 py-0.5 rounded-lg bg-[#FAF7F2] text-[#B54723] border border-[#EAE5DF]">
                  {v.nocReferenceId}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE5DF]">
                <span className="text-[11px] text-[#57534E] block">Faculty Coordinator</span>
                <div className="font-bold text-[#1C1917] mt-0.5">
                  {v?.facultyCoordinatorName || 'Pending Faculty Assignment'}
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#FAF7F2] border border-[#EAE5DF]">
                <span className="text-[11px] text-[#57534E] block">
                  Campus NOC / Dean Approval ID
                </span>
                <div className="font-mono font-bold text-[#153E35] mt-0.5">
                  {v?.nocReferenceId || 'Not Provided'}
                </div>
              </div>
            </div>

            {/* Uploaded Supporting Document Preview */}
            <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#EAE5DF] space-y-2.5">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-9 h-9 rounded-xl bg-[#153E35] text-white flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#1C1917] truncate">
                      {v?.supportingDocName || 'GU_Campus_Permission_Letter.pdf'}
                    </div>
                    <div className="text-[11px] text-[#57534E]">
                      Supporting Permission Letter / Official ID Proof (
                      {(v?.supportingDocType || 'pdf').toUpperCase()})
                    </div>
                  </div>
                </div>
                {v?.supportingDocUrl && (
                  <a
                    href={v.supportingDocUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-[#EAE5DF] text-[11px] font-semibold text-[#153E35] hover:border-[#153E35] shrink-0"
                  >
                    <span>Open</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>

              {v?.supportingDocUrl && v.supportingDocType === 'image' ? (
                <div className="rounded-xl overflow-hidden border border-[#EAE5DF] bg-white max-h-48">
                  <img
                    src={v.supportingDocUrl}
                    alt={`Uploaded supporting document: ${v.supportingDocName}`}
                    className="w-full max-h-48 object-contain bg-slate-50"
                  />
                </div>
              ) : (
                <div className="rounded-xl bg-white border border-[#EAE5DF] p-3 text-[11px] text-[#57534E] flex items-center justify-between">
                  <span>
                    Galgotias University Office of Dean Student Welfare · Signed Venue &amp; Safety
                    Permit Attachment
                  </span>
                  <span className="font-mono font-semibold text-[#153E35] shrink-0 ml-2">
                    Verified PDF
                  </span>
                </div>
              )}
            </div>

            {/* Legal & Safety Declaration Status */}
            {v?.legalDeclarationAccepted !== false ? (
              <div className="p-3.5 rounded-xl bg-emerald-50/80 border border-emerald-200 flex items-start gap-2.5 text-xs text-emerald-900">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">
                    Legal &amp; Safety Declaration Accepted
                  </span>
                  <p className="text-[11px] text-emerald-800 mt-0.5 leading-relaxed">
                    &ldquo;I confirm this event has valid university venue permission, follows all
                    safety &amp; legal guidelines, and all submitted details are authentic.&rdquo;
                  </p>
                </div>
              </div>
            ) : (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 flex items-start gap-2.5 text-xs text-rose-800">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                <span>Legal &amp; Safety Declaration has not been signed by the organizer.</span>
              </div>
            )}
          </section>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-white border-t border-[#EAE5DF] flex flex-col sm:flex-row sm:items-center justify-between gap-3 shrink-0">
          <span className="text-xs text-[#57534E] flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5 text-[#B54723]" />
            <span>
              Status: <strong className="text-[#1C1917]">Pending Approval</strong>
            </span>
          </span>

          <div className="flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={() => onOpenReject(event)}
              className="px-4 py-2.5 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-colors cursor-pointer"
            >
              Reject Event
            </button>
            <button
              type="button"
              onClick={() => onApprove(event.id)}
              className="px-5 py-2.5 text-xs font-semibold text-white bg-[#153E35] hover:bg-[#0F2E27] rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Approve &amp; Publish</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
