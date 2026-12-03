import React, { useState } from 'react';
import userAvatarImg from '../../assets/images/regenerated_image_1791448878531.jpg';
import { useApp } from '../../context/AppContext';
import { Role } from '../../types';
import {
  Shield,
  Calendar,
  Ticket,
  Users,
  Sliders,
  Activity,
  Send,
  Compass,
  History,
  Bell,
  UserCheck,
  LogOut,
} from 'lucide-react';

interface HeaderProps {
  onOpenAuth: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onOpenAuth }) => {
  const {
    currentUser,
    switchUserRole,
    logoutUser,
    activeTab,
    setActiveTab,
    events,
    messages,
  } = useApp();

  // Compute pending approvals count for Admin
  const pendingApprovalsCount = events.filter(e => e.status === 'Pending').length;
  // Compute unread messages count for Attendee
  const unreadMessagesCount = messages.filter(m => !m.readBy.includes(currentUser.id)).length;

  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Zone 1: Single text element wordmark */}
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab(currentUser.role === 'attendee' ? 'explore' : 'overview')}
              className="text-lg font-bold tracking-tight text-slate-900 flex items-center gap-2 hover:opacity-90 transition-opacity"
            >
              <span>HIMANSHU</span>
              <span className="text-[11px] font-mono font-medium uppercase px-2 py-0.5 rounded bg-slate-100 text-slate-600 tracking-wider">
                {currentUser.role}
              </span>
            </button>

            {/* Zone 2: Navigation Links for Active Role */}
            <nav className="hidden md:flex items-center gap-1 text-xs font-medium">
              {currentUser.role === 'admin' && (
                <>
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'overview'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>Overview</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('approvals')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'approvals'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Event Approvals</span>
                    {pendingApprovalsCount > 0 && (
                      <span className="ml-1 px-1.5 py-0.2 bg-amber-500 text-white rounded-full text-[10px] font-mono font-bold">
                        {pendingApprovalsCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab('users')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'users'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Users className="w-3.5 h-3.5" />
                    <span>Users</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('settings')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'settings'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Sliders className="w-3.5 h-3.5" />
                    <span>Settings</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('activity')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'activity'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>Audit Feed</span>
                  </button>
                </>
              )}

              {currentUser.role === 'organizer' && (
                <>
                  <button
                    onClick={() => setActiveTab('overview')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'overview'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>Overview</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('events')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'events'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>My Events</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('tickets')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'tickets'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    <span>Tickets & Check-in</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('messages')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'messages'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Broadcasts</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('analytics')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'analytics'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Activity className="w-3.5 h-3.5" />
                    <span>Sales Analytics</span>
                  </button>
                </>
              )}

              {currentUser.role === 'attendee' && (
                <>
                  <button
                    onClick={() => setActiveTab('explore')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'explore'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Explore Events</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('tickets')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'tickets'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Ticket className="w-3.5 h-3.5" />
                    <span>My Tickets</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('history')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'history'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <History className="w-3.5 h-3.5" />
                    <span>Orders & Receipts</span>
                  </button>
                  <button
                    onClick={() => setActiveTab('updates')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'updates'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <Bell className="w-3.5 h-3.5" />
                    <span>Updates</span>
                    {unreadMessagesCount > 0 && (
                      <span className="ml-1 px-1.5 py-0.2 bg-indigo-600 text-white rounded-full text-[10px] font-mono font-bold">
                        {unreadMessagesCount}
                      </span>
                    )}
                  </button>
                  <button
                    onClick={() => setActiveTab('profile')}
                    className={`px-3 py-2 rounded-lg transition-colors flex items-center gap-1.5 ${
                      activeTab === 'profile'
                        ? 'bg-slate-100 text-slate-900 font-semibold'
                        : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                    }`}
                  >
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Profile</span>
                  </button>
                </>
              )}
            </nav>
          </div>

          {/* Zone 3: 1-2 primary actions */}
          <div className="flex items-center gap-3">
            {/* Profile badge / Auth menu */}
            <div className="flex items-center gap-2">
              <img
                src={userAvatarImg}
                alt={currentUser.name}
                referrerPolicy="no-referrer"
                className="w-7 h-7 rounded-full object-cover border border-slate-200"
              />
              <div className="hidden lg:block text-left">
                <div className="text-xs font-semibold text-slate-900 leading-none">{currentUser.name}</div>
                <div className="text-[10px] text-slate-500 truncate max-w-[120px]">{currentUser.email}</div>
              </div>
              <button
                type="button"
                onClick={onOpenAuth}
                className="px-2.5 py-1 text-xs font-medium text-[#4F6BED] bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors cursor-pointer"
                title="Open Role-Based Login Page"
              >
                Login Portal
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Nav row */}
        <div className="flex md:hidden overflow-x-auto py-2 gap-1 border-t border-slate-100 text-xs no-scrollbar">
          {currentUser.role === 'admin' && (
            <>
              <button onClick={() => setActiveTab('overview')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'overview' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Overview</button>
              <button onClick={() => setActiveTab('approvals')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'approvals' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Approvals ({pendingApprovalsCount})</button>
              <button onClick={() => setActiveTab('users')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'users' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Users</button>
              <button onClick={() => setActiveTab('settings')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'settings' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Settings</button>
              <button onClick={() => setActiveTab('activity')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'activity' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Activity</button>
            </>
          )}
          {currentUser.role === 'organizer' && (
            <>
              <button onClick={() => setActiveTab('overview')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'overview' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Overview</button>
              <button onClick={() => setActiveTab('events')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'events' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>My Events</button>
              <button onClick={() => setActiveTab('tickets')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'tickets' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Tickets</button>
              <button onClick={() => setActiveTab('messages')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'messages' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Broadcasts</button>
              <button onClick={() => setActiveTab('analytics')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'analytics' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Analytics</button>
            </>
          )}
          {currentUser.role === 'attendee' && (
            <>
              <button onClick={() => setActiveTab('explore')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'explore' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Explore</button>
              <button onClick={() => setActiveTab('tickets')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'tickets' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>My Tickets</button>
              <button onClick={() => setActiveTab('history')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'history' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Orders</button>
              <button onClick={() => setActiveTab('updates')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'updates' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Updates ({unreadMessagesCount})</button>
              <button onClick={() => setActiveTab('profile')} className={`px-2.5 py-1.5 rounded whitespace-nowrap ${activeTab === 'profile' ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>Profile</button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
