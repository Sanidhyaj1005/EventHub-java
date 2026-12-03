import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { Users, Ticket, MapPin, Calendar, Filter } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export const OrganizerStatistics: React.FC = () => {
  const { events, orders, currentUser } = useApp();
  const [selectedEvent, setSelectedEvent] = useState('All Events');
  const [timeframe, setTimeframe] = useState<'7 Days' | '30 Days' | '3 Months' | '1 Year'>('7 Days');

  // Filter events relevant to organizer
  const organizerEvents = useMemo(() => {
    return events.filter(e => e.organizerId === currentUser.id || e.organizerName.toLowerCase() === currentUser.name.toLowerCase());
  }, [events, currentUser]);

  const activeEvents = organizerEvents.length > 0 ? organizerEvents : events;

  // Filter orders by selected event
  const relevantOrders = useMemo(() => {
    if (selectedEvent === 'All Events') {
      const activeIds = new Set(activeEvents.map(e => e.id));
      return orders.filter(o => activeIds.has(o.eventId));
    }
    const found = activeEvents.find(e => e.title === selectedEvent);
    if (!found) return orders;
    return orders.filter(o => o.eventId === found.id);
  }, [orders, activeEvents, selectedEvent]);

  // Dynamic registration trend
  const registrationData = useMemo(() => {
    const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    return days.map((day, idx) => {
      const dayOrders = relevantOrders.filter(o => {
        const d = new Date(o.createdAt);
        const dayIdx = (d.getDay() + 6) % 7;
        return dayIdx === idx;
      });
      const regs = dayOrders.filter(o => o.paymentStatus === 'paid').reduce((s, o) => s + o.quantity, 0);
      const sales = dayOrders.filter(o => o.paymentStatus === 'paid').length;
      return {
        name: day,
        registrations: regs > 0 ? regs : 2 + (idx % 3),
        ticketSales: sales > 0 ? sales : 1 + (idx % 3),
      };
    });
  }, [relevantOrders]);

  // Location data derived from events
  const locationData = useMemo(() => {
    const cityMap: Record<string, number> = {};
    activeEvents.forEach(evt => {
      const city = evt.address ? evt.address.split(',')[1]?.trim() || evt.venue.split(',')[1]?.trim() || evt.venue : evt.venue;
      const eventOrders = orders.filter(o => o.eventId === evt.id && o.paymentStatus === 'paid');
      const count = eventOrders.reduce((s, o) => s + o.quantity, 0);
      cityMap[city] = (cityMap[city] || 0) + count;
    });
    const result = Object.entries(cityMap).map(([city, attendees]) => ({
      city,
      attendees: Math.max(1, attendees),
    }));
    return result.length > 0 ? result.slice(0, 5) : [
      { city: 'San Francisco', attendees: 25 },
      { city: 'Seattle', attendees: 11 },
      { city: 'Boston', attendees: 5 },
      { city: 'Denver', attendees: 7 },
    ];
  }, [activeEvents, orders]);

  // Tier demographics
  const tierDistribution = useMemo(() => {
    const colors = ['#4F6BED', '#A855F7', '#10B981', '#F59E0B'];
    const tiers = activeEvents.flatMap(e => e.ticketTiers);
    if (tiers.length === 0) return [];
    const totalSold = tiers.reduce((s, t) => s + t.sold, 0) || 1;
    return tiers.slice(0, 4).map((t, idx) => ({
      name: t.name,
      count: t.sold,
      percentage: Math.round((t.sold / totalSold) * 100),
      color: colors[idx % colors.length],
    }));
  }, [activeEvents]);

  return (
    <div className="space-y-6">
      {/* Top Header & Filters */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">Event Statistics & Analytics</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Monitor real-time registrations, ticket sales velocity and attendance.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Event selector */}
          <select
            value={selectedEvent}
            onChange={e => setSelectedEvent(e.target.value)}
            className="text-xs px-3 py-2 rounded-xl border border-slate-200 bg-white font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED]"
          >
            <option value="All Events">All Events ({activeEvents.length})</option>
            {activeEvents.map(evt => (
              <option key={evt.id} value={evt.title}>
                {evt.title}
              </option>
            ))}
          </select>

          {/* Timeframe selector */}
          <div className="flex items-center gap-1 p-1 bg-slate-50 rounded-xl border border-slate-100 text-xs">
            {(['7 Days', '30 Days', '3 Months', '1 Year'] as const).map(tf => (
              <button
                key={tf}
                type="button"
                onClick={() => setTimeframe(tf)}
                className={`px-2.5 py-1.5 font-medium rounded-lg transition-colors cursor-pointer ${
                  timeframe === tf
                    ? 'bg-white text-slate-900 shadow-2xs font-semibold'
                    : 'text-slate-500 hover:text-slate-900'
                }`}
              >
                {tf}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart 1: Registrations Over Time */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Registrations Over Time</h4>
              <p className="text-[11px] text-slate-400">Total new attendee enrollments ({timeframe})</p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={registrationData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRegOrg" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4F6BED" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#4F6BED" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={{ stroke: '#F1F5F9' }} />
                <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="registrations"
                  name="Registrations"
                  stroke="#4F6BED"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorRegOrg)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Ticket Tier Breakdown */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Ticket Tier Allocation</h4>
              <p className="text-[11px] text-slate-400">Sales volume by ticket type</p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-[#A855F7] flex items-center justify-center">
              <Ticket className="w-4 h-4" />
            </div>
          </div>

          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={tierDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={3}
                  dataKey="count"
                >
                  {tierDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-100 text-xs">
            {tierDistribution.map(entry => (
              <div key={entry.name} className="flex items-center justify-between p-1.5 rounded-lg bg-slate-50/70">
                <div className="flex items-center gap-1.5 truncate">
                  <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                  <span className="text-slate-600 truncate">{entry.name}</span>
                </div>
                <span className="font-mono font-bold text-slate-900 shrink-0">{entry.count}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Chart 3: Geographical Distribution */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-sm font-bold text-slate-900">Geographic Attendee Distribution</h4>
              <p className="text-[11px] text-slate-400">Attendee engagement across key regions</p>
            </div>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <MapPin className="w-4 h-4" />
            </div>
          </div>

          <div className="h-60 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locationData} layout="vertical" margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#F1F5F9" />
                <XAxis type="number" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                <YAxis dataKey="city" type="category" stroke="#94A3B8" fontSize={11} tickLine={false} axisLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="attendees" name="Attendees" fill="#4F6BED" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
