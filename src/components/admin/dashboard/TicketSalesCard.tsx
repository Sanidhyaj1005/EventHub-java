import React from 'react';
import { Ticket, ArrowUpRight } from 'lucide-react';
import { useApp } from '../../../context/AppContext';

export const TicketSalesCard: React.FC = () => {
  const { events, orders } = useApp();

  const paidOrders = orders.filter(o => o.paymentStatus === 'paid');
  const sold = paidOrders.reduce((acc, curr) => acc + curr.quantity, 0);
  const totalGrossRevenue = paidOrders.reduce((acc, curr) => acc + curr.totalAmount, 0);

  const totalCapacity = events.reduce((sum, evt) => {
    return sum + evt.ticketTiers.reduce((ts, tier) => ts + tier.quantity, 0);
  }, 0);

  const remaining = Math.max(0, totalCapacity - sold);
  const total = totalCapacity > 0 ? totalCapacity : (sold + remaining);
  const percentage = total > 0 ? Math.round((sold / total) * 100) : 0;

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] flex flex-col justify-between space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900 tracking-tight">Ticket Sales</h3>
          <p className="text-xs text-slate-500 mt-0.5">Inventory fulfillment & revenue</p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
          <Ticket className="w-4 h-4" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 py-1">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/80">
          <span className="text-[11px] font-medium text-slate-500 block">Tickets Sold</span>
          <span className="text-lg font-bold font-mono text-slate-900 tabular-nums">
            {sold.toLocaleString()}
          </span>
        </div>

        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100/80">
          <span className="text-[11px] font-medium text-slate-500 block">Tickets Remaining</span>
          <span className="text-lg font-bold font-mono text-slate-900 tabular-nums">
            {remaining.toLocaleString()}
          </span>
        </div>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="text-slate-500">Gross Ticket Revenue</span>
          <span className="font-bold text-slate-900 font-mono text-sm flex items-center gap-1 text-emerald-700">
            <span>${totalGrossRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all duration-500"
            style={{ width: `${percentage}%` }}
          />
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
          <span>Capacity fill rate</span>
          <span className="font-semibold text-slate-700">{percentage}% allocated</span>
        </div>
      </div>
    </div>
  );
};
