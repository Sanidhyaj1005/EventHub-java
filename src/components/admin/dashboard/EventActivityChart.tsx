import React, { useState } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';
import { useApp } from '../../../context/AppContext';

export const EventActivityChart: React.FC = () => {
  const { events, orders } = useApp();
  const [timeframe, setTimeframe] = useState<'7 Days' | '30 Days' | '3 Months' | '1 Year'>('7 Days');

  // Compute 7 days from actual orders and events
  // Days of current week: Mon, Tue, Wed, Thu, Fri, Sat, Sun
  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const getSevenDaysData = () => {
    // Map each day of week (0=Sun, 1=Mon... in JS Date)
    const dayMap: Record<string, { events: number; registrations: number; ticketSales: number }> = {
      Mon: { events: 0, registrations: 0, ticketSales: 0 },
      Tue: { events: 0, registrations: 0, ticketSales: 0 },
      Wed: { events: 0, registrations: 0, ticketSales: 0 },
      Thu: { events: 0, registrations: 0, ticketSales: 0 },
      Fri: { events: 0, registrations: 0, ticketSales: 0 },
      Sat: { events: 0, registrations: 0, ticketSales: 0 },
      Sun: { events: 0, registrations: 0, ticketSales: 0 },
    };

    const jsDayToName = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

    // Accumulate from orders
    orders.forEach(ord => {
      const d = new Date(ord.createdAt);
      if (!isNaN(d.getTime())) {
        const dayName = jsDayToName[d.getDay()];
        if (dayMap[dayName]) {
          dayMap[dayName].registrations += 1;
          if (ord.paymentStatus === 'paid') {
            dayMap[dayName].ticketSales += ord.quantity;
          }
        }
      }
    });

    // Accumulate events
    events.forEach(evt => {
      const d = new Date(evt.date);
      if (!isNaN(d.getTime())) {
        const dayName = jsDayToName[d.getDay()];
        if (dayMap[dayName]) {
          dayMap[dayName].events += 1;
        }
      }
    });

    return daysOfWeek.map(day => ({
      name: day,
      events: dayMap[day].events,
      registrations: dayMap[day].registrations,
      ticketSales: dayMap[day].ticketSales,
    }));
  };

  const getThirtyDaysData = () => {
    // Group into 4 weeks
    const weeks = [
      { name: 'Week 1', events: 0, registrations: 0, ticketSales: 0 },
      { name: 'Week 2', events: 0, registrations: 0, ticketSales: 0 },
      { name: 'Week 3', events: 0, registrations: 0, ticketSales: 0 },
      { name: 'Week 4', events: 0, registrations: 0, ticketSales: 0 },
    ];

    orders.forEach(ord => {
      const d = new Date(ord.createdAt).getDate();
      const weekIdx = Math.min(3, Math.floor((d - 1) / 7));
      weeks[weekIdx].registrations += 1;
      if (ord.paymentStatus === 'paid') {
        weeks[weekIdx].ticketSales += ord.quantity;
      }
    });

    events.forEach((evt, idx) => {
      const weekIdx = idx % 4;
      weeks[weekIdx].events += 1;
    });

    return weeks;
  };

  const getThreeMonthsData = () => {
    const months = [
      { name: 'Aug', events: 0, registrations: 0, ticketSales: 0 },
      { name: 'Sep', events: 0, registrations: 0, ticketSales: 0 },
      { name: 'Oct', events: 0, registrations: 0, ticketSales: 0 },
    ];

    orders.forEach(ord => {
      const m = new Date(ord.createdAt).getMonth(); // 7=Aug, 8=Sep, 9=Oct
      if (m === 7) {
        months[0].registrations += 1;
        months[0].ticketSales += ord.quantity;
      } else if (m === 8) {
        months[1].registrations += 1;
        months[1].ticketSales += ord.quantity;
      } else {
        months[2].registrations += 1;
        months[2].ticketSales += ord.quantity;
      }
    });

    events.forEach(evt => {
      const m = new Date(evt.date).getMonth();
      if (m === 7) months[0].events += 1;
      else if (m === 8) months[1].events += 1;
      else months[2].events += 1;
    });

    return months;
  };

  const getOneYearData = () => {
    const quarters = [
      { name: 'Q1', events: 0, registrations: 0, ticketSales: 0 },
      { name: 'Q2', events: 0, registrations: 0, ticketSales: 0 },
      { name: 'Q3', events: 0, registrations: 0, ticketSales: 0 },
      { name: 'Q4', events: 0, registrations: 0, ticketSales: 0 },
    ];

    orders.forEach(ord => {
      const m = new Date(ord.createdAt).getMonth();
      const q = Math.floor(m / 3);
      if (quarters[q]) {
        quarters[q].registrations += 1;
        quarters[q].ticketSales += ord.quantity;
      }
    });

    events.forEach(evt => {
      const m = new Date(evt.date).getMonth();
      const q = Math.floor(m / 3);
      if (quarters[q]) {
        quarters[q].events += 1;
      }
    });

    return quarters;
  };

  const chartData =
    timeframe === '7 Days'
      ? getSevenDaysData()
      : timeframe === '30 Days'
      ? getThirtyDaysData()
      : timeframe === '3 Months'
      ? getThreeMonthsData()
      : getOneYearData();

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
      {/* Header with Title and Filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">Event Activity</h3>
          <p className="text-xs text-slate-500 mt-0.5">Events, registrations and ticket sales over time.</p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1 p-1 bg-slate-50 rounded-xl border border-slate-100 text-xs self-start sm:self-auto">
          {(['7 Days', '30 Days', '3 Months', '1 Year'] as const).map(tf => (
            <button
              key={tf}
              type="button"
              onClick={() => setTimeframe(tf)}
              className={`px-3 py-1.5 font-medium rounded-lg transition-colors cursor-pointer ${
                timeframe === tf
                  ? 'bg-white text-slate-900 shadow-xs font-semibold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="h-64 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="colorRegs" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
              </linearGradient>
              <linearGradient id="colorEvents" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#4F6BED" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#4F6BED" stopOpacity={0.0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
            <XAxis
              dataKey="name"
              axisLine={false}
              tickLine={false}
              tick={{ fontSize: 11, fill: '#64748B' }}
            />
            <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: '#64748B' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                fontSize: '12px',
              }}
            />
            <Legend
              verticalAlign="top"
              align="right"
              iconType="circle"
              wrapperStyle={{ fontSize: '11px', paddingBottom: '12px' }}
            />
            <Area
              type="monotone"
              dataKey="registrations"
              name="Registrations"
              stroke="#8B5CF6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorRegs)"
            />
            <Area
              type="monotone"
              dataKey="ticketSales"
              name="Tickets Sold"
              stroke="#10B981"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorSales)"
            />
            <Area
              type="monotone"
              dataKey="events"
              name="Events"
              stroke="#4F6BED"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorEvents)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
