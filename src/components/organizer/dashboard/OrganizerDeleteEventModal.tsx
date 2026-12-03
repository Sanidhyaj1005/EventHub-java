import React from 'react';
import { X, Trash2 } from 'lucide-react';

interface OrganizerDeleteEventModalProps {
  isOpen: boolean;
  eventTitle: string;
  onClose: () => void;
  onConfirmDelete: () => void;
}

export const OrganizerDeleteEventModal: React.FC<OrganizerDeleteEventModalProps> = ({
  isOpen,
  eventTitle,
  onClose,
  onConfirmDelete,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in duration-150">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-sm w-full p-6 space-y-4">
        <div className="flex items-start justify-between">
          <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
            <Trash2 className="w-5 h-5" />
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-1">
          <h3 className="text-base font-bold text-slate-900">Delete Event</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Are you sure you want to delete <strong className="text-slate-800">"{eventTitle}"</strong>? All associated registrations, ticket allocations, and attendee threads will be cancelled.
          </p>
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
            type="button"
            onClick={onConfirmDelete}
            className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors shadow-xs"
          >
            Delete Event
          </button>
        </div>
      </div>
    </div>
  );
};
