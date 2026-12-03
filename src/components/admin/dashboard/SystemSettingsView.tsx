import React, { useState } from 'react';
import {
  Sliders,
  Bell,
  CreditCard,
  CalendarCheck,
  ShieldCheck,
  Save,
  CheckCircle2,
} from 'lucide-react';

interface SystemSettingsViewProps {
  onSavedToast: (title: string, msg: string) => void;
}

export const SystemSettingsView: React.FC<SystemSettingsViewProps> = ({ onSavedToast }) => {
  // General
  const [siteName, setSiteName] = useState('EventHub');
  const [siteDescription, setSiteDescription] = useState('Online Event Management System for conferences, expos, and community gatherings.');

  // Notifications
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [approvalNotifs, setApprovalNotifs] = useState(true);
  const [registrationNotifs, setRegistrationNotifs] = useState(true);

  // Payment
  const [paymentGateway, setPaymentGateway] = useState<'Razorpay' | 'Stripe'>('Razorpay');
  const [currency, setCurrency] = useState<'INR' | 'USD'>('INR');

  // Event
  const [requireApproval, setRequireApproval] = useState(true);
  const [allowRegistration, setAllowRegistration] = useState(true);
  const [allowMessaging, setAllowMessaging] = useState(true);

  // Security
  const [sessionTimeout, setSessionTimeout] = useState('30 minutes');
  const [secureAuth, setSecureAuth] = useState(true);

  const [isSaved, setIsSaved] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    onSavedToast('Settings Saved', 'System configurations have been successfully updated.');
    setTimeout(() => setIsSaved(false), 4000);
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pb-2 border-b border-slate-200">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">System Settings</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Configure global platform behavior, notifications, payment gateways, and security guardrails.
          </p>
        </div>

        {isSaved && (
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl text-xs font-semibold animate-in fade-in">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Changes applied successfully!</span>
          </div>
        )}
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* 1. General Settings */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-[#4F6BED] flex items-center justify-center">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">General Settings</h3>
              <p className="text-[11px] text-slate-500">Platform brand identity & descriptions</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Site Name</label>
              <input
                type="text"
                value={siteName}
                onChange={e => setSiteName(e.target.value)}
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED]"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Platform Subtitle</label>
              <input
                type="text"
                value="ONLINE EVENT MANAGEMENT SYSTEM"
                readOnly
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-500 font-mono text-[11px]"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-700 mb-1">Site Description</label>
              <textarea
                rows={2}
                value={siteDescription}
                onChange={e => setSiteDescription(e.target.value)}
                className="w-full text-xs p-3 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED] resize-none"
              />
            </div>
          </div>
        </div>

        {/* 2. Notification Settings */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Notification Settings</h3>
              <p className="text-[11px] text-slate-500">Alert channels and event status messaging</p>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100 cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-slate-800">Email Notifications</span>
                <span className="text-[11px] text-slate-500 block">Deliver daily digests and emergency system notices via email</span>
              </div>
              <input
                type="checkbox"
                checked={emailNotifs}
                onChange={e => setEmailNotifs(e.target.checked)}
                className="w-4 h-4 rounded text-[#4F6BED] focus:ring-[#4F6BED] accent-[#4F6BED]"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100 cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-slate-800">Event Approval Notifications</span>
                <span className="text-[11px] text-slate-500 block">Instant notification whenever an organizer submits a new proposal</span>
              </div>
              <input
                type="checkbox"
                checked={approvalNotifs}
                onChange={e => setApprovalNotifs(e.target.checked)}
                className="w-4 h-4 rounded text-[#4F6BED] focus:ring-[#4F6BED] accent-[#4F6BED]"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100 cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-slate-800">Registration Notifications</span>
                <span className="text-[11px] text-slate-500 block">Notify when ticket capacity reaches 80% and 100% threshold</span>
              </div>
              <input
                type="checkbox"
                checked={registrationNotifs}
                onChange={e => setRegistrationNotifs(e.target.checked)}
                className="w-4 h-4 rounded text-[#4F6BED] focus:ring-[#4F6BED] accent-[#4F6BED]"
              />
            </label>
          </div>
        </div>

        {/* 3. Payment Settings */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CreditCard className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Payment Settings</h3>
              <p className="text-[11px] text-slate-500">Gateway integration and currency settlement</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Payment Gateway</label>
              <select
                value={paymentGateway}
                onChange={e => setPaymentGateway(e.target.value as any)}
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED]"
              >
                <option value="Razorpay">Razorpay (India / UPI / Cards)</option>
                <option value="Stripe">Stripe (Global Credit / Debit)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Platform Currency</label>
              <select
                value={currency}
                onChange={e => setCurrency(e.target.value as any)}
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED]"
              >
                <option value="INR">Indian Rupee (INR ₹)</option>
                <option value="USD">US Dollar (USD $)</option>
              </select>
            </div>
          </div>
        </div>

        {/* 4. Event Governance Settings */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <CalendarCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Event Settings</h3>
              <p className="text-[11px] text-slate-500">Quality control and public publishing rules</p>
            </div>
          </div>

          <div className="space-y-3 pt-1">
            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100 cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-slate-800">Require Admin Approval</span>
                <span className="text-[11px] text-slate-500 block">Organizer-created events must be verified by Admin before going public</span>
              </div>
              <input
                type="checkbox"
                checked={requireApproval}
                onChange={e => setRequireApproval(e.target.checked)}
                className="w-4 h-4 rounded text-[#4F6BED] focus:ring-[#4F6BED] accent-[#4F6BED]"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100 cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-slate-800">Allow Event Registration</span>
                <span className="text-[11px] text-slate-500 block">Public attendees can register and purchase tickets online</span>
              </div>
              <input
                type="checkbox"
                checked={allowRegistration}
                onChange={e => setAllowRegistration(e.target.checked)}
                className="w-4 h-4 rounded text-[#4F6BED] focus:ring-[#4F6BED] accent-[#4F6BED]"
              />
            </label>

            <label className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100 cursor-pointer">
              <div>
                <span className="text-xs font-semibold text-slate-800">Allow Organizer Messaging</span>
                <span className="text-[11px] text-slate-500 block">Organizers can dispatch broadcasts to their registered attendees</span>
              </div>
              <input
                type="checkbox"
                checked={allowMessaging}
                onChange={e => setAllowMessaging(e.target.checked)}
                className="w-4 h-4 rounded text-[#4F6BED] focus:ring-[#4F6BED] accent-[#4F6BED]"
              />
            </label>
          </div>
        </div>

        {/* 5. Security Settings */}
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
          <div className="flex items-center gap-2.5 pb-2 border-b border-slate-100">
            <div className="w-8 h-8 rounded-lg bg-purple-50 text-purple-600 flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">Security Settings</h3>
              <p className="text-[11px] text-slate-500">Session validity and token authentication</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">Session Timeout</label>
              <select
                value={sessionTimeout}
                onChange={e => setSessionTimeout(e.target.value)}
                className="w-full text-xs px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED]"
              >
                <option value="15 minutes">15 minutes idle</option>
                <option value="30 minutes">30 minutes idle</option>
                <option value="1 hour">1 hour idle</option>
                <option value="24 hours">24 hours</option>
              </select>
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50/70 border border-slate-100 self-end">
              <div>
                <span className="text-xs font-semibold text-slate-800">Secure Authentication</span>
                <span className="text-[11px] text-slate-500 block">Strict bearer tokens & CSRF protection</span>
              </div>
              <input
                type="checkbox"
                checked={secureAuth}
                onChange={e => setSecureAuth(e.target.checked)}
                className="w-4 h-4 rounded text-[#4F6BED] focus:ring-[#4F6BED] accent-[#4F6BED]"
              />
            </div>
          </div>
        </div>

        {/* Save button bar */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            All modifications will take effect immediately across all sessions.
          </span>
          <button
            type="submit"
            className="px-5 py-2.5 text-xs font-semibold text-white bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            <span>Save Changes</span>
          </button>
        </div>
      </form>
    </div>
  );
};
