import React, { useState } from 'react';
import {
  X,
  Calendar,
  Clock,
  MapPin,
  Users,
  Ticket,
  User,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Tag,
} from 'lucide-react';
import { EditorialImage } from '../../common/EditorialImage';

export interface DiscoverEventItem {
  id: string;
  name: string;
  organizer: string;
  organizerEmail?: string;
  clubName?: string;
  collaboratingClubs?: string[];
  isInterClub?: boolean;
  clubBadge?: string;
  fallbackGradient?: string;
  date: string;
  time: string;
  venue: string;
  city: string;
  category: string;
  description: string;
  imageUrl: string;
  startingPrice: number;
  availableTickets: number;
  isRegistered?: boolean;
  ticketTiers: Array<{
    id: string;
    name: string;
    price: number;
    available: number;
    description: string;
  }>;
}

interface AttendeeEventDetailsModalProps {
  event: DiscoverEventItem | null;
  onClose: () => void;
  onProceedToCheckout: (event: DiscoverEventItem, tierId: string, quantity: number) => void;
}

export const AttendeeEventDetailsModal: React.FC<AttendeeEventDetailsModalProps> = ({
  event,
  onClose,
  onProceedToCheckout,
}) => {
  const [selectedTierId, setSelectedTierId] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);

  if (!event) return null;

  const activeTier =
    event.ticketTiers.find(t => t.id === selectedTierId) || event.ticketTiers[0] || null;

  const handleCheckoutClick = () => {
    if (activeTier) {
      onProceedToCheckout(event, activeTier.id, quantity);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-150">
        {/* Banner with close button */}
        <div className="relative h-56 sm:h-64 w-full overflow-hidden">
          <EditorialImage
            src={event.imageUrl}
            alt={event.name}
            fallbackTitle={event.name}
            fallbackGradient={event.fallbackGradient}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-black/30 pointer-events-none" />

          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 rounded-full bg-black/40 text-white hover:bg-black/70 backdrop-blur-xs transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="absolute bottom-4 left-4 right-4 text-white">
            <div className="flex flex-wrap items-center gap-2 mb-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#4F6BED] to-[#A855F7] text-white text-[10px] font-bold uppercase tracking-wider">
                {event.category}
              </span>
              {event.isInterClub && (
                <span className="px-2.5 py-0.5 rounded-full bg-[#B54723] text-white text-[10px] font-bold uppercase tracking-wider">
                  Inter-Club Flagship
                </span>
              )}
              {event.isRegistered && (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500 text-white text-[10px] font-bold uppercase tracking-wider flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>REGISTERED</span>
                </span>
              )}
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{event.name}</h2>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-6 space-y-6">
          {/* Key metadata grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3.5 p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-[#4F6BED] shadow-2xs">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-medium">DATE</span>
                <span className="font-semibold text-slate-800">{event.date}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 shadow-2xs">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-medium">TIME</span>
                <span className="font-semibold text-slate-800">{event.time}</span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 col-span-2 sm:col-span-1">
              <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center text-slate-600 shadow-2xs">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[10px] text-slate-400 block font-medium">VENUE</span>
                <span className="font-semibold text-slate-800 truncate block max-w-[140px]">
                  {event.venue}
                </span>
              </div>
            </div>
          </div>

          {/* Organizer Info & Description */}
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#FAF7F2] border border-[#EAE5DF] text-[#153E35] font-semibold">
                <Users className="w-3.5 h-3.5 text-[#B54723]" />
                <span>{event.clubBadge || `Organized by ${event.organizer}`}</span>
              </div>
              {event.collaboratingClubs && event.collaboratingClubs.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  {event.collaboratingClubs.map(club => (
                    <span
                      key={club}
                      className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[11px] font-medium"
                    >
                      {club}
                    </span>
                  ))}
                </div>
              )}
            </div>
            <div className="flex items-center gap-2 text-xs text-slate-600">
              <User className="w-3.5 h-3.5 text-[#4F6BED]" />
              <span>
                Lead Organizer: <strong className="text-slate-900">{event.organizer}</strong>
              </span>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-900">
                About The Event
              </h4>
              <p className="text-xs text-slate-600 leading-relaxed">{event.description}</p>
            </div>
          </div>

          {/* Ticket Tiers Selection */}
          <div className="space-y-3 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-[#0B1230] flex items-center gap-1.5">
                <Ticket className="w-3.5 h-3.5 text-[#4F6BED]" />
                <span>Select Ticket Tier</span>
              </h4>
              <span className="text-[11px] text-slate-400">
                {event.availableTickets} total tickets available
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {event.ticketTiers.map(tier => {
                const isSelected = (selectedTierId || event.ticketTiers[0].id) === tier.id;
                return (
                  <div
                    key={tier.id}
                    onClick={() => setSelectedTierId(tier.id)}
                    className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                      isSelected
                        ? 'border-[#4F6BED] bg-indigo-50/50 ring-2 ring-[#4F6BED]/20'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-800">{tier.name}</span>
                        {isSelected && (
                          <span className="w-2 h-2 rounded-full bg-[#4F6BED]" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                        {tier.description}
                      </p>
                    </div>

                    <div className="mt-3 pt-2 border-t border-slate-100/80 flex items-baseline justify-between">
                      <span className="text-base font-bold font-mono text-slate-900">
                        {tier.price === 0 ? 'Free' : `₹${tier.price.toLocaleString()}`}
                      </span>
                      <span className="text-[10px] text-slate-400">{tier.available} left</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quantity Selector & Summary */}
          {activeTier && (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <span className="text-xs font-semibold text-slate-700">Quantity:</span>
                <div className="flex items-center border border-slate-200 bg-white rounded-xl shadow-2xs">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="px-3 py-1 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-l-xl disabled:opacity-40 cursor-pointer"
                  >
                    -
                  </button>
                  <span className="px-3 py-1 text-xs font-bold font-mono text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(5, quantity + 1))}
                    disabled={quantity >= 5}
                    className="px-3 py-1 text-sm font-bold text-slate-600 hover:bg-slate-100 rounded-r-xl disabled:opacity-40 cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <span className="text-[11px] text-slate-400">(Max 5 per order)</span>
              </div>

              <div className="text-right w-full sm:w-auto flex items-center justify-between sm:block">
                <span className="text-[11px] text-slate-400 block sm:mb-0.5">Total Amount</span>
                <span className="text-lg font-bold font-mono text-slate-900">
                  {activeTier.price === 0
                    ? 'Free'
                    : `₹${(activeTier.price * quantity).toLocaleString()}`}
                </span>
              </div>
            </div>
          )}

          {/* Checkout CTA */}
          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-xs font-semibold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-all cursor-pointer shadow-2xs"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleCheckoutClick}
              className="px-6 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 flex items-center gap-1.5 cursor-pointer"
            >
              <Ticket className="w-3.5 h-3.5" />
              <span>Proceed to Checkout</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
