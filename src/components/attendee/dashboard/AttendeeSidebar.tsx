import React from 'react';
import { EventHubLogo } from '../../common/EventHubLogo';
import {
  LayoutDashboard,
  Compass,
  CalendarDays,
  Ticket,
  Bell,
  History,
  UserCircle,
  LogOut,
  X,
} from 'lucide-react';

export type AttendeeNavTab =
  | 'Dashboard'
  | 'Discover Events'
  | 'My Events'
  | 'My Tickets'
  | 'Event Updates'
  | 'Registration History'
  | 'Profile';

interface AttendeeSidebarProps {
  activeTab: AttendeeNavTab;
  onSelectTab: (tab: AttendeeNavTab) => void;
  unreadUpdatesCount: number;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
  attendeeName?: string;
  attendeeEmail?: string;
  myEventsCount?: number;
  myTicketsCount?: number;
}

export const AttendeeSidebar: React.FC<AttendeeSidebarProps> = ({
  activeTab,
  onSelectTab,
  unreadUpdatesCount,
  isOpenMobile,
  onCloseMobile,
  onLogout,
  attendeeName = 'Himanshu Sharma',
  attendeeEmail = 'himanshu@example.com',
  myEventsCount,
  myTicketsCount,
}) => {
  const navItems: { label: AttendeeNavTab; icon: React.ReactNode; badge?: string }[] = [
    { label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { label: 'Discover Events', icon: <Compass className="w-4 h-4" /> },
    {
      label: 'My Events',
      icon: <CalendarDays className="w-4 h-4" />,
      badge: myEventsCount !== undefined && myEventsCount > 0 ? String(myEventsCount) : undefined,
    },
    {
      label: 'My Tickets',
      icon: <Ticket className="w-4 h-4" />,
      badge: myTicketsCount !== undefined && myTicketsCount > 0 ? String(myTicketsCount) : undefined,
    },
    {
      label: 'Event Updates',
      icon: <Bell className="w-4 h-4" />,
      badge: unreadUpdatesCount > 0 ? String(unreadUpdatesCount) : undefined,
    },
    { label: 'Registration History', icon: <History className="w-4 h-4" /> },
    { label: 'Profile', icon: <UserCircle className="w-4 h-4" /> },
  ];

  const sidebarContent = (
    <div className="flex flex-col justify-between h-full p-4 select-none">
      <div className="space-y-6">
        {/* Top Branding */}
        <div className="flex items-center justify-between px-2 pt-2">
          <div className="flex items-center gap-3">
            <EventHubLogo size="sm" />
            <div>
              <div className="text-base font-bold text-[#0B1230] tracking-tight leading-tight">
                EventHub
              </div>
              <div className="text-[10px] font-mono font-bold tracking-wider uppercase text-[#D946EF]">
                ATTENDEE PANEL
              </div>
            </div>
          </div>

          <button
            onClick={onCloseMobile}
            className="md:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation List */}
        <nav className="space-y-1">
          {navItems.map(item => {
            const isActive = activeTab === item.label;

            return (
              <button
                key={item.label}
                type="button"
                onClick={() => {
                  onSelectTab(item.label);
                  onCloseMobile();
                }}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150 cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#4F6BED] to-[#A855F7] text-white shadow-md shadow-[#4F6BED]/20 font-bold'
                    : 'text-slate-600 hover:text-[#0B1230] hover:bg-slate-100/70'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className={isActive ? 'text-white' : 'text-slate-400'}>
                    {item.icon}
                  </span>
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`px-2 py-0.5 text-[10px] rounded-full font-mono font-semibold ${
                      isActive
                        ? 'bg-[#D946EF] text-white'
                        : item.label === 'Event Updates'
                        ? 'bg-indigo-100 text-indigo-700'
                        : 'bg-slate-200/80 text-slate-700'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Attendee Profile Card & Logout */}
      <div className="pt-4 border-t border-slate-200/80 space-y-3">
        <div
          onClick={() => {
            onSelectTab('Profile');
            onCloseMobile();
          }}
          className="flex items-center gap-3 p-2 rounded-xl hover:bg-slate-100/80 transition-colors cursor-pointer"
        >
          <div className="w-9 h-9 rounded-full bg-indigo-50 border border-indigo-100 text-[#4F6BED] font-bold text-xs flex items-center justify-center shrink-0">
            {attendeeName
              .split(' ')
              .map(n => n[0])
              .join('')
              .slice(0, 2)
              .toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-bold text-slate-900 truncate">{attendeeName}</div>
            <div className="text-[11px] text-slate-400 truncate">{attendeeEmail}</div>
            <span className="inline-block px-1.5 py-0.2 rounded-md bg-emerald-50 text-emerald-700 text-[9px] font-semibold tracking-wide uppercase mt-0.5 border border-emerald-200/60">
              ATTENDEE
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-rose-600 hover:text-rose-700 hover:bg-rose-50 rounded-xl transition-all border border-transparent hover:border-rose-100 cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop / Large Screens: Fixed Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-200/80 h-screen sticky top-0 shrink-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity"
            onClick={onCloseMobile}
          />
          <aside className="relative w-64 bg-white h-full flex flex-col z-50 shadow-2xl animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
