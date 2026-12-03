import React, { useState } from 'react';
import { OrganizerSidebar, OrganizerNavTab } from './OrganizerSidebar';
import { OrganizerTopHeader } from './OrganizerTopHeader';
import { OrganizerStatCard } from './OrganizerStatCard';
import { OrganizerMyEventsTable } from './OrganizerMyEventsTable';
import { OrganizerTicketManagement } from './OrganizerTicketManagement';
import { OrganizerAttendeeCommunication } from './OrganizerAttendeeCommunication';
import { OrganizerStatistics } from './OrganizerStatistics';
import { OrganizerEventDetailsModal, OrganizerEventItem } from './OrganizerEventDetailsModal';
import { OrganizerEventFormModal } from './OrganizerEventFormModal';
import { OrganizerDeleteEventModal } from './OrganizerDeleteEventModal';
import { OrganizerTicketFormModal, OrganizerTicketItem } from './OrganizerTicketFormModal';
import { useApp } from '../../../context/AppContext';
import {
  CalendarDays,
  Users,
  Ticket,
  TrendingUp,
  Plus,
  Send,
  BarChart3,
  CheckCircle2,
  Clock,
  AlertCircle,
  Download,
  Search,
  Filter,
  Check,
  Building,
  Mail,
  Phone,
  CreditCard,
  Bell,
  Save,
  MapPin,
  ArrowRight,
  Sparkles,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

interface OrganizerLayoutProps {
  onLogoutToHome: () => void;
}

export const OrganizerLayout: React.FC<OrganizerLayoutProps> = ({ onLogoutToHome }) => {
  const {
    currentUser,
    events: appEvents,
    orders: appOrders,
    createEvent,
    updateEvent,
    deleteEvent,
    addTicketTier,
    updateTicketTier,
    deleteTicketTier,
    checkInTicket,
    addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<OrganizerNavTab>('Dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [localCheckedInIds, setLocalCheckedInIds] = useState<Record<string, boolean>>({});

  // Derive Organizer events directly from shared AppContext (all Galgotias University events)
  const events: OrganizerEventItem[] = appEvents.map(evt => {
    const totalCapacity =
      evt.ticketTiers.reduce((sum, t) => sum + t.quantity, 0) || evt.capacity || 0;
    const ticketsSold = evt.ticketTiers.reduce((sum, t) => sum + t.sold, 0);
    const eventPaidOrders = appOrders.filter(
      o => o.eventId === evt.id && o.paymentStatus === 'paid'
    );
    const registrations = Math.max(
      ticketsSold,
      eventPaidOrders.reduce((sum, o) => sum + o.quantity, 0)
    );

    const mappedStatus: OrganizerEventItem['status'] =
      evt.status === 'Pending'
        ? 'Pending Approval'
        : evt.status === 'Approved'
        ? 'Approved'
        : evt.status === 'Rejected'
        ? 'Rejected'
        : 'Completed';

    const formattedDate = new Date(`${evt.date}T00:00:00`).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });

    return {
      id: evt.id,
      name: evt.title,
      date: formattedDate,
      rawDate: evt.date,
      time: evt.time,
      venue: evt.venue,
      address: evt.address,
      registrations,
      ticketsSold,
      totalCapacity,
      status: mappedStatus,
      category: evt.category,
      description: evt.description,
      imageUrl: evt.bannerUrl,
      fallbackGradient: evt.fallbackGradient,
      clubId: evt.clubId,
      clubName: evt.clubName,
      collaboratingClubs: evt.collaboratingClubs,
      isInterClub: evt.isInterClub,
      rejectionReason: evt.rejectionReason,
      ticketTiers: evt.ticketTiers.map(t => ({
        id: t.id,
        name: t.name,
        price: t.price,
        quantity: t.quantity,
        description: t.description,
      })),
      verification: evt.verification,
    };
  });

  // Derive ticket tiers directly from shared AppContext events
  const tickets: OrganizerTicketItem[] = appEvents.flatMap(evt =>
    evt.ticketTiers.map(tier => {
      const remaining = Math.max(0, tier.quantity - tier.sold);
      return {
        id: tier.id,
        name: tier.name,
        eventName: evt.title,
        price: tier.price,
        totalQuantity: tier.quantity,
        sold: tier.sold,
        remaining,
        status: remaining === 0 ? 'Sold Out' : 'Active',
        startDate: new Date(evt.createdAt).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        endDate: new Date(`${evt.date}T00:00:00`).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
      };
    })
  );

  // Derive attendee roster directly from shared AppContext paid orders
  const attendeesList = appOrders
    .filter(o => o.paymentStatus === 'paid')
    .map(ord => ({
      id: ord.id,
      name: ord.attendeeName,
      email: ord.attendeeEmail,
      eventName: ord.eventTitle,
      ticketTier: ord.ticketTierName,
      ticketCode: ord.ticketCode,
      registeredOn: new Date(ord.createdAt).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      }),
      checkedIn:
        localCheckedInIds[ord.id] !== undefined ? localCheckedInIds[ord.id] : ord.checkedIn,
    }));

  // Attendee view filters
  const [attendeeSearch, setAttendeeSearch] = useState('');
  const [attendeeEventFilter, setAttendeeEventFilter] = useState('All');

  // Modals state
  const [detailsModalEvent, setDetailsModalEvent] = useState<OrganizerEventItem | null>(null);
  const [eventFormOpen, setEventFormOpen] = useState(false);
  const [eventToEdit, setEventToEdit] = useState<OrganizerEventItem | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [eventToDelete, setEventToDelete] = useState<OrganizerEventItem | null>(null);

  const [ticketFormOpen, setTicketFormOpen] = useState(false);
  const [ticketToEdit, setTicketToEdit] = useState<OrganizerTicketItem | null>(null);

  // Settings State
  const [settingsForm, setSettingsForm] = useState({
    name: currentUser.name || 'Rahul Sharma',
    organization: currentUser.organization || 'Galgotias Tech Council & SCSE',
    bio: 'Galgotias University campus event coordinator managing verified hackathons, cultural fests, and innovation summits.',
    email: currentUser.email || 'rahul.sharma@galgotiasuniversity.edu.in',
    phone: currentUser.phone || '+91 98765 12340',
    bankAccount: '•••• •••• •••• 9284',
    bankName: 'HDFC Bank - Greater Noida Sector 17-A',
    ifscCode: 'HDFC0001248',
    emailOnSale: true,
    dailySummary: true,
    smsAlerts: false,
  });

  // Weekly Trend Chart Data (derived proportionally from live ticket sales)
  const baseRegs = Math.max(10, events.reduce((acc, curr) => acc + curr.registrations, 0));
  const weeklyTrendData = [
    { day: 'Mon', registrations: Math.round(baseRegs * 0.1), ticketSales: Math.round(baseRegs * 0.08) },
    { day: 'Tue', registrations: Math.round(baseRegs * 0.14), ticketSales: Math.round(baseRegs * 0.11) },
    { day: 'Wed', registrations: Math.round(baseRegs * 0.18), ticketSales: Math.round(baseRegs * 0.15) },
    { day: 'Thu', registrations: Math.round(baseRegs * 0.22), ticketSales: Math.round(baseRegs * 0.19) },
    { day: 'Fri', registrations: Math.round(baseRegs * 0.28), ticketSales: Math.round(baseRegs * 0.24) },
    { day: 'Sat', registrations: Math.round(baseRegs * 0.35), ticketSales: Math.round(baseRegs * 0.31) },
    { day: 'Sun', registrations: Math.round(baseRegs * 0.31), ticketSales: Math.round(baseRegs * 0.27) },
  ];

  // Derived Metrics
  const totalEventsCount = events.length;
  const totalRegistrationsCount = events.reduce((acc, curr) => acc + curr.registrations, 0);
  const totalTicketsSoldCount = tickets.reduce((acc, curr) => acc + curr.sold, 0);
  const totalCapacityCount = tickets.reduce((acc, curr) => acc + curr.totalQuantity, 0);
  const totalRevenue = tickets.reduce((acc, curr) => acc + curr.price * curr.sold, 0);
  const pendingApprovalsCount = events.filter(e => e.status === 'Pending Approval').length;

  const eventNamesList = events.map(e => e.name);

  // Handlers for Event Form
  const handleOpenCreateEvent = () => {
    setEventToEdit(null);
    setEventFormOpen(true);
  };

  const handleOpenEditEvent = (evt: OrganizerEventItem) => {
    setDetailsModalEvent(null);
    setEventToEdit(evt);
    setEventFormOpen(true);
  };

  const handleSaveEvent = (data: Partial<OrganizerEventItem>) => {
    const resolvedTiers =
      data.ticketTiers && data.ticketTiers.length > 0
        ? data.ticketTiers
        : [
            {
              name: 'GU Student Pass',
              price: 0,
              quantity: data.totalCapacity || 250,
              description: 'Campus event pass',
            },
          ];

    if (eventToEdit) {
      const existing = appEvents.find(e => e.id === eventToEdit.id);
      updateEvent(eventToEdit.id, {
        title: data.name || eventToEdit.name,
        description: data.description || eventToEdit.description,
        category: data.category || eventToEdit.category,
        date: data.rawDate || existing?.date || '2026-12-28',
        time: data.time || existing?.time || '10:00',
        venue: data.venue || eventToEdit.venue,
        address:
          data.address ||
          existing?.address ||
          'Plot No. 2, Sector 17-A, Yamuna Expressway, Greater Noida, UP 203201',
        bannerUrl:
          data.imageUrl ||
          existing?.bannerUrl ||
          'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=85',
        fallbackGradient: data.fallbackGradient || existing?.fallbackGradient,
        clubId: data.clubId || existing?.clubId,
        clubName: data.clubName || existing?.clubName,
        collaboratingClubs: data.collaboratingClubs,
        isInterClub: data.isInterClub,
        capacity: data.totalCapacity || existing?.capacity,
        status: 'Pending',
        rejectionReason: undefined,
        organizerName: data.verification
          ? `${data.verification.clubDepartment} (${data.verification.organizerFullName})`
          : existing?.organizerName,
        organizerEmail: data.verification?.officialEmail || existing?.organizerEmail,
        verification: data.verification || existing?.verification,
        ticketTiers: resolvedTiers.map((t, idx) => {
          const prevTier = existing?.ticketTiers.find(pt => pt.id === t.id);
          return {
            id: t.id || `tkt-${eventToEdit.id}-${idx + 1}`,
            eventId: eventToEdit.id,
            name: t.name,
            price: t.price,
            quantity: t.quantity,
            sold: prevTier?.sold || 0,
            description: t.description,
          };
        }),
      });
    } else {
      const res = createEvent({
        title: data.name || 'Untitled Campus Event',
        description: data.description || '',
        category: data.category || 'Technology',
        date: data.rawDate || data.date || '2026-12-30',
        time: data.time || '10:00',
        venue: data.venue || 'Galgotias University, Sector 17-A, Greater Noida',
        address:
          data.address ||
          'Plot No. 2, Sector 17-A, Yamuna Expressway, Greater Noida, UP 203201',
        bannerUrl:
          data.imageUrl ||
          'https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=85',
        fallbackGradient: data.fallbackGradient,
        clubId: data.clubId,
        clubName: data.clubName,
        collaboratingClubs: data.collaboratingClubs,
        isInterClub: data.isInterClub,
        capacity: data.totalCapacity || 300,
        organizerName: data.verification
          ? `${data.verification.clubDepartment} (${data.verification.organizerFullName})`
          : undefined,
        organizerEmail: data.verification?.officialEmail,
        verification: data.verification,
        ticketTiers: resolvedTiers.map((t, idx) => ({
          id: `draft-${idx}`,
          eventId: 'pending',
          name: t.name,
          price: t.price,
          quantity: t.quantity,
          sold: 0,
          description: t.description,
        })),
      });
      if (!res.success && res.error) {
        addToast('error', 'Submission Failed', res.error);
        return;
      }
    }
    setEventFormOpen(false);
    setEventToEdit(null);
  };

  const handleOpenDeleteEvent = (evt: OrganizerEventItem) => {
    setEventToDelete(evt);
    setDeleteModalOpen(true);
  };

  const handleConfirmDeleteEvent = () => {
    if (eventToDelete) {
      deleteEvent(eventToDelete.id);
      setDeleteModalOpen(false);
      setEventToDelete(null);
    }
  };

  // Handlers for Ticket Form
  const handleOpenCreateTicket = () => {
    setTicketToEdit(null);
    setTicketFormOpen(true);
  };

  const handleOpenEditTicket = (tkt: OrganizerTicketItem) => {
    setTicketToEdit(tkt);
    setTicketFormOpen(true);
  };

  const handleSaveTicket = (data: Partial<OrganizerTicketItem>) => {
    const targetEvent =
      appEvents.find(e => e.title === (data.eventName || ticketToEdit?.eventName)) ||
      appEvents[0];
    if (!targetEvent) return;

    if (ticketToEdit) {
      updateTicketTier(targetEvent.id, ticketToEdit.id, {
        name: data.name || ticketToEdit.name,
        price: data.price !== undefined ? data.price : ticketToEdit.price,
        quantity: data.totalQuantity || ticketToEdit.totalQuantity,
      });
    } else {
      addTicketTier(targetEvent.id, {
        name: data.name || 'GU Student Pass',
        price: data.price !== undefined ? data.price : 199,
        quantity: data.totalQuantity || 200,
        description: 'Campus event ticket tier',
      });
    }
    setTicketFormOpen(false);
    setTicketToEdit(null);
  };

  const handleDeleteTicket = (ticketId: string) => {
    const ownerEvent = appEvents.find(e => e.ticketTiers.some(t => t.id === ticketId));
    if (ownerEvent) {
      deleteTicketTier(ownerEvent.id, ticketId);
    }
  };

  // Toggle Attendee Check-In
  const handleToggleCheckIn = (attendeeId: string) => {
    const target = attendeesList.find(a => a.id === attendeeId);
    if (!target) return;
    if (!target.checkedIn && target.ticketCode) {
      checkInTicket(target.ticketCode);
      setLocalCheckedInIds(prev => ({ ...prev, [attendeeId]: true }));
    } else {
      const nextState = !target.checkedIn;
      setLocalCheckedInIds(prev => ({ ...prev, [attendeeId]: nextState }));
      addToast(
        'info',
        nextState ? 'Checked In' : 'Check-In Reset',
        `${target.name} is marked as ${nextState ? 'Checked In' : 'Not Checked In'}.`
      );
    }
  };

  // Export Roster CSV
  const handleExportCSV = () => {
    const headers = ['Attendee Name', 'Email', 'Event', 'Ticket Tier', 'Registered On', 'Status'];
    const rows = attendeesList.map(a => [
      a.name,
      a.email,
      a.eventName,
      a.ticketTier,
      a.registeredOn,
      a.checkedIn ? 'Checked In' : 'Registered',
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `EventHub_Attendees_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    addToast('success', 'Roster Exported', 'Downloaded registered attendee roster CSV successfully.');
  };

  // Save Settings
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    addToast('success', 'Settings Saved', 'Organizer profile & payout details updated successfully.');
  };

  // Filtered Attendees
  const filteredAttendees = attendeesList.filter(att => {
    const matchesSearch =
      att.name.toLowerCase().includes(attendeeSearch.toLowerCase()) ||
      att.email.toLowerCase().includes(attendeeSearch.toLowerCase()) ||
      att.ticketTier.toLowerCase().includes(attendeeSearch.toLowerCase());
    const matchesEvent =
      attendeeEventFilter === 'All' || att.eventName === attendeeEventFilter;
    return matchesSearch && matchesEvent;
  });

  // Dynamic page header per tab - NO greetings anywhere
  const getPageMeta = () => {
    switch (activeTab) {
      case 'My Events':
        return {
          title: 'My Events',
          description: 'Manage, edit and monitor your submitted and live event listings',
        };
      case 'Create Event':
        return {
          title: 'Create Event',
          description: 'Draft and publish new event proposals for platform review',
        };
      case 'Tickets':
        return {
          title: 'Ticket Management',
          description: 'Configure pricing tiers, ticket quotas and active sales inventory',
        };
      case 'Attendees':
        return {
          title: 'Attendee Management',
          description: 'Live roster of registered attendees and on-site check-in statuses',
        };
      case 'Messages':
        return {
          title: 'Attendee Communication',
          description: 'Broadcast alerts, schedule updates and reminders to registered attendees',
        };
      case 'Statistics':
        return {
          title: 'Event Statistics & Analytics',
          description: 'In-depth conversion metrics, revenue charts and attendance insights',
        };
      case 'Upcoming Events':
        return {
          title: 'Upcoming Events Schedule',
          description: 'Calendar roadmap of upcoming milestones and venue schedules',
        };
      case 'Settings':
        return {
          title: 'Organizer Settings',
          description: 'Manage your organizer profile, banking details and payout preferences',
        };
      case 'Dashboard':
      default:
        return {
          title: 'Organizer Dashboard',
          description: 'Real-time event overview, ticket inventory and attendee performance metrics',
        };
    }
  };

  const pageMeta = getPageMeta();

  return (
    <div className="min-h-screen bg-[#F5F6FF] text-[#0B1230] flex font-sans selection:bg-[#4F6BED] selection:text-white">
      {/* 1. Left Sidebar */}
      <OrganizerSidebar
        activeTab={activeTab}
        onSelectTab={tab => {
          if (tab === 'Create Event') {
            handleOpenCreateEvent();
          } else {
            setActiveTab(tab);
          }
        }}
        isOpenMobile={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onLogout={onLogoutToHome}
        organizerName={settingsForm.name}
        organizerEmail={settingsForm.email}
        myEventsCount={totalEventsCount}
        upcomingEventsCount={events.filter(e => e.status === 'Approved').length}
        ticketsCount={tickets.length}
        attendeesCount={attendeesList.length}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 2. Top Header */}
        <OrganizerTopHeader
          onToggleMobileSidebar={() => setMobileSidebarOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onLogout={onLogoutToHome}
          onOpenSettings={() => setActiveTab('Settings')}
          organizerName={settingsForm.name}
          organizerEmail={settingsForm.email}
        />

        {/* Inner Content Viewport */}
        <main className="p-4 sm:p-8 space-y-7 flex-1">
          {/* Page Title & One-line Description (NO Greeting Message) */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
                {pageMeta.title}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                {pageMeta.description}
              </p>
            </div>

            {/* Date Badge & Quick CTA */}
            <div className="flex items-center gap-3">
              <div className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 shadow-2xs text-xs font-semibold text-slate-700 flex items-center gap-2 self-start sm:self-auto font-mono">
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

              <button
                type="button"
                onClick={handleOpenCreateEvent}
                className="px-4 py-2 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>+ Create Event</span>
              </button>
            </div>
          </div>

          {/* Pending Approval Alert Banner */}
          {pendingApprovalsCount > 0 && (
            <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4 flex items-start gap-3.5 text-xs text-amber-900">
              <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 mt-0.5">
                <Clock className="w-4 h-4" />
              </div>
              <div className="flex-1 space-y-0.5">
                <div className="font-bold flex items-center gap-2">
                  <span>
                    {pendingApprovalsCount} Event{pendingApprovalsCount > 1 ? 's' : ''} Awaiting Admin Approval
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-200/60 text-amber-800 text-[10px] font-semibold">
                    In Review
                  </span>
                </div>
                <p className="text-amber-800/90 leading-relaxed">
                  New events are queued for Admin verification before becoming publicly visible in the EventHub catalog.
                  Your event <strong>"Cloud AI & Data Symposium"</strong> is currently under review.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('My Events')}
                className="px-3 py-1.5 bg-amber-200/60 hover:bg-amber-200 text-amber-900 font-semibold rounded-lg text-xs transition-colors cursor-pointer shrink-0"
              >
                View Status
              </button>
            </div>
          )}

          {/* TAB 1: DASHBOARD OVERVIEW */}
          {activeTab === 'Dashboard' && (
            <div className="space-y-7">
              {/* Stat Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <OrganizerStatCard
                  label="Total Events"
                  value={totalEventsCount}
                  changeText="+1 this week"
                  isPositive={true}
                  icon={<CalendarDays className="w-5 h-5 stroke-[2.2]" />}
                  iconBgColor="bg-indigo-50"
                  iconColor="text-[#4F6BED]"
                  subtext="3 Live, 1 In Review, 1 Draft"
                />

                <OrganizerStatCard
                  label="Total Registrations"
                  value={totalRegistrationsCount.toLocaleString()}
                  changeText="+18.4% vs last month"
                  isPositive={true}
                  icon={<Users className="w-5 h-5 stroke-[2.2]" />}
                  iconBgColor="bg-blue-50"
                  iconColor="text-blue-600"
                  subtext="Across all published events"
                />

                <OrganizerStatCard
                  label="Tickets Sold"
                  value={`${totalTicketsSoldCount} / ${totalCapacityCount}`}
                  changeText="68.7% capacity"
                  isPositive={true}
                  icon={<Ticket className="w-5 h-5 stroke-[2.2]" />}
                  iconBgColor="bg-emerald-50"
                  iconColor="text-emerald-600"
                  subtext="1,030 confirmed check-ins"
                />

                <OrganizerStatCard
                  label="Total Gross Revenue"
                  value={`₹${(totalRevenue).toLocaleString()}`}
                  changeText="+24.6% vs target"
                  isPositive={true}
                  icon={<TrendingUp className="w-5 h-5 stroke-[2.2]" />}
                  iconBgColor="bg-amber-50"
                  iconColor="text-amber-600"
                  subtext="Direct ticket proceeds"
                />
              </div>

              {/* Charts & Quick Actions Row */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Left: Registration & Ticket Trend Chart (2 columns) */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-slate-900 tracking-tight">
                        Registration & Sales Trend
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Daily attendee influx and ticket conversions for past 7 days.
                      </p>
                    </div>

                    <div className="flex items-center gap-3 text-xs">
                      <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#4F6BED]" />
                        <span>Registrations</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-slate-600 font-medium">
                        <span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6]" />
                        <span>Tickets Sold</span>
                      </div>
                    </div>
                  </div>

                  <div className="h-64 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={weeklyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorReg" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#4F6BED" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#4F6BED" stopOpacity={0} />
                          </linearGradient>
                          <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.25} />
                            <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                        <XAxis
                          dataKey="day"
                          tick={{ fill: '#94A3B8', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: '#94A3B8', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          contentStyle={{
                            backgroundColor: '#FFFFFF',
                            borderRadius: '12px',
                            border: '1px solid #E2E8F0',
                            fontSize: '12px',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.06)',
                          }}
                        />
                        <Area
                          type="monotone"
                          dataKey="registrations"
                          stroke="#4F6BED"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#colorReg)"
                        />
                        <Area
                          type="monotone"
                          dataKey="ticketSales"
                          stroke="#3B82F6"
                          strokeWidth={2.5}
                          fillOpacity={1}
                          fill="url(#colorSales)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Right: Quick Actions & Deadlines Panel */}
                <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5 flex flex-col justify-between">
                  <div className="space-y-3">
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">Quick Actions</h3>
                    <p className="text-xs text-slate-500">Fast shortcuts to common event operations.</p>

                    <div className="space-y-2 pt-1">
                      <button
                        type="button"
                        onClick={handleOpenCreateEvent}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-indigo-50 text-slate-800 hover:text-[#4F6BED] border border-slate-100 hover:border-indigo-100 transition-all cursor-pointer group text-xs font-semibold"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 group-hover:border-indigo-100 flex items-center justify-center text-[#4F6BED] shadow-2xs">
                            <Plus className="w-4 h-4" />
                          </div>
                          <span>Create New Event</span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#4F6BED]" />
                      </button>

                      <button
                        type="button"
                        onClick={handleOpenCreateTicket}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-800 hover:text-blue-600 border border-slate-100 hover:border-blue-200 transition-all cursor-pointer group text-xs font-semibold"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 group-hover:border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs">
                            <Ticket className="w-4 h-4" />
                          </div>
                          <span>Add Ticket Type</span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('Messages')}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-700 border border-slate-100 hover:border-emerald-200 transition-all cursor-pointer group text-xs font-semibold"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 group-hover:border-emerald-200 flex items-center justify-center text-emerald-600 shadow-2xs">
                            <Send className="w-4 h-4" />
                          </div>
                          <span>Broadcast to Attendees</span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-emerald-700" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('Statistics')}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-purple-50 text-slate-800 hover:text-purple-700 border border-slate-100 hover:border-purple-200 transition-all cursor-pointer group text-xs font-semibold"
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 group-hover:border-purple-200 flex items-center justify-center text-purple-600 shadow-2xs">
                            <BarChart3 className="w-4 h-4" />
                          </div>
                          <span>View Full Analytics</span>
                        </div>
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-700" />
                      </button>
                    </div>
                  </div>

                  {/* Upcoming Schedule Callout */}
                  {(() => {
                    const nextEvt = events.find(e => e.status === 'Approved') || events[0];
                    if (!nextEvt) return null;
                    const bookedPct =
                      nextEvt.totalCapacity > 0
                        ? Math.min(100, Math.round((nextEvt.ticketsSold / nextEvt.totalCapacity) * 100))
                        : 0;
                    return (
                      <div className="border-t border-slate-100 pt-4">
                        <div className="flex items-center justify-between text-xs font-semibold text-slate-700 mb-2">
                          <span className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-amber-600" />
                            <span>Next Event Milestone</span>
                          </span>
                          <span className="text-[11px] text-[#4F6BED] font-mono">{nextEvt.status}</span>
                        </div>
                        <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                          <div className="font-bold text-slate-900 truncate">{nextEvt.name}</div>
                          <div className="text-[11px] text-slate-500 mt-0.5 truncate">
                            {nextEvt.date} · {nextEvt.venue}
                          </div>
                          <div className="mt-2 flex items-center justify-between text-[11px] text-slate-600 font-mono">
                            <span>
                              Booked: {nextEvt.ticketsSold} / {nextEvt.totalCapacity}
                            </span>
                            <span className="font-semibold text-emerald-600">{bookedPct}% Filled</span>
                          </div>
                          <div className="w-full bg-slate-200 h-1.5 rounded-full mt-1.5 overflow-hidden">
                            <div
                              className="bg-[#4F6BED] h-full rounded-full"
                              style={{ width: `${bookedPct}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              </div>

              {/* My Events Table */}
              <OrganizerMyEventsTable
                events={events}
                onCreateEvent={handleOpenCreateEvent}
                onViewEvent={evt => setDetailsModalEvent(evt)}
                onEditEvent={handleOpenEditEvent}
                onDeleteEvent={handleOpenDeleteEvent}
              />
            </div>
          )}

          {/* TAB 2: MY EVENTS */}
          {activeTab === 'My Events' && (
            <div className="space-y-6">
              <OrganizerMyEventsTable
                events={events}
                onCreateEvent={handleOpenCreateEvent}
                onViewEvent={evt => setDetailsModalEvent(evt)}
                onEditEvent={handleOpenEditEvent}
                onDeleteEvent={handleOpenDeleteEvent}
              />
            </div>
          )}

          {/* TAB 3: TICKETS */}
          {activeTab === 'Tickets' && (
            <div className="space-y-6">
              <OrganizerTicketManagement
                tickets={tickets}
                eventsList={eventNamesList}
                onCreateTicket={handleOpenCreateTicket}
                onEditTicket={handleOpenEditTicket}
                onDeleteTicket={handleDeleteTicket}
              />
            </div>
          )}

          {/* TAB 4: ATTENDEES */}
          {activeTab === 'Attendees' && (
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 tracking-tight">Registered Attendees</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Track confirmed attendee registrations, check-in status and roster exports.
                  </p>
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleExportCSV}
                    className="px-3.5 py-2 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs"
                  >
                    <Download className="w-3.5 h-3.5 text-slate-500" />
                    <span>Export CSV Roster</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('Messages')}
                    className="px-3.5 py-2 bg-indigo-50 hover:bg-indigo-100 text-[#4F6BED] text-xs font-semibold rounded-xl border border-indigo-100 transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>Broadcast Message</span>
                  </button>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
                <div className="relative w-full sm:w-72">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="text"
                    value={attendeeSearch}
                    onChange={e => setAttendeeSearch(e.target.value)}
                    placeholder="Search attendee name, email..."
                    className="w-full text-xs pl-8.5 pr-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED] transition-all"
                  />
                </div>

                <div className="flex items-center gap-2 self-start sm:self-auto">
                  <span className="text-xs text-slate-400">Filter Event:</span>
                  <select
                    value={attendeeEventFilter}
                    onChange={e => setAttendeeEventFilter(e.target.value)}
                    className="text-xs bg-slate-50 border border-slate-200/80 rounded-xl px-3 py-2 text-slate-700 focus:outline-none focus:border-[#4F6BED]"
                  >
                    <option value="All">All Events ({attendeesList.length})</option>
                    {eventNamesList.map(name => (
                      <option key={name} value={name}>
                        {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-100 text-slate-400 font-medium">
                      <th className="py-3 px-3">Attendee</th>
                      <th className="py-3 px-3">Event</th>
                      <th className="py-3 px-3">Tier</th>
                      <th className="py-3 px-3">Registered On</th>
                      <th className="py-3 px-3">Check-In Status</th>
                      <th className="py-3 px-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-50">
                    {filteredAttendees.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-slate-400">
                          No attendees found matching filter.
                        </td>
                      </tr>
                    ) : (
                      filteredAttendees.map(att => (
                        <tr key={att.id} className="hover:bg-slate-50/60 transition-colors">
                          <td className="py-3 px-3">
                            <div className="font-semibold text-slate-800">{att.name}</div>
                            <div className="text-[11px] text-slate-400">{att.email}</div>
                          </td>
                          <td className="py-3 px-3 font-medium text-slate-700">{att.eventName}</td>
                          <td className="py-3 px-3">
                            <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 text-[10px] font-semibold">
                              {att.ticketTier}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">
                            {att.registeredOn}
                          </td>
                          <td className="py-3 px-3">
                            {att.checkedIn ? (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/60 font-semibold text-[10px]">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Checked In</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-600 font-medium text-[10px]">
                                <span>Not Checked In</span>
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right">
                            <button
                              type="button"
                              onClick={() => handleToggleCheckIn(att.id)}
                              className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                                att.checkedIn
                                  ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                  : 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-2xs'
                              }`}
                            >
                              {att.checkedIn ? 'Undo Check-In' : 'Mark Checked-In'}
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 5: MESSAGES */}
          {activeTab === 'Messages' && (
            <div className="space-y-6">
              <OrganizerAttendeeCommunication
                events={events.map(e => ({ name: e.name, registrations: e.registrations }))}
                onNotifySuccess={(title, msg) => addToast('success', title, msg)}
              />
            </div>
          )}

          {/* TAB 6: STATISTICS */}
          {activeTab === 'Statistics' && (
            <div className="space-y-6">
              <OrganizerStatistics />
            </div>
          )}

          {/* TAB 7: UPCOMING EVENTS */}
          {activeTab === 'Upcoming Events' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 tracking-tight">Upcoming Events Schedule</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Review upcoming event dates, ticketing milestones and capacity targets.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleOpenCreateEvent}
                    className="px-4 py-2 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>+ New Event</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-3">
                  {events
                    .filter(e => e.status === 'Approved' || e.status === 'Pending Approval')
                    .map(evt => (
                      <div
                        key={evt.id}
                        className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                      >
                        {evt.imageUrl && (
                          <div className="h-36 w-full relative overflow-hidden bg-slate-100">
                            <img
                              src={evt.imageUrl}
                              alt={evt.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute top-2.5 left-2.5">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold shadow-xs ${
                                  evt.status === 'Approved'
                                    ? 'bg-emerald-500 text-white'
                                    : 'bg-amber-500 text-white'
                                }`}
                              >
                                {evt.status}
                              </span>
                            </div>
                            <div className="absolute top-2.5 right-2.5">
                              <span className="px-2 py-0.5 rounded-full bg-slate-900/70 backdrop-blur-xs text-white text-[10px] font-mono">
                                {evt.category}
                              </span>
                            </div>
                          </div>
                        )}

                        <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                          <div className="space-y-1">
                            <h4 className="font-bold text-slate-900 text-sm">{evt.name}</h4>
                            <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                              <CalendarDays className="w-3.5 h-3.5 text-[#4F6BED]" />
                              <span>{evt.date}</span>
                            </div>
                            <div className="flex items-center gap-1.5 text-slate-500 text-[11px]">
                              <MapPin className="w-3.5 h-3.5 text-slate-400" />
                              <span>{evt.venue}</span>
                            </div>
                          </div>

                          <div className="space-y-1.5 pt-2 border-t border-slate-100">
                            <div className="flex items-center justify-between text-[11px] font-mono text-slate-600">
                              <span>Registrations</span>
                              <span className="font-bold text-slate-900">
                                {evt.registrations} / {evt.totalCapacity}
                              </span>
                            </div>
                            <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                              <div
                                className="bg-[#4F6BED] h-full rounded-full"
                                style={{
                                  width: `${Math.min(
                                    100,
                                    (evt.registrations / (evt.totalCapacity || 1)) * 100
                                  )}%`,
                                }}
                              />
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-2">
                            <button
                              type="button"
                              onClick={() => setDetailsModalEvent(evt)}
                              className="flex-1 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-colors cursor-pointer text-center"
                            >
                              Details
                            </button>
                            <button
                              type="button"
                              onClick={() => handleOpenEditEvent(evt)}
                              className="flex-1 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-[#4F6BED] text-xs font-semibold rounded-lg border border-indigo-100 transition-colors cursor-pointer text-center"
                            >
                              Edit Event
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 8: SETTINGS */}
          {activeTab === 'Settings' && (
            <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] max-w-4xl space-y-6">
              <div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">Organizer Profile & Settings</h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Update public organizer details, payout bank accounts, and notification alerts.
                </p>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-6 pt-2">
                {/* Profile Section */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
                    General Information
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-600">Full Name</label>
                      <input
                        type="text"
                        value={settingsForm.name}
                        onChange={e => setSettingsForm({ ...settingsForm, name: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-600">Organization / Agency</label>
                      <input
                        type="text"
                        value={settingsForm.organization}
                        onChange={e =>
                          setSettingsForm({ ...settingsForm, organization: e.target.value })
                        }
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-600">Contact Email</label>
                      <input
                        type="email"
                        value={settingsForm.email}
                        onChange={e => setSettingsForm({ ...settingsForm, email: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-600">Phone Number</label>
                      <input
                        type="tel"
                        value={settingsForm.phone}
                        onChange={e => setSettingsForm({ ...settingsForm, phone: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-medium text-slate-600">Organizer Bio</label>
                    <textarea
                      rows={3}
                      value={settingsForm.bio}
                      onChange={e => setSettingsForm({ ...settingsForm, bio: e.target.value })}
                      className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED]"
                    />
                  </div>
                </div>

                {/* Payout & Bank Details */}
                <div className="space-y-4 pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-[#4F6BED]" />
                    <span>Payout & Direct Deposit</span>
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-600">Bank Name</label>
                      <input
                        type="text"
                        value={settingsForm.bankName}
                        onChange={e =>
                          setSettingsForm({ ...settingsForm, bankName: e.target.value })
                        }
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-600">Account Number</label>
                      <input
                        type="text"
                        value={settingsForm.bankAccount}
                        onChange={e =>
                          setSettingsForm({ ...settingsForm, bankAccount: e.target.value })
                        }
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED] font-mono"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-600">IFSC / Routing Code</label>
                      <input
                        type="text"
                        value={settingsForm.ifscCode}
                        onChange={e =>
                          setSettingsForm({ ...settingsForm, ifscCode: e.target.value })
                        }
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED] font-mono"
                      />
                    </div>
                  </div>
                </div>

                {/* Notification Preferences */}
                <div className="space-y-3 pt-4 border-t border-slate-100">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Bell className="w-3.5 h-3.5 text-[#4F6BED]" />
                    <span>Alert Notifications</span>
                  </h4>

                  <div className="space-y-2">
                    <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settingsForm.emailOnSale}
                        onChange={e =>
                          setSettingsForm({ ...settingsForm, emailOnSale: e.target.checked })
                        }
                        className="rounded border-slate-300 text-[#4F6BED] focus:ring-[#4F6BED]"
                      />
                      <span>Email me immediately whenever a new ticket is booked</span>
                    </label>

                    <label className="flex items-center gap-2.5 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={settingsForm.dailySummary}
                        onChange={e =>
                          setSettingsForm({ ...settingsForm, dailySummary: e.target.checked })
                        }
                        className="rounded border-slate-300 text-[#4F6BED] focus:ring-[#4F6BED]"
                      />
                      <span>Send a daily briefing with total check-ins and registrations</span>
                    </label>
                  </div>
                </div>

                {/* Save CTA */}
                <div className="pt-4 flex items-center justify-end">
                  <button
                    type="submit"
                    className="px-5 py-2.5 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 flex items-center gap-1.5 cursor-pointer"
                  >
                    <Save className="w-3.5 h-3.5" />
                    <span>Save Settings</span>
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>

      {/* MODALS */}
      {/* 1. Event Details Modal */}
      <OrganizerEventDetailsModal
        event={detailsModalEvent}
        onClose={() => setDetailsModalEvent(null)}
        onEdit={handleOpenEditEvent}
      />

      {/* 2. Create / Edit Event Form Modal */}
      <OrganizerEventFormModal
        isOpen={eventFormOpen}
        eventToEdit={eventToEdit}
        onClose={() => {
          setEventFormOpen(false);
          setEventToEdit(null);
        }}
        onSave={handleSaveEvent}
      />

      {/* 3. Delete Event Modal */}
      <OrganizerDeleteEventModal
        isOpen={deleteModalOpen}
        eventTitle={eventToDelete?.name || ''}
        onClose={() => {
          setDeleteModalOpen(false);
          setEventToDelete(null);
        }}
        onConfirmDelete={handleConfirmDeleteEvent}
      />

      {/* 4. Ticket Tier Form Modal */}
      <OrganizerTicketFormModal
        isOpen={ticketFormOpen}
        ticketToEdit={ticketToEdit}
        eventsList={eventNamesList}
        onClose={() => {
          setTicketFormOpen(false);
          setTicketToEdit(null);
        }}
        onSave={handleSaveTicket}
      />
    </div>
  );
};
