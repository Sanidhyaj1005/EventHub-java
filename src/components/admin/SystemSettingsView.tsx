import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { SystemSettings } from '../../types';
import {
  Sliders,
  CheckCircle2,
  Mail,
  ShieldAlert,
  CreditCard,
  Bell,
  Save,
  RotateCcw,
} from 'lucide-react';

export const SystemSettingsView: React.FC = () => {
  const { settings, updateSettings, addToast } = useApp();

  const [form, setForm] = useState<SystemSettings>({ ...settings });
  const [savedRecently, setSavedRecently] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.siteName.trim()) {
      addToast('error', 'Validation Error', 'Site name cannot be empty.');
      return;
    }
    if (!form.supportEmail.trim() || !form.supportEmail.includes('@')) {
      addToast('error', 'Validation Error', 'A valid support email address is required.');
      return;
    }
    if (form.maxTicketsPerOrder < 1 || form.maxTicketsPerOrder > 50) {
      addToast('error', 'Validation Error', 'Max tickets per order must be between 1 and 50.');
      return;
    }
    if (form.platformFeePercent < 0 || form.platformFeePercent > 30) {
      addToast('error', 'Validation Error', 'Platform fee must be between 0% and 30%.');
      return;
    }

    updateSettings(form);
    setSavedRecently(true);
    setTimeout(() => setSavedRecently(false), 3000);
  };

  const handleReset = () => {
    setForm({ ...settings });
    addToast('info', 'Reset', 'Form reverted to active settings.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-slate-200">
        <div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">System Configuration</h1>
          <p className="text-xs text-slate-500 mt-1">
            ADM-9 & ADM-10: System-wide settings for event approval rules, payment gateway, and dispatch channels.
          </p>
        </div>

        {savedRecently && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-xs font-medium animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Settings saved successfully</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* General Brand & Identity */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Sliders className="w-4 h-4 text-slate-700" />
            <h2 className="text-sm font-semibold text-slate-900">Platform Identity & Contact</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Platform Brand Name</label>
              <input
                type="text"
                value={form.siteName}
                onChange={e => setForm({ ...form, siteName: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">System Support Email</label>
              <input
                type="email"
                value={form.supportEmail}
                onChange={e => setForm({ ...form, supportEmail: e.target.value })}
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Approval & Policy Rules */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <ShieldAlert className="w-4 h-4 text-slate-700" />
            <h2 className="text-sm font-semibold text-slate-900">Governance & Event Approval Policies</h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-start justify-between gap-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div>
                <div className="text-xs font-semibold text-slate-900">Automatic Event Approval</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  When enabled, organizer events skip the admin review queue and publish directly to attendees.
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.autoApproveEvents}
                onChange={e => setForm({ ...form, autoApproveEvents: e.target.checked })}
                className="mt-1 w-4 h-4 text-slate-900 rounded border-slate-300 focus:ring-slate-900"
              />
            </div>

            <div className="flex items-start justify-between gap-4 p-3 bg-slate-50 rounded-lg border border-slate-100">
              <div>
                <div className="text-xs font-semibold text-slate-900">Public Registration Open</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Allow external users to create attendee and organizer accounts self-service.
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.allowPublicRegistration}
                onChange={e => setForm({ ...form, allowPublicRegistration: e.target.checked })}
                className="mt-1 w-4 h-4 text-slate-900 rounded border-slate-300 focus:ring-slate-900"
              />
            </div>
          </div>
        </div>

        {/* Ticketing & Payment Gateway Configuration */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <CreditCard className="w-4 h-4 text-slate-700" />
            <h2 className="text-sm font-semibold text-slate-900">Ticketing & Payment Gateway (PCI Sandbox)</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Max Tickets Allowed Per Transaction
              </label>
              <input
                type="number"
                min="1"
                max="50"
                value={form.maxTicketsPerOrder}
                onChange={e => setForm({ ...form, maxTicketsPerOrder: parseInt(e.target.value) || 1 })}
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 font-mono tabular-nums"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">Prevents automated ticket scalping</span>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Platform Commission Fee (%)
              </label>
              <input
                type="number"
                step="0.1"
                min="0"
                max="30"
                value={form.platformFeePercent}
                onChange={e => setForm({ ...form, platformFeePercent: parseFloat(e.target.value) || 0 })}
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900 font-mono tabular-nums"
              />
              <span className="text-[11px] text-slate-400 mt-1 block">Platform fee deducted from paid ticket sales</span>
            </div>
          </div>

          <div className="flex items-start justify-between gap-4 p-3 bg-slate-50 rounded-lg border border-slate-100 mt-2">
            <div>
              <div className="text-xs font-semibold text-slate-900">Payment Gateway Sandbox Mode</div>
              <div className="text-xs text-slate-500 mt-0.5">
                Simulates card processing with instant approvals and optional error testing without real charges.
              </div>
            </div>
            <input
              type="checkbox"
              checked={form.testPaymentMode}
              onChange={e => setForm({ ...form, testPaymentMode: e.target.checked })}
              className="mt-1 w-4 h-4 text-slate-900 rounded border-slate-300 focus:ring-slate-900"
            />
          </div>
        </div>

        {/* Notification Preferences */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Bell className="w-4 h-4 text-slate-700" />
            <h2 className="text-sm font-semibold text-slate-900">Notification Dispatch Channels</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-100 cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={form.enableEmailNotifications}
                onChange={e => setForm({ ...form, enableEmailNotifications: e.target.checked })}
                className="w-4 h-4 text-slate-900 rounded border-slate-300"
              />
              <span className="font-medium text-slate-800">Email Alerts</span>
            </label>

            <label className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-100 cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={form.enableInAppNotifications}
                onChange={e => setForm({ ...form, enableInAppNotifications: e.target.checked })}
                className="w-4 h-4 text-slate-900 rounded border-slate-300"
              />
              <span className="font-medium text-slate-800">In-App Notifications</span>
            </label>

            <label className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-100 cursor-pointer text-xs">
              <input
                type="checkbox"
                checked={form.enableSmsNotifications}
                onChange={e => setForm({ ...form, enableSmsNotifications: e.target.checked })}
                className="w-4 h-4 text-slate-900 rounded border-slate-300"
              />
              <span className="font-medium text-slate-800">SMS Gateways</span>
            </label>
          </div>
        </div>

        {/* Bottom Save Bar */}
        <div className="flex items-center justify-between p-4 bg-slate-100 rounded-xl">
          <div className="text-xs text-slate-500">
            Last updated by <strong className="text-slate-800">{form.updatedBy}</strong> on{' '}
            <span className="font-mono">{new Date(form.updatedAt).toLocaleString()}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleReset}
              className="px-3.5 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save System Settings</span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
