import React from 'react';
import { useApp } from '../../context/AppContext';
import { History, Download, RefreshCw, CheckCircle2, XCircle, RotateCcw } from 'lucide-react';

export const RegistrationHistoryView: React.FC = () => {
  const { currentUser, orders, refundOrder, addToast } = useApp();

  const myOrders = orders.filter(o => o.attendeeId === currentUser.id);

  const handleDownloadReceipt = (orderId: string) => {
    addToast('info', 'Receipt Generated', `Downloading tax invoice for Order #${orderId}`);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Orders & Invoices</h1>
          <p className="text-xs text-slate-500 mt-1">
            Section 5.3.4: Complete transaction ledger, payment statuses, and refund processing.
          </p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 font-medium">
                <th className="py-3 px-4">Order ID</th>
                <th className="py-3 px-4">Event Details</th>
                <th className="py-3 px-4">Tier & Qty</th>
                <th className="py-3 px-4">Payment Method</th>
                <th className="py-3 px-4 text-right">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {myOrders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-400">
                    No orders recorded on this account.
                  </td>
                </tr>
              ) : (
                myOrders.map(order => (
                  <tr key={order.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 px-4 font-mono font-medium text-slate-900">
                      #{order.id}
                      <div className="text-[10px] text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900 max-w-[200px] truncate">
                        {order.eventTitle}
                      </div>
                      <div className="text-[11px] text-slate-500">{order.eventDate}</div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="text-slate-800">{order.ticketTierName}</div>
                      <div className="text-[11px] text-slate-500 font-mono">Qty: {order.quantity}</div>
                    </td>

                    <td className="py-3 px-4 text-slate-600">
                      <div>{order.paymentMethod}</div>
                      {order.promoCode && (
                        <div className="text-[10px] text-emerald-600 font-mono">Promo: {order.promoCode}</div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-right font-mono font-bold text-slate-900 tabular-nums">
                      ${order.totalAmount.toFixed(2)}
                    </td>

                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium ${
                          order.paymentStatus === 'paid'
                            ? 'bg-emerald-50 text-emerald-700'
                            : order.paymentStatus === 'failed'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {order.paymentStatus === 'paid' ? 'Paid' : order.paymentStatus === 'failed' ? 'Failed' : 'Refunded'}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {order.paymentStatus === 'paid' && (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDownloadReceipt(order.id)}
                              className="p-1 text-slate-500 hover:text-slate-900 rounded hover:bg-slate-100"
                              title="Download Invoice Receipt"
                            >
                              <Download className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => refundOrder(order.id)}
                              className="px-2 py-1 text-[11px] text-rose-700 hover:text-rose-900 bg-rose-50 hover:bg-rose-100 rounded transition-colors"
                              title="Request full refund"
                            >
                              Refund
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
