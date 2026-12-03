import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import {
  Activity,
  User as UserIcon,
  Calendar,
  Ticket,
  Sliders,
  Send,
  Filter,
} from 'lucide-react';

export const ActivityMonitoringView: React.FC = () => {
  const { activityLogs } = useApp();
  const [entityFilter, setEntityFilter] = useState<string>('all');

  const filteredLogs = activityLogs.filter(log => {
    if (entityFilter === 'all') return true;
    return log.entity === entityFilter;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">System Activity Audit Log</h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time feed of registrations, event approvals, ticket orders, broadcasts, and configuration updates.
          </p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto text-xs">
          {['all', 'Event', 'Order', 'User', 'Message', 'Setting'].map(ent => (
            <button
              key={ent}
              onClick={() => setEntityFilter(ent)}
              className={`px-3 py-1.5 font-medium rounded-md transition-colors whitespace-nowrap ${
                entityFilter === ent
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {ent === 'all' ? 'All Activities' : `${ent}s`}
            </button>
          ))}
        </div>
      </div>

      {/* Activity Timeline List */}
      <div className="bg-white rounded-xl border border-slate-200 divide-y divide-slate-100">
        {filteredLogs.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            No activity records match the selected filter.
          </div>
        ) : (
          filteredLogs.map(log => {
            const isEvent = log.entity === 'Event';
            const isOrder = log.entity === 'Order';
            const isUser = log.entity === 'User';
            const isMessage = log.entity === 'Message';

            return (
              <div key={log.id} className="p-4 hover:bg-slate-50/70 transition-colors flex items-start gap-3">
                <div
                  className={`p-2 rounded-lg shrink-0 mt-0.5 ${
                    isEvent
                      ? 'bg-indigo-50 text-indigo-600'
                      : isOrder
                      ? 'bg-emerald-50 text-emerald-600'
                      : isUser
                      ? 'bg-purple-50 text-purple-600'
                      : isMessage
                      ? 'bg-blue-50 text-blue-600'
                      : 'bg-slate-100 text-slate-700'
                  }`}
                >
                  {isEvent && <Calendar className="w-4 h-4" />}
                  {isOrder && <Ticket className="w-4 h-4" />}
                  {isUser && <UserIcon className="w-4 h-4" />}
                  {isMessage && <Send className="w-4 h-4" />}
                  {!isEvent && !isOrder && !isUser && !isMessage && <Sliders className="w-4 h-4" />}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-slate-900">{log.action}</span>
                      <span className="text-slate-300">·</span>
                      <span className="text-xs font-medium text-slate-700 truncate">{log.entityTitle}</span>
                    </div>
                    <span className="text-[11px] font-mono tabular-nums text-slate-400">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">{log.details}</p>

                  <div className="mt-2 flex items-center gap-2 text-[11px] text-slate-400">
                    <span>Initiated by: <strong className="text-slate-700 font-medium">{log.actorName}</strong></span>
                    <span>·</span>
                    <span className="capitalize">{log.actorRole}</span>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
