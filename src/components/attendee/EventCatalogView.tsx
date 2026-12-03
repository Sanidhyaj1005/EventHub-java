import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { EventItem } from '../../types';
import { CheckoutModal } from './CheckoutModal';
import {
  Search,
  Calendar,
  MapPin,
  Clock,
  Ticket,
  ChevronRight,
  User as UserIcon,
  Tag,
  X,
  Filter,
} from 'lucide-react';

export const EventCatalogView: React.FC = () => {
  const { events } = useApp();

  // ADM-8: ONLY approved events are publicly visible and open for registration!
  const approvedEvents = events.filter(e => e.status === 'Approved');

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState<'date' | 'price-asc' | 'price-desc'>('date');

  // Modal states
  const [inspectedEvent, setInspectedEvent] = useState<EventItem | null>(null);
  const [checkoutEvent, setCheckoutEvent] = useState<EventItem | null>(null);

  const categories = ['all', 'Technology', 'Design', 'Engineering', 'Finance', 'Security'];

  const filteredEvents = approvedEvents.filter(evt => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      evt.title.toLowerCase().includes(query) ||
      evt.description.toLowerCase().includes(query) ||
      evt.venue.toLowerCase().includes(query) ||
      evt.address.toLowerCase().includes(query);

    const matchesCategory = categoryFilter === 'all' || evt.category === categoryFilter;

    return matchesSearch && matchesCategory;
  });

  const sortedEvents = [...filteredEvents].sort((a, b) => {
    if (sortBy === 'date') {
      return new Date(a.date).getTime() - new Date(b.date).getTime();
    }
    const minPriceA = Math.min(...a.ticketTiers.map(t => t.price));
    const minPriceB = Math.min(...b.ticketTiers.map(t => t.price));
    if (sortBy === 'price-asc') return minPriceA - minPriceB;
    return minPriceB - minPriceA;
  });

  return (
    <div className="space-y-6">
      {/* Hero header */}
      <div className="py-6 border-b border-slate-200">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">
          Discover & Register for Premier Events
        </h1>
        <p className="text-xs text-slate-500 mt-1 max-w-2xl">
          ATT-1 & ADM-8: Browse curated, admin-approved conferences, design summits, and technical masterclasses.
        </p>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search events by title, venue, or topics..."
            className="w-full text-xs pl-9 pr-3 py-2 rounded-lg border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-slate-900"
          />
        </div>

        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          {/* Category tabs */}
          <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
            {categories.map(cat => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize transition-colors whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat === 'all' ? 'All Domains' : cat}
              </button>
            ))}
          </div>

          {/* Sort Select */}
          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value as any)}
            className="text-xs px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 focus:outline-none shrink-0"
          >
            <option value="date">Upcoming Earliest</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>

      {/* Events Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {sortedEvents.length === 0 ? (
          <div className="col-span-full p-12 text-center bg-white rounded-xl border border-slate-200 space-y-2">
            <Calendar className="w-8 h-8 text-slate-300 mx-auto" />
            <p className="text-sm font-semibold text-slate-800">No approved events found</p>
            <p className="text-xs text-slate-500">
              Try adjusting your search criteria or domain category filters.
            </p>
          </div>
        ) : (
          sortedEvents.map(evt => {
            const minPrice = Math.min(...evt.ticketTiers.map(t => t.price));
            const maxPrice = Math.max(...evt.ticketTiers.map(t => t.price));
            const hasFree = evt.ticketTiers.some(t => t.price === 0);
            const totalRemaining = evt.ticketTiers.reduce((acc, t) => acc + (t.quantity - t.sold), 0);
            const isSoldOut = totalRemaining <= 0;

            return (
              <div
                key={evt.id}
                className="bg-white rounded-xl border border-slate-200 overflow-hidden flex flex-col justify-between hover:border-slate-300 transition-all shadow-xs group"
              >
                <div>
                  {/* Banner */}
                  <div className="h-44 relative bg-slate-100 overflow-hidden">
                    <img
                      src={evt.bannerUrl}
                      alt={evt.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                    />
                    <div className="absolute top-2.5 left-2.5">
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-slate-900/80 text-white backdrop-blur-xs">
                        {evt.category}
                      </span>
                    </div>
                  </div>

                  {/* Body */}
                  <div className="p-4 space-y-2.5">
                    {/* Unboxed metadata discipline */}
                    <div className="text-xs text-slate-500 flex items-center gap-2">
                      <span className="font-mono">{evt.date}</span>
                      <span aria-hidden="true">·</span>
                      <span>{evt.time}</span>
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 leading-snug line-clamp-2">
                      {evt.title}
                    </h3>

                    <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                      {evt.description}
                    </p>

                    <div className="flex items-center gap-1.5 text-xs text-slate-500 pt-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{evt.venue}</span>
                    </div>
                  </div>
                </div>

                {/* Footer Pricing & CTA */}
                <div className="p-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">
                      Tickets From
                    </div>
                    <div className="text-sm font-bold text-slate-900 font-mono tabular-nums">
                      {hasFree && minPrice === 0 ? (
                        <span>Free <span className="text-xs text-slate-400 font-normal">to ${maxPrice}</span></span>
                      ) : minPrice === maxPrice ? (
                        `$${minPrice}`
                      ) : (
                        `$${minPrice} - $${maxPrice}`
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setInspectedEvent(evt)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors cursor-pointer"
                    >
                      Details
                    </button>
                    <button
                      type="button"
                      disabled={isSoldOut}
                      onClick={() => setCheckoutEvent(evt)}
                      className="px-3.5 py-1.5 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isSoldOut ? 'Sold Out' : 'Register'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Inspect Event Modal */}
      {inspectedEvent && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xl max-w-xl w-full my-8 overflow-hidden">
            <div className="relative h-48 bg-slate-100">
              <img
                src={inspectedEvent.bannerUrl}
                alt={inspectedEvent.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                onClick={() => setInspectedEvent(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-slate-900/60 text-white hover:bg-slate-900 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">
                  {inspectedEvent.category}
                </span>
                <h2 className="text-lg font-bold text-slate-900 mt-1">{inspectedEvent.title}</h2>
              </div>

              <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-xs space-y-1.5 text-slate-700">
                <div className="flex items-center gap-2">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{inspectedEvent.date} at {inspectedEvent.time}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{inspectedEvent.venue} · {inspectedEvent.address}</span>
                </div>
                <div className="flex items-center gap-2">
                  <UserIcon className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>Organized by {inspectedEvent.organizerName}</span>
                </div>
              </div>

              <div>
                <h4 className="text-xs font-semibold text-slate-900 mb-1">About the Event</h4>
                <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-wrap">
                  {inspectedEvent.description}
                </p>
              </div>

              {/* Tiers list */}
              <div>
                <h4 className="text-xs font-semibold text-slate-900 mb-2">Available Tiers</h4>
                <div className="space-y-2">
                  {inspectedEvent.ticketTiers.map(tier => {
                    const rem = tier.quantity - tier.sold;
                    return (
                      <div
                        key={tier.id}
                        className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="font-semibold text-slate-900">{tier.name}</div>
                          <div className="text-[11px] text-slate-500">{tier.description}</div>
                        </div>
                        <div className="text-right">
                          <div className="font-mono font-bold text-slate-900">
                            {tier.price === 0 ? 'FREE' : `$${tier.price.toFixed(2)}`}
                          </div>
                          <div className="text-[10px] text-slate-500">
                            {rem <= 0 ? 'Sold Out' : `${rem} seats left`}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setInspectedEvent(null)}
                  className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const evt = inspectedEvent;
                    setInspectedEvent(null);
                    setCheckoutEvent(evt);
                  }}
                  className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  Proceed to Register
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Checkout Modal (ATT-4 to ATT-7) */}
      {checkoutEvent && (
        <CheckoutModal
          isOpen={true}
          event={checkoutEvent}
          onClose={() => setCheckoutEvent(null)}
        />
      )}
    </div>
  );
};
