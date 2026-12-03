import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';

interface RejectEventModalProps {
  isOpen: boolean;
  eventTitle: string;
  onClose: () => void;
  onConfirmReject: (reason: string) => void;
}

export const RejectEventModal: React.FC<RejectEventModalProps> = ({
  isOpen,
  eventTitle,
  onClose,
  onConfirmReject,
}) => {
  const [reason, setReason] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    if (!reason.trim()) {
      setErrorMessage('Please provide a specific rejection reason so the organizer can fix issues.');
      return;
    }
    onConfirmReject(reason.trim());
    setReason('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-md w-full overflow-hidden">
        <div className="p-6">
          <div className="flex items-start justify-between gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-bold text-slate-900">Reject Event</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Provide feedback to the organizer for "{eventTitle}".
              </p>
            </div>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            {errorMessage && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 font-medium">
                {errorMessage}
              </div>
            )}
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                Reason for rejection
              </label>
              <textarea
                required
                rows={4}
                value={reason}
                onChange={e => setReason(e.target.value)}
                placeholder="State specific issues (e.g. Missing venue safety permits, inappropriate ticket pricing, copyright concern)..."
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 resize-none text-slate-800"
              />
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors shadow-xs"
              >
                Reject Event
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};
