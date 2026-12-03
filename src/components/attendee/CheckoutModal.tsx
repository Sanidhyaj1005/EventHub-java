import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { EventItem, TicketTier } from '../../types';
import {
  CreditCard,
  Lock,
  X,
  CheckCircle2,
  AlertCircle,
  Tag,
  ShieldCheck,
  Calendar,
  MapPin,
  Clock,
  Info,
} from 'lucide-react';

interface CheckoutModalProps {
  isOpen: boolean;
  event: EventItem;
  initialTierId?: string;
  onClose: () => void;
  onSuccess?: () => void;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({
  isOpen,
  event,
  initialTierId,
  onClose,
  onSuccess,
}) => {
  const { currentUser, orders, settings, purchaseTickets, addToast, setActiveTab } = useApp();

  const [selectedTierId, setSelectedTierId] = useState<string>(
    initialTierId || event.ticketTiers[0]?.id || ''
  );
  const [quantity, setQuantity] = useState<number>(1);
  const [promoCode, setPromoCode] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);

  // PCI Card form fields (simulated gateway)
  const [cardNumber, setCardNumber] = useState('4242 •••• •••• 4242');
  const [cardExpiry, setCardExpiry] = useState('12/28');
  const [cardCvc, setCardCvc] = useState('123');
  const [zipCode, setZipCode] = useState('94107');

  // Payment failure test toggle (Requirement ATT-7: Handle failed payments with a clear error and retry)
  const [simulateFailure, setSimulateFailure] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<any | null>(null);

  if (!isOpen) return null;

  const currentTier = event.ticketTiers.find(t => t.id === selectedTierId) || event.ticketTiers[0];
  const remaining = currentTier ? currentTier.quantity - currentTier.sold : 0;

  // Check if attendee already has ticket for this event (ATT-3)
  const existingRegistration = orders.find(
    o => o.eventId === event.id && o.attendeeId === currentUser.id && o.paymentStatus === 'paid'
  );

  // Calculate pricing
  const subtotal = currentTier ? currentTier.price * quantity : 0;
  let discount = 0;
  if (appliedPromo === 'EARLYBIRD10') discount = subtotal * 0.10;
  if (appliedPromo === 'COMMUNITY') discount = Math.min(subtotal, 15);
  if (appliedPromo === 'VIP50') discount = subtotal * 0.50;
  const total = Math.max(0, subtotal - discount);

  const handleApplyPromo = () => {
    const code = promoCode.trim().toUpperCase();
    if (code === 'EARLYBIRD10' || code === 'COMMUNITY' || code === 'VIP50') {
      setAppliedPromo(code);
      addToast('success', 'Promo Code Applied', `Applied code ${code}`);
    } else {
      addToast('error', 'Invalid Promo Code', 'Code is not valid or expired. (Try: EARLYBIRD10 or COMMUNITY)');
    }
  };

  const handlePay = (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentError(null);
    setIsProcessing(true);

    setTimeout(() => {
      const last4 = cardNumber.replace(/\D/g, '').slice(-4) || '4242';
      const res = purchaseTickets({
        eventId: event.id,
        ticketTierId: selectedTierId,
        quantity,
        promoCode: appliedPromo || undefined,
        simulateFail: simulateFailure,
        paymentCardLast4: last4,
      });

      setIsProcessing(false);

      if (res.success && res.order) {
        setCompletedOrder(res.order);
        if (onSuccess) onSuccess();
      } else {
        setPaymentError(res.error || 'Payment failed. Please retry.');
      }
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-xl w-full my-6 overflow-hidden">
        {completedOrder ? (
          /* Confirmation Screen (ATT-5) */
          <div className="p-8 text-center space-y-5">
            <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>

            <div>
              <h3 className="text-lg font-bold text-slate-900">Registration & Payment Confirmed!</h3>
              <p className="text-xs text-slate-500 mt-1">
                Order #{completedOrder.id} has been processed successfully.
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Event</span>
                <span className="font-semibold text-slate-900">{completedOrder.eventTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Tier & Quantity</span>
                <span className="font-semibold text-slate-900">
                  {completedOrder.quantity}x {completedOrder.ticketTierName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Total Charged</span>
                <span className="font-mono font-bold text-slate-900">
                  ${completedOrder.totalAmount.toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Digital Ticket Code</span>
                <span className="font-mono font-bold text-indigo-700">{completedOrder.ticketCode}</span>
              </div>
              <div className="flex justify-between items-center pt-1.5 border-t border-slate-200/80">
                <span className="text-slate-500">Payment Status</span>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold text-[11px]">
                  <ShieldCheck className="w-3 h-3" />
                  Payment Status: Simulated / Verified
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  setActiveTab('tickets');
                }}
                className="flex-1 py-2.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer"
              >
                View Ticket in Dashboard
              </button>
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg"
              >
                Done
              </button>
            </div>
          </div>
        ) : (
          /* Checkout Form */
          <div>
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Register & Secure Tickets</h3>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{event.title}</p>
              </div>
              <button
                onClick={onClose}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handlePay} className="p-6 space-y-5">
              {/* Duplicate registration warning (ATT-3) */}
              {existingRegistration && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-xs flex items-start gap-2 text-amber-900">
                  <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Existing Registration Detected:</span> You already hold an active pass for this event (Order #{existingRegistration.id}). Additional seats will be added to your account.
                  </div>
                </div>
              )}

              {/* Tier Selection */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-2">
                  Select Ticket Tier:
                </label>
                <div className="space-y-2">
                  {event.ticketTiers.map(tier => {
                    const tierRemaining = tier.quantity - tier.sold;
                    const isSoldOut = tierRemaining <= 0;
                    const isSelected = selectedTierId === tier.id;

                    return (
                      <div
                        key={tier.id}
                        onClick={() => !isSoldOut && setSelectedTierId(tier.id)}
                        className={`p-3 rounded-lg border flex items-center justify-between transition-all cursor-pointer ${
                          isSoldOut
                            ? 'opacity-50 bg-slate-50 border-slate-200 cursor-not-allowed'
                            : isSelected
                            ? 'border-slate-900 bg-slate-50 ring-1 ring-slate-900'
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-slate-900">{tier.name}</span>
                            {tier.price === 0 && (
                              <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 rounded font-medium">
                                Free
                              </span>
                            )}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {isSoldOut ? 'Sold Out' : `${tierRemaining} tickets remaining`}
                          </div>
                        </div>

                        <div className="text-right font-mono font-bold text-slate-900 text-xs">
                          {tier.price === 0 ? '$0.00' : `$${tier.price.toFixed(2)}`}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div>
                  <div className="text-xs font-medium text-slate-800">Quantity</div>
                  <div className="text-[11px] text-slate-500">
                    Max {settings.maxTicketsPerOrder} per transaction
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                    className="w-7 h-7 bg-white border border-slate-200 rounded text-xs font-bold hover:bg-slate-100 disabled:opacity-50"
                  >
                    -
                  </button>
                  <span className="w-8 text-center font-mono font-bold text-xs text-slate-900">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(settings.maxTicketsPerOrder, remaining, quantity + 1))}
                    disabled={quantity >= Math.min(settings.maxTicketsPerOrder, remaining)}
                    className="w-7 h-7 bg-white border border-slate-200 rounded text-xs font-bold hover:bg-slate-100 disabled:opacity-50"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Promo Code Input */}
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Promotional Voucher Code
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                    <input
                      type="text"
                      value={promoCode}
                      onChange={e => setPromoCode(e.target.value)}
                      placeholder="e.g. EARLYBIRD10 or COMMUNITY"
                      className="w-full text-xs pl-8 pr-3 py-2 rounded-lg border border-slate-200 uppercase font-mono"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleApplyPromo}
                    className="px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    Apply
                  </button>
                </div>
                {appliedPromo && (
                  <span className="text-[11px] text-emerald-600 font-medium mt-1 block">
                    Promo applied: {appliedPromo} (-${discount.toFixed(2)})
                  </span>
                )}
              </div>

              {/* PCI Simulated Card Form (ATT-6) */}
              {total > 0 && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                  <div className="flex items-center justify-between text-xs pb-2 border-b border-slate-200">
                    <div className="flex items-center gap-1.5 font-medium text-slate-900">
                      <CreditCard className="w-3.5 h-3.5 text-slate-700" />
                      <span>Payment Card Details</span>
                    </div>
                    <div className="flex items-center gap-1 text-[11px] text-slate-500">
                      <Lock className="w-3 h-3 text-emerald-600" />
                      <span>PCI-DSS Compliant (Simulated)</span>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] text-slate-600 mb-1">Card Number</label>
                    <input
                      type="text"
                      value={cardNumber}
                      onChange={e => setCardNumber(e.target.value)}
                      className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded font-mono"
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">Expiry</label>
                      <input
                        type="text"
                        value={cardExpiry}
                        onChange={e => setCardExpiry(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">CVC</label>
                      <input
                        type="text"
                        value={cardCvc}
                        onChange={e => setCardCvc(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded font-mono"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] text-slate-600 mb-1">Postal Code</label>
                      <input
                        type="text"
                        value={zipCode}
                        onChange={e => setZipCode(e.target.value)}
                        className="w-full text-xs px-2.5 py-1.5 bg-white border border-slate-200 rounded font-mono"
                      />
                    </div>
                  </div>

                  {/* ATT-7 Test Switch: Handle failed payments with a clear error and retry */}
                  <div className="pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px]">
                    <span className="text-slate-600">Simulate Issuer Decline (ATT-7 retry test):</span>
                    <input
                      type="checkbox"
                      checked={simulateFailure}
                      onChange={e => setSimulateFailure(e.target.checked)}
                      className="rounded border-slate-300 text-slate-900"
                    />
                  </div>
                </div>
              )}

              {/* Payment Error Alert with clear retry guidance (ATT-7) */}
              {paymentError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-xs flex items-start gap-2 text-rose-900 animate-in fade-in">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">Payment Declined:</span> {paymentError}
                    <div className="mt-1 font-medium text-rose-800">
                      Please uncheck "Simulate Issuer Decline" or correct card info to retry.
                    </div>
                  </div>
                </div>
              )}

              {/* Price Breakdown */}
              <div className="pt-2 border-t border-slate-100 space-y-1.5 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Subtotal ({quantity}x)</span>
                  <span className="font-mono tabular-nums">${subtotal.toFixed(2)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Discount</span>
                    <span className="font-mono tabular-nums">-${discount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-sm font-bold text-slate-900 pt-1 border-t border-slate-100">
                  <span>Total Amount Due</span>
                  <span className="font-mono tabular-nums font-bold">
                    ${total.toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Prominent Simulated Payment Gateway Banner */}
              <div className="p-3.5 bg-[#FAF7F2] border border-[#B54723]/30 rounded-xl flex items-start gap-2.5 text-xs text-[#1C1917]">
                <Info className="w-4 h-4 text-[#B54723] shrink-0 mt-0.5" />
                <p className="font-medium leading-relaxed">
                  Simulated Campus Payment Gateway — Academic Demo Mode. No real money is charged.
                </p>
              </div>

              {/* Action */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isProcessing || remaining <= 0}
                  className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isProcessing
                    ? 'Processing Order...'
                    : total === 0
                    ? 'Confirm Free Registration'
                    : `Authorize & Pay $${total.toFixed(2)}`}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
