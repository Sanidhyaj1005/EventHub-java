import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { EventItem, EventStatus } from '../../types';
import { ConfirmModal } from '../common/ConfirmModal';
import {
  Calendar,
  Plus,
  Edit2,
  Trash2,
  MapPin,
  Clock,
  AlertCircle,
  RotateCcw,
  X,
  Image,
  Ticket,
} from 'lucide-react';

export const EventManagementView: React.FC = () => {
  const {
    currentUser,
    events,
    createEvent,
    updateEvent,
    deleteEvent,
    resubmitEvent,
    addToast,
  } = useApp();

  const myEvents = events.filter(e => e.organizerId === currentUser.id);

  // Modals
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState<EventItem | null>(null);
  const [eventToDelete, setEventToDelete] = useState<EventItem | null>(null);

  // Form states for creation
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Technology');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('09:00');
  const [venue, setVenue] = useState('');
  const [address, setAddress] = useState('');
  const [bannerUrl, setBannerUrl] = useState('https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=80');

  // Initial ticket tier in creation
  const [tierName, setTierName] = useState('General Admission');
  const [tierPrice, setTierPrice] = useState(99);
  const [tierQuantity, setTierQuantity] = useState(100);

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim() || !description.trim() || !date || !time || !venue.trim()) {
      addToast('error', 'Missing Fields', 'All fields marked with an asterisk are required.');
      return;
    }

    // ORG-4: Validate date is not in the past
    const selectedDateTime = new Date(`${date}T${time}`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDateTime < today) {
      addToast('error', 'Invalid Date', 'Event date cannot be in the past. Please select an upcoming date.');
      return;
    }

    const res = createEvent({
      title: title.trim(),
      description: description.trim(),
      category,
      date,
      time,
      venue: venue.trim(),
      address: address.trim() || venue.trim(),
      bannerUrl,
      ticketTiers: [
        {
          id: '',
          eventId: '',
          name: tierName.trim() || 'General Admission',
          price: Number(tierPrice) || 0,
          quantity: Number(tierQuantity) || 50,
          sold: 0,
          description: 'Standard admission pass.',
        },
      ],
    });

    if (res.success) {
      setCreateModalOpen(false);
      // Reset form
      setTitle('');
      setDescription('');
      setDate('');
      setVenue('');
      setAddress('');
    } else {
      addToast('error', 'Creation Failed', res.error || 'Could not create event.');
    }
  };

  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingEvent) return;

    if (!editingEvent.title.trim() || !editingEvent.description.trim() || !editingEvent.venue.trim()) {
      addToast('error', 'Missing Information', 'Title, description, and venue are required.');
      return;
    }

    updateEvent(editingEvent.id, {
      title: editingEvent.title.trim(),
      description: editingEvent.description.trim(),
      category: editingEvent.category,
      date: editingEvent.date,
      time: editingEvent.time,
      venue: editingEvent.venue.trim(),
      address: editingEvent.address.trim(),
      bannerUrl: editingEvent.bannerUrl,
    });

    setEditingEvent(null);
  };

  const confirmDelete = () => {
    if (eventToDelete) {
      deleteEvent(eventToDelete.id);
      setEventToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">My Events Directory</h1>
          <p className="text-xs text-slate-500 mt-1">
            ORG-1 to ORG-4: Create, update, and manage your events. New events undergo admin review before publishing.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setCreateModalOpen(true)}
          className="px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Create New Event</span>
        </button>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {myEvents.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-xl border border-slate-200 space-y-3">
            <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
            <h3 className="text-sm font-semibold text-slate-800">No events found</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              You have not created any events yet. Click below to craft your first event proposal.
            </p>
            <button
              onClick={() => setCreateModalOpen(true)}
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Create Event</span>
            </button>
          </div>
        ) : (
          myEvents.map(evt => {
            const totalCapacity = evt.ticketTiers.reduce((acc, t) => acc + t.quantity, 0);
            const totalSold = evt.ticketTiers.reduce((acc, t) => acc + t.sold, 0);

            return (
              <div
                key={evt.id}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-all shadow-xs"
              >
                <div>
                  {/* Banner */}
                  <div className="h-36 relative bg-slate-100 overflow-hidden">
                    <img
                      src={evt.bannerUrl}
                      alt={evt.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-2.5 right-2.5">
                      <span className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium backdrop-blur-xs ${
                        evt.status === 'Approved' ? 'bg-emerald-500/90 text-white' :
                        evt.status === 'Pending' ? 'bg-amber-500/90 text-white' :
                        evt.status === 'Rejected' ? 'bg-rose-500/90 text-white' :
                        'bg-slate-800/90 text-white'
                      }`}>
                        {evt.status}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 space-y-2.5">
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span>{evt.category}</span>
                      <span>·</span>
                      <span className="font-mono">{evt.date} at {evt.time}</span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-1">{evt.title}</h3>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {evt.description}
                    </p>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-1">
                      <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
                      <span className="truncate">{evt.venue}</span>
                    </div>

                    {/* Rejection notice if applicable */}
                    {evt.status === 'Rejected' && evt.rejectionReason && (
                      <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-xs space-y-1.5">
                        <div className="font-semibold text-rose-800 flex items-center gap-1">
                          <AlertCircle className="w-3.5 h-3.5 text-rose-600" />
                          <span>Admin Feedback:</span>
                        </div>
                        <p className="text-rose-700 text-[11px] leading-relaxed">{evt.rejectionReason}</p>
                        <button
                          type="button"
                          onClick={() => resubmitEvent(evt.id)}
                          className="w-full py-1 text-center text-xs font-semibold text-rose-900 bg-white border border-rose-200 rounded hover:bg-rose-100 transition-colors flex items-center justify-center gap-1"
                        >
                          <RotateCcw className="w-3 h-3" />
                          <span>Resubmit Proposal</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer details & Actions */}
                <div className="p-4 pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <div className="font-mono tabular-nums text-slate-600 text-[11px]">
                    <strong>{totalSold}</strong> / {totalCapacity} tickets
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => setEditingEvent(evt)}
                      className="p-1.5 text-slate-500 hover:text-slate-900 rounded-md hover:bg-slate-100 transition-colors"
                      title="Edit Event"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setEventToDelete(evt)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors"
                      title="Delete Event"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Create Event Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-xl w-full my-8 overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Create Event Proposal</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  ORG-1 to ORG-4: Enter event details. Date must be in the future.
                </p>
              </div>
              <button
                onClick={() => setCreateModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={e => setTitle(e.target.value)}
                  placeholder="e.g., Autonomous Systems Engineering Summit"
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Category *</label>
                  <select
                    value={category}
                    onChange={e => setCategory(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white"
                  >
                    <option value="Technology">Technology</option>
                    <option value="Design">Design</option>
                    <option value="Engineering">Engineering</option>
                    <option value="Finance">Finance</option>
                    <option value="Security">Security</option>
                    <option value="Community">Community</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Cover Banner URL</label>
                  <input
                    type="url"
                    value={bannerUrl}
                    onChange={e => setBannerUrl(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 truncate"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Description *</label>
                <textarea
                  required
                  rows={3}
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  placeholder="Comprehensive event brief, agenda topics, and speaker highlights..."
                  className="w-full text-xs p-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">
                    Event Date (Future date required) *
                  </label>
                  <input
                    type="date"
                    required
                    value={date}
                    onChange={e => setDate(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Start Time *</label>
                  <input
                    type="time"
                    required
                    value={time}
                    onChange={e => setTime(e.target.value)}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Venue / Building *</label>
                  <input
                    type="text"
                    required
                    value={venue}
                    onChange={e => setVenue(e.target.value)}
                    placeholder="Grand Ballroom, Hilton Center"
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Street Address</label>
                  <input
                    type="text"
                    value={address}
                    onChange={e => setAddress(e.target.value)}
                    placeholder="123 Convention Way, City, State"
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>

              {/* Initial Ticket Tier Setup */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-2">
                <div className="text-xs font-semibold text-slate-900 flex items-center gap-1.5">
                  <Ticket className="w-3.5 h-3.5 text-slate-700" />
                  <span>Initial Ticket Tier</span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-0.5">Tier Name</label>
                    <input
                      type="text"
                      value={tierName}
                      onChange={e => setTierName(e.target.value)}
                      className="w-full text-xs p-1.5 bg-white border border-slate-200 rounded"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-0.5">Price ($0 for Free)</label>
                    <input
                      type="number"
                      min="0"
                      value={tierPrice}
                      onChange={e => setTierPrice(Number(e.target.value))}
                      className="w-full text-xs p-1.5 bg-white border border-slate-200 rounded font-mono tabular-nums"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] text-slate-600 mb-0.5">Total Capacity</label>
                    <input
                      type="number"
                      min="1"
                      value={tierQuantity}
                      onChange={e => setTierQuantity(Number(e.target.value))}
                      className="w-full text-xs p-1.5 bg-white border border-slate-200 rounded font-mono tabular-nums"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setCreateModalOpen(false)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  Submit for Approval
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Event Modal */}
      {editingEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-xl w-full my-8 overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-slate-900">Edit Event Information</h3>
                <p className="text-xs text-slate-500 mt-0.5">ORG-2: Modify dates, venue, or description</p>
              </div>
              <button
                onClick={() => setEditingEvent(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Event Title</label>
                <input
                  type="text"
                  required
                  value={editingEvent.title}
                  onChange={e => setEditingEvent({ ...editingEvent, title: e.target.value })}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Description</label>
                <textarea
                  required
                  rows={3}
                  value={editingEvent.description}
                  onChange={e => setEditingEvent({ ...editingEvent, description: e.target.value })}
                  className="w-full text-xs p-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Event Date</label>
                  <input
                    type="date"
                    required
                    value={editingEvent.date}
                    onChange={e => setEditingEvent({ ...editingEvent, date: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    required
                    value={editingEvent.time}
                    onChange={e => setEditingEvent({ ...editingEvent, time: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Venue</label>
                  <input
                    type="text"
                    required
                    value={editingEvent.venue}
                    onChange={e => setEditingEvent({ ...editingEvent, venue: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Address</label>
                  <input
                    type="text"
                    value={editingEvent.address}
                    onChange={e => setEditingEvent({ ...editingEvent, address: e.target.value })}
                    className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Cover Image URL</label>
                <input
                  type="url"
                  value={editingEvent.bannerUrl}
                  onChange={e => setEditingEvent({ ...editingEvent, bannerUrl: e.target.value })}
                  className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingEvent(null)}
                  className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={!!eventToDelete}
        title="Delete Event"
        description={`Are you sure you want to delete "${eventToDelete?.title}"? All ticket allocations and registrations for this event will be cancelled.`}
        confirmLabel="Delete Event"
        cancelLabel="Keep Event"
        isDestructive={true}
        onConfirm={confirmDelete}
        onCancel={() => setEventToDelete(null)}
      />
    </div>
  );
};
