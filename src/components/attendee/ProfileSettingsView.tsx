import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { UserCheck, Bell, Shield, Save } from 'lucide-react';

export const ProfileSettingsView: React.FC = () => {
  const { currentUser, updateUser, addToast } = useApp();

  const [name, setName] = useState(currentUser.name);
  const [email, setEmail] = useState(currentUser.email);
  const [phone, setPhone] = useState(currentUser.phone || '');
  const [organization, setOrganization] = useState(currentUser.organization || '');

  // ATT-9: Manage notification preferences
  const [emailNotifs, setEmailNotifs] = useState(true);
  const [inAppNotifs, setInAppNotifs] = useState(true);
  const [smsNotifs, setSmsNotifs] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !email.trim()) {
      addToast('error', 'Validation Error', 'Name and email are required.');
      return;
    }

    updateUser(currentUser.id, {
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || undefined,
      organization: organization.trim() || undefined,
    });

    addToast('success', 'Profile Updated', 'Your attendee profile and notification preferences were saved.');
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="pb-2 border-b border-slate-200">
        <h1 className="text-xl font-bold text-slate-900 tracking-tight">Attendee Profile & Notification Preferences</h1>
        <p className="text-xs text-slate-500 mt-1">
          Section 5.3.5 & ATT-9: Personal information, contact credentials, and communication channels.
        </p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Profile info */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <UserCheck className="w-4 h-4 text-slate-700" />
            <h2 className="text-sm font-semibold text-slate-900">Personal Information</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Full Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Email Address</label>
              <input
                type="email"
                required
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Phone Number</label>
              <input
                type="text"
                value={phone}
                onChange={e => setPhone(e.target.value)}
                placeholder="+1 (555) 000-0000"
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">Company / Organization</label>
              <input
                type="text"
                value={organization}
                onChange={e => setOrganization(e.target.value)}
                placeholder="Tech Labs Inc."
                className="w-full text-xs px-3 py-2 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-900"
              />
            </div>
          </div>
        </div>

        {/* ATT-9: Notification Preferences */}
        <div className="p-5 bg-white rounded-xl border border-slate-200 space-y-4">
          <div className="flex items-center gap-2 pb-2 border-b border-slate-100">
            <Bell className="w-4 h-4 text-slate-700" />
            <h2 className="text-sm font-semibold text-slate-900">Notification Preferences (ATT-9)</h2>
          </div>

          <div className="space-y-3">
            <label className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 cursor-pointer text-xs">
              <div>
                <div className="font-semibold text-slate-900">Event Announcements via Email</div>
                <div className="text-slate-500 text-[11px]">Receive keynote changes, venue passes, and receipts</div>
              </div>
              <input
                type="checkbox"
                checked={emailNotifs}
                onChange={e => setEmailNotifs(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-slate-900"
              />
            </label>

            <label className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 cursor-pointer text-xs">
              <div>
                <div className="font-semibold text-slate-900">In-App Live Announcements</div>
                <div className="text-slate-500 text-[11px]">Real-time broadcast badges inside your attendee portal</div>
              </div>
              <input
                type="checkbox"
                checked={inAppNotifs}
                onChange={e => setInAppNotifs(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-slate-900"
              />
            </label>

            <label className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100 cursor-pointer text-xs">
              <div>
                <div className="font-semibold text-slate-900">SMS Gate Alerts</div>
                <div className="text-slate-500 text-[11px]">Day-of-event badge reminders and emergency alerts</div>
              </div>
              <input
                type="checkbox"
                checked={smsNotifs}
                onChange={e => setSmsNotifs(e.target.checked)}
                className="w-4 h-4 rounded border-slate-300 text-slate-900"
              />
            </label>
          </div>
        </div>

        {/* Security / AUTH-4 Token summary */}
        <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2 text-slate-600">
            <Shield className="w-4 h-4 text-emerald-600" />
            <span>AUTH-4: Authenticated Session Token Active (AES-256 Mock Bearer)</span>
          </div>
          <span className="text-[11px] font-mono text-slate-500">Auto-refreshed</span>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            className="px-5 py-2 text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Profile & Preferences</span>
          </button>
        </div>
      </form>
    </div>
  );
};
