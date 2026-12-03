import React, { useState, useEffect } from 'react';
import { Calendar, Clock, MapPin, Ticket, ArrowRight, Sparkles } from 'lucide-react';

interface AttendeeNextEventCardProps {
  eventName: string;
  date: string;
  time: string;
  venue: string;
  ticketId: string;
  ticketTier: string;
  targetDate: string; // ISO date string or timestamp
  onViewTicket: () => void;
  onViewEvent: () => void;
}

export const AttendeeNextEventCard: React.FC<AttendeeNextEventCardProps> = ({
  eventName,
  date,
  time,
  venue,
  ticketId,
  ticketTier,
  targetDate,
  onViewTicket,
  onViewEvent,
}) => {
  // Dynamic countdown calculation
  const [timeLeft, setTimeLeft] = useState({
    days: 9,
    hours: 14,
    minutes: 32,
    seconds: 45,
  });

  useEffect(() => {
    const calculateTime = () => {
      // 18 Oct 2026 10:00:00 GMT
      const target = new Date('2026-10-18T10:00:00').getTime();
      const now = new Date('2026-10-08T19:28:00').getTime();
      const diff = Math.max(0, target - now);

      const days = Math.floor(diff / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((diff % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    calculateTime();
    const interval = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) return { ...prev, seconds: prev.seconds - 1 };
        if (prev.minutes > 0) return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        if (prev.hours > 0) return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        if (prev.days > 0) return { ...prev, days: prev.days - 1, hours: 23, minutes: 59, seconds: 59 };
        return prev;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [targetDate]);

  return (
    <div className="relative overflow-hidden bg-white rounded-2xl border border-indigo-100/80 p-6 shadow-sm flex flex-col justify-between">
      {/* Decorative subtle background accents */}
      <div className="absolute top-0 right-0 -mr-12 -mt-12 w-48 h-48 rounded-full bg-[#4F6BED]/5 blur-2xl pointer-events-none" />

      <div className="space-y-4 relative z-10">
        {/* Top Tag & Status */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-[#4F6BED] border border-indigo-100 text-[11px] font-bold tracking-wide flex items-center gap-1.5 shadow-2xs">
              <Sparkles className="w-3 h-3 text-[#4F6BED]" />
              <span>YOUR NEXT EVENT</span>
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-semibold border border-emerald-200/60">
              Confirmed
            </span>
          </div>

          <div className="text-[11px] font-mono text-slate-500">
            ID: <span className="font-semibold text-slate-700">{ticketId}</span>
          </div>
        </div>

        {/* Event Main Details */}
        <div>
          <h3 className="text-xl sm:text-2xl font-bold text-[#0B1230] tracking-tight leading-snug">
            {eventName}
          </h3>
          <div className="mt-2.5 flex flex-wrap items-center gap-y-2 gap-x-4 text-xs text-slate-600">
            <div className="flex items-center gap-1.5 font-medium">
              <Calendar className="w-3.5 h-3.5 text-[#4F6BED]" />
              <span>{date}</span>
            </div>
            <div className="flex items-center gap-1.5 font-medium">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              <span>{time}</span>
            </div>
            <div className="flex items-center gap-1.5 font-medium">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{venue}</span>
            </div>
          </div>
        </div>

        {/* Live Countdown Blocks */}
        <div className="pt-2">
          <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2">
            Event Starts In
          </div>
          <div className="grid grid-cols-4 gap-2 sm:gap-3 max-w-sm">
            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 text-center shadow-xs">
              <div className="text-lg sm:text-xl font-bold font-mono text-[#0B1230]">
                {String(timeLeft.days).padStart(2, '0')}
              </div>
              <div className="text-[10px] uppercase font-semibold text-slate-400 mt-0.5">Days</div>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 text-center shadow-xs">
              <div className="text-lg sm:text-xl font-bold font-mono text-[#0B1230]">
                {String(timeLeft.hours).padStart(2, '0')}
              </div>
              <div className="text-[10px] uppercase font-semibold text-slate-400 mt-0.5">Hours</div>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 text-center shadow-xs">
              <div className="text-lg sm:text-xl font-bold font-mono text-[#0B1230]">
                {String(timeLeft.minutes).padStart(2, '0')}
              </div>
              <div className="text-[10px] uppercase font-semibold text-slate-400 mt-0.5">Mins</div>
            </div>

            <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-2.5 text-center shadow-xs">
              <div className="text-lg sm:text-xl font-bold font-mono text-[#D946EF]">
                {String(timeLeft.seconds).padStart(2, '0')}
              </div>
              <div className="text-[10px] uppercase font-semibold text-slate-400 mt-0.5">Secs</div>
            </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="mt-6 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3 relative z-10">
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-500">Tier:</span>
          <span className="px-2 py-0.5 rounded-full bg-slate-50 text-slate-800 font-semibold border border-slate-200 shadow-2xs">
            {ticketTier}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onViewEvent}
            className="px-3.5 py-2 text-xs font-semibold text-slate-700 bg-white hover:bg-slate-50 rounded-xl border border-slate-200 transition-all cursor-pointer shadow-2xs"
          >
            View Event
          </button>
          <button
            type="button"
            onClick={onViewTicket}
            className="px-4 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 flex items-center gap-1.5 cursor-pointer"
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>View Ticket</span>
          </button>
        </div>
      </div>
    </div>
  );
};
