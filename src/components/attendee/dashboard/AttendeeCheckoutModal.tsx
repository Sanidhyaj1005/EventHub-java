import React, { useState } from 'react';
import {
  X,
  CreditCard,
  Lock,
  CheckCircle2,
  Calendar,
  Ticket,
  MapPin,
  ShieldCheck,
  Sparkles,
  Info,
} from 'lucide-react';
import { DiscoverEventItem } from './AttendeeEventDetailsModal';

interface AttendeeCheckoutModalProps {
  isOpen: boolean;
  event: DiscoverEventItem | null;
  tierId: string;
  quantity: number;
  onClose: () => void;
  onPaymentSuccess: (
    event: DiscoverEventItem,
    tierName: string,
    totalAmount: number,
    qty: number
  ) => { success: boolean; error?: string } | void;
  attendeeName?: string;
  attendeeEmail?: string;
}

export const AttendeeCheckoutModal: React.FC<AttendeeCheckoutModalProps> = ({
  isOpen,
  event,
  tierId,
  quantity,
  onClose,
  onPaymentSuccess,
  attendeeName = 'Himanshu Sharma',
  attendeeEmail = 'himanshu.sharma@galgotiasuniversity.edu.in',
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('921');

  if (!isOpen || !event) return null;

  const selectedTier =
    event.ticketTiers.find(t => t.id === tierId) || event.ticketTiers[0] || {
      id: 'default',
      name: 'Standard Ticket',
      price: event.startingPrice,
    };

  const totalPrice = selectedTier.price * quantity;

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsProcessing(true);

    setTimeout(() => {
      const result = onPaymentSuccess(event, selectedTier.name, totalPrice, quantity);
      setIsProcessing(false);
      if (result && result.success === false) {
        setErrorMessage(result.error || 'Could not complete registration. Please check ticket availability.');
        return;
      }
      setIsSuccess(true);
    }, 800);
  };

  const handleCloseAfterSuccess = () => {
    setIsSuccess(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden animate-in zoom-in-95 duration-150">
        {!isSuccess ? (
          <div>
            {/* Modal Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-50 text-[#4F6BED] flex items-center justify-center">
                  <CreditCard className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-[#0B1230]">Checkout & Registration</h3>
                  <span className="text-[10px] text-slate-400 font-mono">
                    SECURE 256-BIT ENCRYPTION
                  </span>
                </div>
              </div>

              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Order Summary Card */}
            <div className="p-6 space-y-5">
              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-bold text-[#0B1230]">{event.name}</h4>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {event.date} · {event.time}
                    </p>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-[#4F6BED] text-[10px] font-bold">
                    {selectedTier.name}
                  </span>
                </div>

                <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-xs text-slate-600">
                  <span>
                    Price per ticket ({quantity} ×{' '}
                    {selectedTier.price === 0 ? 'Free' : `₹${selectedTier.price.toLocaleString()}`})
                  </span>
                  <span className="font-semibold text-slate-800">
                    {totalPrice === 0 ? 'Free' : `₹${totalPrice.toLocaleString()}`}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>Platform & Processing Fee</span>
                  <span className="font-semibold text-emerald-600">₹0 (Waived)</span>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-sm font-bold text-[#0B1230]">
                  <span>Total Due</span>
                  <span className="text-base text-[#4F6BED] font-mono">
                    {totalPrice === 0 ? '₹0.00' : `₹${totalPrice.toLocaleString()}`}
                  </span>
                </div>
              </div>

              {/* Attendee Details */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 bg-white border border-slate-200 rounded-xl">
                  <span className="text-[10px] text-slate-400 block uppercase font-medium">
                    Attendee Name
                  </span>
                  <span className="font-semibold text-slate-800">{attendeeName}</span>
                </div>
                <div className="p-3 bg-white border border-slate-200 rounded-xl">
                  <span className="text-[10px] text-slate-400 block uppercase font-medium">
                    E-Ticket Recipient
                  </span>
                  <span className="font-semibold text-slate-800 truncate block">
                    {attendeeEmail}
                  </span>
                </div>
              </div>

              {/* Mock Payment Form */}
              <form onSubmit={handlePay} className="space-y-4 pt-1">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-slate-700 flex items-center justify-between">
                    <span>Card Number</span>
                    <span className="text-[10px] text-slate-400 font-mono">TEST CARD SIMULATION</span>
                  </label>
                  <div className="relative">
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={e => setCardNumber(e.target.value)}
                      required
                      className="w-full text-xs pl-9 pr-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED] focus:ring-2 focus:ring-[#4F6BED]/20 font-mono"
                    />
                    <CreditCard className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Expires (MM/YY)</label>
                    <input
                      type="text"
                      value={cardExpiry}
                      onChange={e => setCardExpiry(e.target.value)}
                      required
                      className="w-full text-xs px-3 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED] focus:ring-2 focus:ring-[#4F6BED]/20 font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-semibold text-slate-700">Security CVC</label>
                    <div className="relative">
                      <input
                        type="password"
                        value={cardCvc}
                        onChange={e => setCardCvc(e.target.value)}
                        required
                        className="w-full text-xs pl-3 pr-8 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED] focus:ring-2 focus:ring-[#4F6BED]/20 font-mono"
                      />
                      <Lock className="w-3.5 h-3.5 text-slate-400 absolute right-3 top-3" />
                    </div>
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-medium">
                    {errorMessage}
                  </div>
                )}

                {/* Prominent Simulated Payment Gateway Banner */}
                <div className="p-3.5 bg-[#FAF7F2] border border-[#B54723]/30 rounded-xl flex items-start gap-2.5 text-xs text-[#1C1917]">
                  <Info className="w-4 h-4 text-[#B54723] shrink-0 mt-0.5" />
                  <p className="font-medium leading-relaxed">
                    Simulated Campus Payment Gateway — Academic Demo Mode. No real money is charged.
                  </p>
                </div>

                {/* CTAs */}
                <div className="pt-2 flex items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2.5 text-xs font-semibold text-slate-600 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-all cursor-pointer shadow-2xs"
                  >
                    Cancel
                  </button>

                  <button
                    type="submit"
                    disabled={isProcessing}
                    className="flex-1 py-2.5 px-4 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-75"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Processing Registration...</span>
                      </>
                    ) : (
                      <>
                        <Lock className="w-3.5 h-3.5" />
                        <span>
                          {totalPrice === 0
                            ? 'Complete Free RSVP'
                            : `Pay ₹${totalPrice.toLocaleString()}`}
                        </span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>
          </div>
        ) : (
          /* Payment Success Confirmation */
          <div className="p-8 text-center space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 border border-emerald-200 flex items-center justify-center mx-auto shadow-sm">
              <CheckCircle2 className="w-8 h-8 stroke-[2.2]" />
            </div>

            <div className="space-y-1">
              <h3 className="text-xl font-bold text-[#0B1230] tracking-tight">
                Payment Successful!
              </h3>
              <p className="text-xs font-semibold text-emerald-700">Registration Confirmed</p>
              <p className="text-xs text-slate-500 pt-1 max-w-xs mx-auto leading-relaxed">
                You have been registered for <strong>{event.name}</strong>. Your digital ticket is ready
                and stored under <strong>My Tickets</strong>.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 text-xs text-left space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Ticket Type:</span>
                <span className="font-semibold text-slate-800">{selectedTier.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Quantity:</span>
                <span className="font-semibold text-slate-800">{quantity} Passes</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Paid:</span>
                <span className="font-bold text-[#4F6BED] font-mono">
                  {totalPrice === 0 ? 'Free' : `₹${totalPrice.toLocaleString()}`}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-slate-200/70">
                <span className="text-slate-500">Verification:</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[11px]">
                  <ShieldCheck className="w-3 h-3" />
                  Payment Status: Simulated / Verified
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCloseAfterSuccess}
              className="w-full py-2.5 px-4 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 cursor-pointer"
            >
              Go to My Tickets
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
