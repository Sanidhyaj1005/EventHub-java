import React from 'react';
import {
  CheckCircle2,
  CalendarPlus,
  UserCheck,
  Settings,
  UserPlus,
  XCircle,
  Clock,
  ArrowRight,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';

interface RecentActivityProps {
  onViewAll?: () => void;
}

export const RecentActivity: React.FC<RecentActivityProps> = ({ onViewAll }) => {
  const { activityLogs } = useApp();

  const formatTimeAgo = (ts: string) => {
    const diff = Math.max(0, (Date.now() - new Date(ts).getTime()) / 1000);
    if (diff < 60) return 'Just now';
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  const getLogType = (action: string) => {
    if (action.includes('Approve')) return 'approve';
    if (action.includes('Reject')) return 'reject';
    if (action.includes('Created Event') || action.includes('Event')) return 'create_event';
    if (action.includes('Ticket') || action.includes('Purchased') || action.includes('RSVP')) return 'register';
    if (action.includes('User')) return 'user';
    return 'settings';
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'approve':
        return <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />;
      case 'create_event':
        return <CalendarPlus className="w-3.5 h-3.5 text-[#4F6BED]" />;
      case 'register':
        return <UserCheck className="w-3.5 h-3.5 text-blue-600" />;
      case 'settings':
        return <Settings className="w-3.5 h-3.5 text-purple-600" />;
      case 'user':
        return <UserPlus className="w-3.5 h-3.5 text-indigo-600" />;
      case 'reject':
        return <XCircle className="w-3.5 h-3.5 text-rose-600" />;
      default:
        return <Clock className="w-3.5 h-3.5 text-slate-500" />;
    }
  };

  const getBg = (type: string) => {
    switch (type) {
      case 'approve':
        return 'bg-emerald-50';
      case 'create_event':
        return 'bg-indigo-50';
      case 'register':
        return 'bg-blue-50';
      case 'settings':
        return 'bg-purple-50';
      case 'user':
        return 'bg-indigo-50';
      case 'reject':
        return 'bg-rose-50';
      default:
        return 'bg-slate-50';
    }
  };

  const displayLogs = activityLogs.slice(0, 6);

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">Recent Activity</h3>
          <p className="text-xs text-slate-500 mt-0.5">Live platform operations audit trail</p>
        </div>

        {onViewAll && (
          <button
            type="button"
            onClick={onViewAll}
            className="text-xs font-semibold text-[#4F6BED] hover:text-[#D946EF] flex items-center gap-1 cursor-pointer transition-colors"
          >
            <span>View All Activity</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <div className="space-y-3">
        {displayLogs.map(log => {
          const logType = getLogType(log.action);
          return (
            <div key={log.id} className="flex items-start gap-3 p-2 rounded-xl hover:bg-slate-50/70 transition-colors">
              <div className={`w-7 h-7 rounded-lg ${getBg(logType)} flex items-center justify-center shrink-0 mt-0.5`}>
                {getIcon(logType)}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-800 leading-snug line-clamp-1">
                  <span className="font-semibold">{log.actorName}:</span> {log.action} - {log.details}
                </p>
                <span className="text-[11px] text-slate-400 font-mono mt-0.5 block flex items-center gap-1">
                  <Clock className="w-2.5 h-2.5" />
                  <span>{formatTimeAgo(log.timestamp)}</span>
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
