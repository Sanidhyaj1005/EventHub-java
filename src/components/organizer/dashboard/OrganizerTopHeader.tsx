import React, { useState } from 'react';
import {
  Search,
  Bell,
  Menu,
  ChevronDown,
  User,
  Settings,
  LogOut,
} from 'lucide-react';
import { useApp } from '../../../context/AppContext';

interface OrganizerTopHeaderProps {
  onToggleMobileSidebar: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onLogout: () => void;
  onOpenSettings: () => void;
  organizerName?: string;
  organizerEmail?: string;
}

export const OrganizerTopHeader: React.FC<OrganizerTopHeaderProps> = ({
  onToggleMobileSidebar,
  searchQuery,
  onSearchChange,
  onLogout,
  onOpenSettings,
  organizerName = 'Organizer',
  organizerEmail = 'organizer@galgotiasuniversity.edu.in',
}) => {
  const { notifications } = useApp();
  const [profileOpen, setProfileOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  const initials = organizerName
    .split(' ')
    .map(p => p[0])
    .join('')
    .substring(0, 2)
    .toUpperCase() || 'OR';

  const organizerNotifications = notifications.slice(0, 6);
  const unreadCount = organizerNotifications.filter(n => !n.read).length;

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-slate-100 px-4 sm:px-8 py-3.5 flex items-center justify-between gap-4">
      {/* Left: Mobile Toggle & Search */}
      <div className="flex items-center gap-3 flex-1 max-w-md">
        <button
          type="button"
          onClick={onToggleMobileSidebar}
          className="md:hidden p-2 text-slate-500 hover:text-slate-800 rounded-xl hover:bg-slate-50"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="relative w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            placeholder="Search events, attendees..."
            className="w-full text-xs pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED] focus:bg-white transition-all text-slate-900 placeholder-slate-400"
          />
        </div>
      </div>

      {/* Right: Notifications & Profile */}
      <div className="flex items-center gap-3">
        {/* Notifications */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setNotificationsOpen(!notificationsOpen);
              setProfileOpen(false);
            }}
            className="relative p-2.5 text-slate-500 hover:text-slate-800 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#D946EF] ring-2 ring-white" />
            )}
          </button>

          {notificationsOpen && (
            <div
              className="absolute right-0 mt-2 w-80 bg-white rounded-2xl border border-slate-100 shadow-xl p-3 z-50 text-xs animate-in fade-in zoom-in-95"
              onClick={() => setNotificationsOpen(false)}
            >
              <div className="flex items-center justify-between pb-2 border-b border-slate-100 px-2 font-bold text-slate-900">
                <span>Event Notifications</span>
                <span className="text-[10px] font-mono font-semibold text-[#4F6BED] bg-indigo-50 px-1.5 py-0.5 rounded">
                  {unreadCount} New
                </span>
              </div>

              <div className="divide-y divide-slate-50 max-h-72 overflow-y-auto">
                {organizerNotifications.map(n => (
                  <div key={n.id} className="p-2.5 hover:bg-slate-50 rounded-xl transition-colors space-y-0.5">
                    <div className="font-semibold text-slate-900 flex items-center justify-between gap-2">
                      <span className="flex items-center gap-1.5 truncate">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${!n.read ? 'bg-[#4F6BED]' : 'bg-slate-300'}`} />
                        <span className="truncate">{n.title}</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono shrink-0">
                        {new Date(n.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-600 pl-3 leading-relaxed">{n.message}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Profile Avatar & Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => {
              setProfileOpen(!profileOpen);
              setNotificationsOpen(false);
            }}
            className="flex items-center gap-2.5 p-1.5 pr-2.5 rounded-xl hover:bg-slate-50 transition-colors cursor-pointer border border-transparent hover:border-slate-100"
          >
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#4F6BED] to-[#A855F7] text-white flex items-center justify-center font-bold text-xs shadow-2xs">
              {initials}
            </div>
            <div className="hidden sm:block text-left">
              <div className="text-xs font-bold text-slate-900 leading-tight">{organizerName}</div>
              <div className="text-[10px] text-slate-400 leading-tight">Organizer</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </button>

          {profileOpen && (
            <div
              className="absolute right-0 mt-2 w-52 bg-white rounded-2xl border border-slate-100 shadow-xl p-1.5 z-50 text-xs animate-in fade-in zoom-in-95"
              onClick={() => setProfileOpen(false)}
            >
              <div className="px-3 py-2 border-b border-slate-100 mb-1">
                <div className="font-bold text-slate-900">{organizerName}</div>
                <div className="text-[10px] text-slate-500 font-mono truncate">{organizerEmail}</div>
              </div>

              <button
                type="button"
                onClick={onOpenSettings}
                className="w-full text-left px-3 py-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-50 flex items-center gap-2 transition-colors"
              >
                <User className="w-3.5 h-3.5 text-slate-400" />
                <span>My Profile</span>
              </button>

              <button
                type="button"
                onClick={onOpenSettings}
                className="w-full text-left px-3 py-2 rounded-xl text-slate-700 hover:text-slate-900 hover:bg-slate-50 flex items-center gap-2 transition-colors"
              >
                <Settings className="w-3.5 h-3.5 text-slate-400" />
                <span>Account Settings</span>
              </button>

              <div className="my-1 border-t border-slate-100" />

              <button
                type="button"
                onClick={onLogout}
                className="w-full text-left px-3 py-2 rounded-xl text-rose-600 hover:bg-rose-50 flex items-center gap-2 transition-colors font-medium"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-500" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
