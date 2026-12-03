import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { TicketTier, EventItem } from '../../types';
import {
  Ticket,
  Plus,
  Edit2,
  Trash2,
  QrCode,
  CheckCircle2,
  AlertCircle,
  X,
  Scan,
  Users,
} from 'lucide-react';

export const TicketManagementView: React.FC = () => {
  const {
    currentUser,
    events,
    orders,
    addTicketTier,
    updateTicketTier,
    deleteTicketTier,
    checkInTicket,
    addToast,
  } = useApp();

  const myEvents = events.filter(e => e.organizerId === currentUser.id);
  const [selectedEventId, setSelectedEventId] = useState<string>(myEvents[0]?.id || '');

  const activeEvent = myEvents.find(e => e.id === selectedEventId) || myEvents[0];

  // Ticket tier modal
  const [tierModalOpen, setTierModalOpen] = useState(false);
  const [editingTier, setEditingTier] = useState<TicketTier | null>(null);

  // Form states
  const [tierName, setTierName] = useState('');
  const [tierPrice, setTierPrice] = useState<number>(0);
  const [tierQuantity, setTierQuantity] = useState<number>(50);
  const [tierDescription, setTierDescription] = useState('');

  // Scanner modal state (Phase 3)
  const [scannerOpen, setScannerOpen] = useState(false);
  const [scannedCode, setScannedCode] = useState('');
  const [scanResult, setScanResult] = useState<{ success: boolean; message: string; attendeeName?: string } | null>(null);

  const openAddModal = () => {
    setEditingTier(null);
    setTierName('');
    setTierPrice(0);
    setTierQuantity(50);
    setTierDescription('');
    setTierModalOpen(true);
  };

  const openEditModal = (tier: TicketTier) => {
    setEditingTier(tier);
    setTierName(tier.name);
    setTierPrice(tier.price);
    setTierQuantity(tier.quantity);
    setTierDescription(tier.description || '');
    setTierModalOpen(true);
  };

  const handleTierSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeEvent) return;

    if (!tierName.trim()) {
      addToast('error', 'Missing Tier Name', 'Please provide a name for this ticket tier.');
      return;
    }

    if (tierQuantity < 1) {
      addToast('error', 'Invalid Quantity', 'Capacity must be at least 1 ticket.');
      return;
    }

    if (editingTier) {
      // Validate that new quantity isn't less than already sold
      if (tierQuantity < editingTier.sold) {
        addToast(
          'error',
          'Capacity Reduction Blocked',
          `Cannot reduce capacity below currently sold tickets (${editingTier.sold}).`
        );
        return;
      }

      updateTicketTier(activeEvent.id, editingTier.id, {
        name: tierName.trim(),
        price: Number(tierPrice),
        quantity: Number(tierQuantity),
        description: tierDescription.trim(),
      });
    } else {
      addTicketTier(activeEvent.id, {
        name: tierName.trim(),
        price: Number(tierPrice),
        quantity: Number(tierQuantity),
        description: tierDescription.trim(),
      });
    }

    setTierModalOpen(false);
  };

  const handleSimulateScan = (codeToScan?: string) => {
    const code = (codeToScan || scannedCode).trim();
    if (!code) return;

    const res = checkInTicket(code);
    setScanResult({
      success: res.success,
      message: res.message,
      attendeeName: res.order?.attendeeName,
    });
    setScannedCode('');
  };

  // Get orders for this event to provide convenient sample codes in scanner
  const eventOrders = orders.filter(o => o.eventId === activeEvent?.id && o.paymentStatus === 'paid');

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Ticket Tiers & Gate Check-in</h1>
          <p className="text-xs text-slate-500 mt-1">
            ORG-5 to ORG-7: Tier configurations, real-time inventory tracking, and attendee barcode check-in.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setScannerOpen(true)}
            className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Scan className="w-3.5 h-3.5 text-indigo-600" />
            <span>Gate Scanner</span>
          </button>
          <button
            type="button"
            disabled={!activeEvent}
            onClick={openAddModal}
            className="px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Ticket Tier</span>
          </button>
        </div>
      </div>

      {/* Event Selector Dropdown / Pills */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <label className="text-xs font-medium text-slate-700 whitespace-nowrap">
          Managing Tickets for Event:
        </label>
        <select
          value={selectedEventId}
          onChange={e => setSelectedEventId(e.target.value)}
          className="w-full sm:w-auto text-xs font-medium px-3 py-2 rounded-lg border border-slate-200 bg-white text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-900"
        >
          {myEvents.map(evt => (
            <option key={evt.id} value={evt.id}>
              {evt.title} ({evt.status} · {evt.date})
            </option>
          ))}
        </select>
      </div>

      {!activeEvent ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <p className="text-xs text-slate-500">No events found. Please create an event first.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Summary bar for selected event */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {(() => {
              const totalCap = activeEvent.ticketTiers.reduce((a, b) => a + b.quantity, 0);
              const totalSld = activeEvent.ticketTiers.reduce((a, b) => a + b.sold, 0);
              const remaining = totalCap - totalSld;

              return (
                <>
                  <div className="p-4 bg-white rounded-xl border border-slate-200">
                    <div className="text-xs text-slate-500">Total Ticket Capacity</div>
                    <div className="text-xl font-bold font-mono tabular-nums text-slate-900 mt-1">
                      {totalCap}
                    </div>
                  </div>
                  <div className="p-4 bg-white rounded-xl border border-slate-200">
                    <div className="text-xs text-slate-500">Tickets Dispensed</div>
                    <div className="text-xl font-bold font-mono tabular-nums text-emerald-600 mt-1">
                      {totalSld}
                    </div>
                  </div>
                  <div className="p-4 bg-white rounded-xl border border-slate-200">
                    <div className="text-xs text-slate-500">Remaining Inventory</div>
                    <div className={`text-xl font-bold font-mono tabular-nums mt-1 ${remaining === 0 ? 'text-rose-600' : 'text-slate-900'}`}>
                      {remaining} {remaining === 0 && <span className="text-xs font-sans font-normal">(Sold Out)</span>}
                    </div>
                  </div>
                </>
              );
            })()}
          </div>

          {/* Ticket Tiers Table */}
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            <div className="px-5 py-3 border-b border-slate-100 flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">Active Tiers ({activeEvent.ticketTiers.length})</h2>
              <span className="text-[11px] text-slate-500">ORG-6: Oversell prevention active</span>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-medium">
                    <th className="py-3 px-4">Tier Name & Details</th>
                    <th className="py-3 px-4">Pricing</th>
                    <th className="py-3 px-4 text-right">Sold / Capacity</th>
                    <th className="py-3 px-4 text-right">Remaining</th>
                    <th className="py-3 px-4">Inventory Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeEvent.ticketTiers.map(tier => {
                    const remaining = tier.quantity - tier.sold;
                    const isSoldOut = remaining <= 0;

                    return (
                      <tr key={tier.id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">{tier.name}</div>
                          <div className="text-[11px] text-slate-500 line-clamp-1">{tier.description || 'Standard access'}</div>
                        </td>

                        <td className="py-3 px-4">
                          <span className="font-mono tabular-nums font-semibold text-slate-900">
                            {tier.price === 0 ? (
                              <span className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded text-[11px] font-sans">
                                Free ($0)
                              </span>
                            ) : (
                              `$${tier.price.toFixed(2)}`
                            )}
                          </span>
                        </td>

                        <td className="py-3 px-4 text-right font-mono tabular-nums text-slate-700">
                          {tier.sold} / {tier.quantity}
                        </td>

                        <td className="py-3 px-4 text-right font-mono tabular-nums font-semibold text-slate-900">
                          {remaining}
                        </td>

                        <td className="py-3 px-4">
                          {isSoldOut ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold bg-rose-50 text-rose-700">
                              Sold Out
                            </span>
                          ) : remaining <= 10 ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 text-amber-700">
                              Low ({remaining} left)
                            </span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 text-emerald-700">
                              Available
                            </span>
                          )}
                        </td>

                        <td className="py-3 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => openEditModal(tier)}
                              className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
                              title="Edit Tier"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={activeEvent.ticketTiers.length <= 1 || tier.sold > 0}
                              onClick={() => deleteTicketTier(activeEvent.id, tier.id)}
                              className={`p-1.5 rounded-md transition-colors ${
                                activeEvent.ticketTiers.length <= 1 || tier.sold > 0
                                  ? 'text-slate-300 cursor-not-allowed'
                                  : 'text-slate-400 hover:text-rose-600 hover:bg-rose-50'
                              }`}
                              title={tier.sold > 0 ? 'Cannot delete tier with sold tickets' : 'Delete Tier'}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Tier Modal */}
      {tierModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  {editingTier ? 'Update Ticket Tier' : 'Configure New Ticket Tier'}
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">ORG-5 & ORG-7: Pricing, limits, and perks</p>
              </div>
              <button
                onClick={() => setTierModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleTierSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tier Name *</label>
                <input
                  type="text"
                  required
                  value={tierName}
                  onChange={e => setTierName(e.target.value)}
                  placeholder="e.g. VIP Backstage Pass, Student Admission"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Price in USD ($0 for free) *
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={tierPrice}
                    onChange={e => setTierPrice(parseFloat(e.target.value) || 0)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 font-mono tabular-nums"
                  />
                  <span className="text-[11px] text-slate-500 mt-1 block">Set $0 for Free tier</span>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Total Quantity Cap *</label>
                  <input
                    type="number"
                    min={editingTier ? editingTier.sold : 1}
                    required
                    value={tierQuantity}
                    onChange={e => setTierQuantity(parseInt(e.target.value) || 1)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 font-mono tabular-nums"
                  />
                  <span className="text-[11px] text-slate-500 mt-1 block">Prevents overselling</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Tier Description / Perks</label>
                <textarea
                  rows={2}
                  value={tierDescription}
                  onChange={e => setTierDescription(e.target.value)}
                  placeholder="Includes workshop materials, luncheon, and lounge credentials..."
                  className="w-full text-xs p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setTierModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
                >
                  {editingTier ? 'Update Tier' : 'Save Tier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Check-in Simulator Modal */}
      {scannerOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Scan className="w-4 h-4 text-indigo-600" />
                <h3 className="text-base font-semibold text-slate-900">Gate Check-in Scanner</h3>
              </div>
              <button
                onClick={() => { setScannerOpen(false); setScanResult(null); }}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-slate-600 leading-relaxed">
                Phase 3 Gate Check-in: Enter or scan an attendee’s digital ticket code to verify admittance and prevent duplicate entry.
              </p>

              {/* Code input */}
              <div className="flex gap-2">
                <input
                  type="text"
                  value={scannedCode}
                  onChange={e => setScannedCode(e.target.value)}
                  placeholder="Enter ticket code (e.g. AIS-2026-8801-ELN)"
                  className="flex-1 text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 font-mono"
                />
                <button
                  type="button"
                  onClick={() => handleSimulateScan()}
                  className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
                >
                  Verify Code
                </button>
              </div>

              {/* Scan result display */}
              {scanResult && (
                <div
                  className={`p-3.5 rounded-lg border text-xs flex items-start gap-2.5 ${
                    scanResult.success
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                      : 'bg-rose-50 border-rose-200 text-rose-900'
                  }`}
                >
                  {scanResult.success ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <div className="font-semibold">
                      {scanResult.success ? 'Access Granted' : 'Check-in Denied'}
                    </div>
                    <div className="mt-0.5">{scanResult.message}</div>
                  </div>
                </div>
              )}

              {/* Clickable Sample Tickets from this event */}
              <div className="pt-3 border-t border-slate-100">
                <span className="text-xs font-semibold text-slate-900 block mb-2">
                  Sample Registered Attendee Codes for this Event:
                </span>
                {eventOrders.length === 0 ? (
                  <p className="text-xs text-slate-400">No ticket orders found for this event yet.</p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto">
                    {eventOrders.map(order => (
                      <div
                        key={order.id}
                        className="flex items-center justify-between p-2 bg-slate-50 hover:bg-slate-100 rounded border border-slate-200 text-xs transition-colors"
                      >
                        <div className="truncate">
                          <span className="font-semibold text-slate-900">{order.attendeeName}</span>
                          <span className="text-slate-400 mx-1">·</span>
                          <span className="font-mono text-slate-600">{order.ticketCode}</span>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          {order.checkedIn ? (
                            <span className="text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded font-medium">
                              Checked In
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleSimulateScan(order.ticketCode)}
                              className="text-[11px] font-medium text-indigo-600 hover:text-indigo-800 underline"
                            >
                              Scan Ticket
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
