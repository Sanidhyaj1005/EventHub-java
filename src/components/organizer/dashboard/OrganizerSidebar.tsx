import React from 'react';
import { EventHubLogo } from '../../common/EventHubLogo';
import {
  LayoutDashboard,
  CalendarDays,
  PlusCircle,
  Ticket,
  Users,
  MessageSquare,
  BarChart3,
  CalendarClock,
  Settings,
  LogOut,
  X,
} from 'lucide-react';

export type OrganizerNavTab =
  | 'Dashboard'
  | 'My Events'
  | 'Create Event'
  | 'Tickets'
  | 'Attendees'
  | 'Messages'
  | 'Statistics'
  | 'Upcoming Events'
  | 'Settings';

interface OrganizerSidebarProps {
  activeTab: OrganizerNavTab;
  onSelectTab: (tab: OrganizerNavTab) => void;
  isOpenMobile: boolean;
  onCloseMobile: () => void;
  onLogout: () => void;
  organizerName?: string;
  organizerEmail?: string;
  myEventsCount?: number;
  upcomingEventsCount?: number;
  ticketsCount?: number;
  attendeesCount?: number;
  messagesCount?: number;
}

export const OrganizerSidebar: React.FC<OrganizerSidebarProps> = ({
  activeTab,
  onSelectTab,
  isOpenMobile,
  onCloseMobile,
  onLogout,
  organizerName = 'Organizer',
  organizerEmail = 'organizer@eventhub.com',
  myEventsCount,
  upcomingEventsCount,
  ticketsCount,
  attendeesCount,
  messagesCount,
}) => {
  const navItems: { label: OrganizerNavTab; icon: React.ReactNode; badge?: string }[] = [
    { label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    {
      label: 'My Events',
      icon: <CalendarDays className="w-4 h-4" />,
      badge: myEventsCount !== undefined ? String(myEventsCount) : undefined,
    },
    { label: 'Create Event', icon: <PlusCircle className="w-4 h-4" /> },
    {
      label: 'Tickets',
      icon: <Ticket className="w-4 h-4" />,
      badge: ticketsCount !== undefined && ticketsCount > 0 ? String(ticketsCount) : undefined,
    },
    {
      label: 'Attendees',
      icon: <Users className="w-4 h-4" />,
      badge: attendeesCount !== undefined && attendeesCount > 0 ? String(attendeesCount) : undefined,
    },
    {
      label: 'Messages',
      icon: <MessageSquare className="w-4 h-4" />,
      badge: messagesCount !== undefined && messagesCount > 0 ? String(messagesCount) : undefined,
    },
    { label: 'Statistics', icon: <BarChart3 className="w-4 h-4" /> },
    {
      label: 'Upcoming Events',
      icon: <CalendarClock className="w-4 h-4" />,
      badge: upcomingEventsCount !== undefined ? String(upcomingEventsCount) : undefined,
    },
    { label: 'Settings', icon: <Settings className="w-4 h-4" /> },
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
                ORGANIZER PANEL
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
                    : 'text-slate-600 hover:text-[#0B1230] hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={isActive ? 'text-white' : 'text-slate-400'}>
                    {item.icon}
                  </div>
                  <span>{item.label}</span>
                </div>

                {item.badge && (
                  <span
                    className={`px-1.5 py-0.2 rounded-full font-mono text-[10px] font-bold ${
                      isActive
                        ? 'bg-[#D946EF] text-white'
                        : 'bg-indigo-100 text-indigo-700'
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

      {/* Bottom Profile Card */}
      <div className="pt-4 border-t border-slate-100">
        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-full bg-gradient-to-r from-[#4F6BED] to-[#A855F7] text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs">
              RS
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-slate-900 truncate">{organizerName}</div>
              <div className="text-[10px] text-slate-500 font-mono truncate">{organizerEmail}</div>
            </div>
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
            title="Logout from Organizer Panel"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden md:flex flex-col w-64 bg-white border-r border-slate-100 h-screen sticky top-0 shrink-0 z-30">
        {sidebarContent}
      </aside>

      {/* Mobile Drawer */}
      {isOpenMobile && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs animate-in fade-in"
            onClick={onCloseMobile}
          />
          <aside className="relative w-72 max-w-full bg-white h-full shadow-2xl z-10 animate-in slide-in-from-left duration-200">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
};
