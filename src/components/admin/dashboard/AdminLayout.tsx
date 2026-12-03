import React, { useState } from 'react';
import { Sidebar, AdminNavTab } from './Sidebar';
import { TopHeader } from './TopHeader';
import { StatCard } from './StatCard';
import { EventActivityChart } from './EventActivityChart';
import { EventStatusChart } from './EventStatusChart';
import { QuickActions } from './QuickActions';
import { PendingApprovals } from './PendingApprovals';
import { RecentUsers } from './RecentUsers';
import { RecentActivity } from './RecentActivity';
import { TicketSalesCard } from './TicketSalesCard';
import { UpcomingEventsList } from './UpcomingEventsList';
import { SystemSettingsView } from './SystemSettingsView';
import { EventDetailsModal, PendingEventData } from './EventDetailsModal';
import { RejectEventModal } from './RejectEventModal';
import { DeleteUserModal } from './DeleteUserModal';
import { UserModal, AdminUserData } from './UserModal';
import { useApp } from '../../../context/AppContext';
import { ActivityMonitoringView } from '../ActivityMonitoringView';
import {
  Users,
  Calendar,
  UserCheck,
  Ticket,
  Clock,
  ArrowRight,
  Shield,
  Tag,
  MapPin,
  CheckCircle2,
  XCircle,
  TrendingUp,
  DollarSign,
} from 'lucide-react';

interface AdminLayoutProps {
  onLogoutToHome: () => void;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ onLogoutToHome }) => {
  const {
    currentUser,
    users,
    events,
    orders,
    activityLogs,
    settings,
    createUser,
    updateUser,
    deleteUser,
    approveEvent,
    rejectEvent,
    addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AdminNavTab>('Dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [detailsModalEvent, setDetailsModalEvent] = useState<PendingEventData | null>(null);
  const [rejectModalEvent, setRejectModalEvent] = useState<PendingEventData | null>(null);
  const [deleteModalUser, setDeleteModalUser] = useState<AdminUserData | null>(null);
  const [userModalOpen, setUserModalOpen] = useState(false);
  const [userToEdit, setUserToEdit] = useState<AdminUserData | null>(null);

  // Dynamic calculations from shared mock data
  const totalUsersCount = users.length;
  const totalEventsCount = events.length;
  const paidOrders = orders.filter(o => o.paymentStatus === 'paid');
  const totalRegistrationsCount = paidOrders.length;
  const totalTicketsSoldCount = paidOrders.reduce((sum, o) => sum + o.quantity, 0);
  const pendingApprovalsCount = events.filter(e => e.status === 'Pending').length;

  // Transform shared users to AdminUserData format
  const usersList: AdminUserData[] = users.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    role: u.role,
    status: u.status === 'active' ? 'Active' : 'Inactive',
    joined: new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }),
  }));

  // Filtered users by search query
  const filteredUsers = usersList.filter(u =>
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Transform shared pending events to PendingEventData format (with full verification details)
  const pendingEventsList: PendingEventData[] = events
    .filter(e => e.status === 'Pending')
    .map(e => {
      const minPrice = e.ticketTiers.length > 0 ? Math.min(...e.ticketTiers.map(t => t.price)) : 0;
      const maxPrice = e.ticketTiers.length > 0 ? Math.max(...e.ticketTiers.map(t => t.price)) : 0;
      const totalCapacity = e.ticketTiers.reduce((sum, t) => sum + t.quantity, 0) || e.capacity || 0;
      const priceRange =
        minPrice === 0 && maxPrice === 0
          ? 'Free'
          : minPrice === 0
          ? `Free – ₹${maxPrice}`
          : minPrice === maxPrice
          ? `₹${minPrice}`
          : `₹${minPrice} – ₹${maxPrice}`;

      return {
        id: e.id,
        name: e.title,
        organizer: e.organizerName,
        organizerEmail: e.organizerEmail,
        clubName: e.clubName,
        collaboratingClubs: e.collaboratingClubs,
        isInterClub: e.isInterClub,
        fallbackGradient: e.fallbackGradient,
        date: new Date(`${e.date}T00:00:00`).toLocaleDateString('en-US', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        time: e.time,
        venue: e.venue,
        address: e.address,
        bannerUrl: e.bannerUrl,
        tickets: totalCapacity,
        priceRange,
        status: e.status as 'Pending' | 'Approved' | 'Rejected',
        category: e.category,
        description: e.description,
        ticketTiers: e.ticketTiers,
        verification: e.verification,
      };
    });

  // Approval Handlers
  const handleApproveEvent = (id: string) => {
    const target = events.find(e => e.id === id);
    approveEvent(id);
    setDetailsModalEvent(null);
    addToast('success', 'Event Approved Successfully', `"${target?.title || 'Event'}" is now live and public.`);
  };

  const handleOpenReject = (event: PendingEventData) => {
    setDetailsModalEvent(null);
    setRejectModalEvent(event);
  };

  const handleConfirmReject = (reason: string) => {
    if (rejectModalEvent) {
      rejectEvent(rejectModalEvent.id, reason);
      addToast('info', 'Event Rejected Successfully', `"${rejectModalEvent.name}" was rejected. Feedback recorded.`);
      setRejectModalEvent(null);
    }
  };

  // User Handlers
  const handleSaveUser = (userData: Omit<AdminUserData, 'id' | 'joined'> & { id?: string }) => {
    if (userData.id) {
      // Edit existing user
      updateUser(userData.id, {
        name: userData.name,
        email: userData.email,
        role: userData.role,
        status: userData.status === 'Active' ? 'active' : 'deactivated',
      });
      addToast('success', 'User Updated Successfully', `Account for ${userData.name} has been updated.`);
    } else {
      // Create new user
      const res = createUser({
        name: userData.name,
        email: userData.email,
        role: userData.role,
        status: userData.status === 'Active' ? 'active' : 'deactivated',
      });
      if (res.success) {
        addToast('success', 'User Created Successfully', `Added ${userData.name} (${userData.role}) to the platform.`);
      } else {
        addToast('error', 'Failed to Create User', res.error || 'A user with this email already exists.');
      }
    }
  };

  const handleDeleteUser = () => {
    if (deleteModalUser) {
      deleteUser(deleteModalUser.id);
      addToast('success', 'User Deleted Successfully', `Account ${deleteModalUser.email} has been permanently deleted.`);
      setDeleteModalUser(null);
    }
  };

  // Dynamic header metadata per tab - NO greetings anywhere
  const getPageMeta = () => {
    switch (activeTab) {
      case 'User Management':
        return {
          title: 'User Management',
          description: 'Manage admins, organizers and attendee accounts',
        };
      case 'Event Approvals':
        return {
          title: 'Event Approvals',
          description: 'Inspect, verify and approve organizer proposals',
        };
      case 'System Settings':
        return {
          title: 'System Settings',
          description: 'Configure platform policies, fee structures and notifications',
        };
      case 'Event Management':
        return {
          title: 'Event Management',
          description: 'Manage platform events across all organizers and categories',
        };
      case 'Registrations':
        return {
          title: 'Registrations',
          description: 'Live audit of attendee registrations and booking statuses',
        };
      case 'Ticket Sales':
        return {
          title: 'Ticket Sales',
          description: 'Real-time ticket distribution and gross settlements',
        };
      case 'Analytics':
        return {
          title: 'Analytics',
          description: 'Platform growth, event attendance and conversion metrics',
        };
      case 'Activity Monitor':
        return {
          title: 'Activity Monitor',
          description: 'Real-time system audit feed and administrative logs',
        };
      case 'Dashboard':
      default:
        return {
          title: 'Admin Dashboard',
          description: 'Real-time system overview, event monitoring and platform statistics',
        };
    }
  };

  const pageMeta = getPageMeta();

  return (
    <div className="min-h-screen bg-[#F5F6FF] text-[#0B1230] flex font-sans selection:bg-[#4F6BED] selection:text-white">
      {/* 1. Left Sidebar */}
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        pendingApprovalsCount={pendingApprovalsCount}
        usersCount={totalUsersCount}
        eventsCount={totalEventsCount}
        registrationsCount={totalRegistrationsCount}
        ticketsSoldCount={totalTicketsSoldCount}
        isOpenMobile={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onLogout={onLogoutToHome}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 2. Top Header */}
        <TopHeader
          onToggleMobileSidebar={() => setMobileSidebarOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onLogout={onLogoutToHome}
          onOpenSettings={() => setActiveTab('System Settings')}
        />

        {/* Inner Content Viewport */}
        <main className="p-4 sm:p-8 space-y-7 flex-1">
          {/* Page Title & One-line Description (NO Greeting Message) */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#0B1230] tracking-tight">
                {pageMeta.title}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {pageMeta.description}
              </p>
            </div>

            {/* Date Badge */}
            <div className="px-3.5 py-1.5 rounded-full bg-white border border-indigo-100/80 shadow-2xs text-xs font-semibold text-slate-700 flex items-center gap-2 self-start sm:self-auto font-mono">
              <span className="w-2 h-2 rounded-full bg-[#D946EF]" />
              <span>
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>
          </div>

          {/* Conditional View or Full Dashboard View */}
          {activeTab === 'System Settings' ? (
            <SystemSettingsView onSavedToast={(title, msg) => addToast('success', title, msg)} />
          ) : activeTab === 'User Management' ? (
            <div className="space-y-6">
              <div className="flex items-center justify-end pb-1">
                <button
                  type="button"
                  onClick={() => {
                    setUserToEdit(null);
                    setUserModalOpen(true);
                  }}
                  className="px-4 py-2 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 cursor-pointer"
                >
                  + Add New User
                </button>
              </div>
              <RecentUsers
                users={filteredUsers}
                onViewAll={() => {}}
                onEdit={u => {
                  setUserToEdit(u);
                  setUserModalOpen(true);
                }}
                onDelete={setDeleteModalUser}
              />
            </div>
          ) : activeTab === 'Event Approvals' ? (
            <div className="space-y-6">
              <PendingApprovals
                events={pendingEventsList}
                onView={setDetailsModalEvent}
                onApprove={handleApproveEvent}
                onReject={handleOpenReject}
              />
            </div>
          ) : activeTab === 'Activity Monitor' ? (
            <ActivityMonitoringView />
          ) : activeTab === 'Event Management' ? (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">All Galgotias University Events</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Comprehensive audit of all campus events across clubs and departments</p>
                  </div>
                  <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-full bg-indigo-50 text-[#4F6BED]">
                    {events.length} Total Events
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 font-medium">
                        <th className="py-3 px-3">Title</th>
                        <th className="py-3 px-3">Organizer</th>
                        <th className="py-3 px-3">Category</th>
                        <th className="py-3 px-3">Date</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3 text-right">Tiers</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {events.map(evt => (
                        <tr key={evt.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-3 font-semibold text-slate-900 truncate max-w-[200px]">
                            {evt.title}
                          </td>
                          <td className="py-3 px-3 text-slate-600 font-medium">{evt.organizerName}</td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 font-mono text-[10px]">
                              {evt.category}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">{evt.date}</td>
                          <td className="py-3 px-3">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                evt.status === 'Approved'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : evt.status === 'Pending'
                                  ? 'bg-amber-50 text-amber-700'
                                  : evt.status === 'Rejected'
                                  ? 'bg-rose-50 text-rose-700'
                                  : 'bg-indigo-50 text-[#4F6BED]'
                              }`}
                            >
                              {evt.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-right font-mono font-bold text-slate-700">
                            {evt.ticketTiers.length} tiers
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : activeTab === 'Registrations' ? (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">Attendee Registrations Ledger</h3>
                    <p className="text-xs text-slate-500 mt-0.5">Live booking records and check-in verifications</p>
                  </div>
                  <span className="text-xs font-bold font-mono px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700">
                    {orders.length} Total Orders ({paidOrders.length} Paid)
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 font-medium">
                        <th className="py-3 px-3">Order ID</th>
                        <th className="py-3 px-3">Attendee</th>
                        <th className="py-3 px-3">Event</th>
                        <th className="py-3 px-3">Tier</th>
                        <th className="py-3 px-3 text-center">Qty</th>
                        <th className="py-3 px-3 text-right">Amount</th>
                        <th className="py-3 px-3 text-center">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {orders.map(ord => (
                        <tr key={ord.id} className="hover:bg-slate-50/70 transition-colors">
                          <td className="py-3 px-3 font-mono font-bold text-slate-900">{ord.id}</td>
                          <td className="py-3 px-3 text-slate-800 font-semibold">{ord.attendeeName}</td>
                          <td className="py-3 px-3 text-slate-600 truncate max-w-[180px]">{ord.eventTitle}</td>
                          <td className="py-3 px-3 text-slate-500">{ord.ticketTierName}</td>
                          <td className="py-3 px-3 text-center font-mono font-bold">{ord.quantity}</td>
                          <td className="py-3 px-3 text-right font-mono font-bold text-slate-900">
                            {ord.totalAmount === 0 ? 'Free' : `₹${ord.totalAmount.toLocaleString()}`}
                          </td>
                          <td className="py-3 px-3 text-center">
                            <span
                              className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                ord.paymentStatus === 'paid'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-rose-50 text-rose-700'
                              }`}
                            >
                              {ord.paymentStatus}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : activeTab === 'Ticket Sales' ? (
            <div className="space-y-6">
              <TicketSalesCard />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <EventActivityChart />
                <EventStatusChart />
              </div>
            </div>
          ) : activeTab === 'Analytics' ? (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <EventActivityChart />
                </div>
                <div className="lg:col-span-1">
                  <EventStatusChart />
                </div>
              </div>
              <TicketSalesCard />
            </div>
          ) : (
            /* Default: Complete Comprehensive Dashboard View */
            <div className="space-y-7">
              {/* 4. SUMMARY STATISTICS (5 Stat Cards) - CALCULATED FROM SHARED DATA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <StatCard
                  label="Total Users"
                  value={totalUsersCount.toLocaleString()}
                  changeText="+12.5% from last month"
                  isPositive={true}
                  icon={<Users className="w-5 h-5" />}
                  iconBgColor="bg-blue-50"
                  iconColor="text-blue-600"
                />

                <StatCard
                  label="Total Events"
                  value={totalEventsCount.toLocaleString()}
                  changeText="+8.4% from last month"
                  isPositive={true}
                  icon={<Calendar className="w-5 h-5" />}
                  iconBgColor="bg-purple-50"
                  iconColor="text-[#A855F7]"
                />

                <StatCard
                  label="Total Registrations"
                  value={totalRegistrationsCount.toLocaleString()}
                  changeText="+15.8% from last month"
                  isPositive={true}
                  icon={<UserCheck className="w-5 h-5" />}
                  iconBgColor="bg-purple-50"
                  iconColor="text-purple-600"
                />

                <StatCard
                  label="Ticket Sales"
                  value={totalTicketsSoldCount.toLocaleString()}
                  changeText="+18.2% from last month"
                  isPositive={true}
                  icon={<Ticket className="w-5 h-5" />}
                  iconBgColor="bg-emerald-50"
                  iconColor="text-emerald-600"
                />

                <StatCard
                  label="Pending Approvals"
                  value={pendingApprovalsCount}
                  changeText={pendingApprovalsCount > 0 ? "Requires review" : "Queue clear"}
                  isAlert={pendingApprovalsCount > 0}
                  icon={<Clock className="w-5 h-5" />}
                  iconBgColor="bg-amber-50"
                  iconColor="text-amber-600"
                />
              </div>

              {/* 5 & 6. CHARTS ROW: Event Activity + Event Status Donut */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <EventActivityChart />
                </div>
                <div className="lg:col-span-1">
                  <EventStatusChart />
                </div>
              </div>

              {/* 7, 11, 12. THREE-COLUMN ROW: Quick Actions + Ticket Sales + Upcoming Events */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <QuickActions
                  onAddUser={() => {
                    setUserToEdit(null);
                    setUserModalOpen(true);
                  }}
                  onReviewApprovals={() => setActiveTab('Event Approvals')}
                  onViewRegistrations={() => setActiveTab('Registrations')}
                  onViewTicketSales={() => setActiveTab('Ticket Sales')}
                  onManageSettings={() => setActiveTab('System Settings')}
                />

                <TicketSalesCard />

                <UpcomingEventsList />
              </div>

              {/* 8 & 10. APPROVALS & RECENT ACTIVITY ROW */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <PendingApprovals
                    events={pendingEventsList}
                    onView={setDetailsModalEvent}
                    onApprove={handleApproveEvent}
                    onReject={handleOpenReject}
                  />
                </div>

                <div className="lg:col-span-1">
                  <RecentActivity
                    onViewAll={() => setActiveTab('Activity Monitor')}
                  />
                </div>
              </div>

              {/* 9. RECENT USERS SECTION */}
              <div className="w-full">
                <RecentUsers
                  users={filteredUsers}
                  onViewAll={() => setActiveTab('User Management')}
                  onEdit={u => {
                    setUserToEdit(u);
                    setUserModalOpen(true);
                  }}
                  onDelete={setDeleteModalUser}
                  limit={5}
                />
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODALS */}
      <EventDetailsModal
        event={detailsModalEvent}
        onClose={() => setDetailsModalEvent(null)}
        onApprove={handleApproveEvent}
        onOpenReject={handleOpenReject}
      />

      <RejectEventModal
        isOpen={!!rejectModalEvent}
        eventTitle={rejectModalEvent?.name || ''}
        onClose={() => setRejectModalEvent(null)}
        onConfirmReject={handleConfirmReject}
      />

      <DeleteUserModal
        isOpen={!!deleteModalUser}
        userName={deleteModalUser?.name || ''}
        userEmail={deleteModalUser?.email || ''}
        onClose={() => setDeleteModalUser(null)}
        onConfirmDelete={handleDeleteUser}
      />

      <UserModal
        isOpen={userModalOpen}
        userToEdit={userToEdit}
        onClose={() => {
          setUserModalOpen(false);
          setUserToEdit(null);
        }}
        onSave={handleSaveUser}
      />
    </div>
  );
};
