import React from 'react';

interface AttendeeStatCardProps {
  label: string;
  value: string | number;
  subtext: string;
  icon: React.ReactNode;
  iconBgColor?: string;
  iconColor?: string;
  badge?: string;
  onClick?: () => void;
}

export const AttendeeStatCard: React.FC<AttendeeStatCardProps> = ({
  label,
  value,
  subtext,
  icon,
  iconBgColor = 'bg-indigo-50',
  iconColor = 'text-[#4F6BED]',
  badge,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-2xl border border-slate-100 p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:border-slate-200 transition-all duration-200 flex flex-col justify-between ${
        onClick ? 'cursor-pointer group' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium text-slate-500 tracking-tight group-hover:text-slate-800 transition-colors">
          {label}
        </span>
        <div
          className={`w-10 h-10 rounded-xl ${iconBgColor} ${iconColor} flex items-center justify-center shrink-0 shadow-2xs group-hover:scale-105 transition-transform`}
        >
          {icon}
        </div>
      </div>

      <div className="mt-3">
        <div className="flex items-baseline gap-2">
          <span className="text-2xl font-bold font-mono text-[#0B1230] tracking-tight tabular-nums">
            {value}
          </span>
          {badge && (
            <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-[#4F6BED] text-[10px] font-semibold font-mono">
              {badge}
            </span>
          )}
        </div>
        <p className="text-[11px] text-slate-400 mt-1">{subtext}</p>
      </div>
    </div>
  );
};
