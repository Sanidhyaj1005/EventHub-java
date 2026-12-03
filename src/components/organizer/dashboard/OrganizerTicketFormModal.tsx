import React, { useState, useEffect } from 'react';
import { X, Ticket, Calendar, IndianRupee } from 'lucide-react';

export interface OrganizerTicketItem {
  id: string;
  name: string;
  eventName: string;
  price: number;
  totalQuantity: number;
  sold: number;
  remaining: number;
  status: 'Active' | 'Paused' | 'Sold Out';
  startDate?: string;
  endDate?: string;
}

interface OrganizerTicketFormModalProps {
  isOpen: boolean;
  ticketToEdit: OrganizerTicketItem | null;
  eventsList: string[];
  onClose: () => void;
  onSave: (ticketData: Partial<OrganizerTicketItem>) => void;
}

export const OrganizerTicketFormModal: React.FC<OrganizerTicketFormModalProps> = ({
  isOpen,
  ticketToEdit,
  eventsList,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [eventName, setEventName] = useState(eventsList[0] || '');
  const [price, setPrice] = useState<number>(499);
  const [quantity, setQuantity] = useState<number>(200);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    if (ticketToEdit) {
      setName(ticketToEdit.name);
      setEventName(ticketToEdit.eventName);
      setPrice(ticketToEdit.price);
      setQuantity(ticketToEdit.totalQuantity);
      setStartDate(ticketToEdit.startDate || '');
      setEndDate(ticketToEdit.endDate || '');
    } else {
      setName('');
      setEventName(eventsList[0] || '');
      setPrice(499);
      setQuantity(200);
      setStartDate('');
      setEndDate('');
    }
  }, [ticketToEdit, eventsList, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSave({
      id: ticketToEdit?.id,
      name: name.trim(),
      eventName,
      price: Number(price) || 0,
      totalQuantity: Number(quantity) || 50,
      startDate,
      endDate,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
        <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 text-[#4F6BED] flex items-center justify-center">
              <Ticket className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {ticketToEdit ? 'Edit Ticket Tier' : 'Create Ticket Type'}
              </h3>
              <p className="text-[11px] text-slate-500">Configure tier pricing, inventory cap and sale period</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 text-slate-400 hover:text-slate-600 rounded-lg">
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Select Associated Event *
            </label>
            <select
              value={eventName}
              onChange={e => setEventName(e.target.value)}
              className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED]"
            >
              {eventsList.map(ev => (
                <option key={ev} value={ev}>
                  {ev}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Ticket Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Early Bird Pass, VIP Access, Free Student Pass"
              className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Price (₹) (0 for Free) *
              </label>
              <input
                type="number"
                min="0"
                required
                value={price}
                onChange={e => setPrice(parseFloat(e.target.value) || 0)}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED] font-mono"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                {price === 0 ? 'Tier displays as "Free"' : `Ticket fee: ₹${price}`}
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Quantity Allocation *
              </label>
              <input
                type="number"
                min="1"
                required
                value={quantity}
                onChange={e => setQuantity(parseInt(e.target.value) || 10)}
                className="w-full text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED] font-mono"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">Prevents overselling</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Sale Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={e => setStartDate(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Sale End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={e => setEndDate(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED]"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-semibold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 rounded-xl shadow-md shadow-[#4F6BED]/20"
            >
              {ticketToEdit ? 'Save Changes' : 'Create Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
