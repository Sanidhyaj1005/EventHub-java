import React from 'react';
import { TrendingUp, AlertCircle } from 'lucide-react';

interface OrganizerStatCardProps {
  label: string;
  value: string | number;
  changeText?: string;
  isPositive?: boolean;
  isAlert?: boolean;
  icon: React.ReactNode;
  iconBgColor?: string;
  iconColor?: string;
  subtext?: string;
}

export const OrganizerStatCard: React.FC<OrganizerStatCardProps> = ({
  label,
  value,
  changeText,
  isPositive = true,
  isAlert = false,
  icon,
  iconBgColor = 'bg-indigo-50',
  iconColor = 'text-[#4F6BED]',
  subtext,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:shadow-[0_4px_16px_rgba(0,0,0,0.06)] hover:border-slate-200 transition-all duration-200 flex flex-col justify-between">
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium text-slate-500 tracking-tight">{label}</span>
        <div className={`w-10 h-10 rounded-xl ${iconBgColor} ${iconColor} flex items-center justify-center shrink-0 shadow-2xs`}>
          {icon}
        </div>
      </div>

      <div className="mt-3">
        <div className="text-2xl font-bold font-mono text-slate-900 tracking-tight tabular-nums">
          {value}
        </div>

        {changeText && (
          <div className="mt-2 flex items-center gap-1.5 text-[11px]">
            {isAlert ? (
              <span className="flex items-center gap-1 font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                <AlertCircle className="w-3 h-3" />
                <span>{changeText}</span>
              </span>
            ) : (
              <>
                <span
                  className={`flex items-center gap-0.5 font-semibold font-mono ${
                    isPositive ? 'text-emerald-600' : 'text-rose-600'
                  }`}
                >
                  <TrendingUp className="w-3 h-3" />
                  <span>{changeText.split(' ')[0]}</span>
                </span>
                <span className="text-slate-400">
                  {changeText.split(' ').slice(1).join(' ')}
                </span>
              </>
            )}
          </div>
        )}

        {subtext && !changeText && (
          <div className="mt-2 text-[11px] font-medium text-slate-500">
            {subtext}
          </div>
        )}
      </div>
    </div>
  );
};
