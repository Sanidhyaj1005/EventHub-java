import React from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import { useApp } from '../../../context/AppContext';

export const EventStatusChart: React.FC = () => {
  const { events } = useApp();

  const approved = events.filter(e => e.status === 'Approved').length;
  const pending = events.filter(e => e.status === 'Pending').length;
  const rejected = events.filter(e => e.status === 'Rejected').length;
  const completed = events.filter(e => e.status === 'Completed').length;

  const statusData = [
    { name: 'Approved', value: approved, color: '#10B981' },
    { name: 'Pending', value: pending, color: '#F59E0B' },
    { name: 'Rejected', value: rejected, color: '#EF4444' },
    { name: 'Completed', value: completed, color: '#6366F1' },
  ];

  const totalEvents = events.length;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between">
      <div>
        <h3 className="text-base font-bold text-slate-900 tracking-tight">Event Status</h3>
        <p className="text-xs text-slate-500 mt-0.5">Distribution across platform lifecycle</p>
      </div>

      {/* Donut Chart with Centered Metric */}
      <div className="relative h-48 my-2 flex items-center justify-center">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={statusData}
              cx="50%"
              cy="50%"
              innerRadius={58}
              outerRadius={80}
              paddingAngle={3}
              dataKey="value"
            >
              {statusData.map(entry => (
                <Cell key={`cell-${entry.name}`} fill={entry.color} stroke="transparent" />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                boxShadow: '0 8px 24px rgba(0,0,0,0.08)',
                fontSize: '12px',
              }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center Text */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-2xl font-bold font-mono text-slate-900 leading-tight">
            {totalEvents}
          </span>
          <span className="text-[11px] text-slate-400 font-medium">Total Events</span>
        </div>
      </div>

      {/* Legend Rows */}
      <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-xs">
        {statusData.map(item => (
          <div key={item.name} className="flex items-center justify-between p-1.5 rounded-lg bg-slate-50/70">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: item.color }} />
              <span className="text-slate-600 font-medium">{item.name}</span>
            </div>
            <span className="font-bold font-mono text-slate-900">{item.value}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
