import React, { useState, useMemo, useEffect } from 'react';
import { AttendeeSidebar, AttendeeNavTab } from './AttendeeSidebar';
import { AttendeeTopHeader, AttendeeNotificationItem } from './AttendeeTopHeader';
import { AttendeeStatCard } from './AttendeeStatCard';
import { AttendeeNextEventCard } from './AttendeeNextEventCard';
import { AttendeeTicketModal, AttendeeTicketRecord } from './AttendeeTicketModal';
import { AttendeeEventDetailsModal, DiscoverEventItem } from './AttendeeEventDetailsModal';
import { AttendeeCheckoutModal } from './AttendeeCheckoutModal';
import { EditorialImage } from '../../common/EditorialImage';
import { useApp } from '../../../context/AppContext';
import {
  CLUB_DOMAINS,
  GALGOTIAS_CLUBS,
  DISCOVER_CATEGORIES,
  matchesDiscoverCategory,
  getEventClubBadgeText,
  eventMatchesClubFilter,
} from '../../../data/clubsAndEvents';
import {
  Calendar,
  Ticket,
  ClipboardCheck,
  Bell,
  Compass,
  ArrowRight,
  Clock,
  MapPin,
  Users,
  Search,
  Download,
  CheckCircle2,
  Camera,
  Save,
  ChevronRight,
  ChevronLeft,
  Filter,
  RotateCcw,
} from 'lucide-react';

interface AttendeeLayoutProps {
  onLogoutToHome: () => void;
}

interface RegistrationHistoryRecord {
  id: string;
  event: string;
  date: string;
  time: string;
  venue: string;
  ticketTier: string;
  amount: string;
  status: 'Confirmed' | 'Completed' | 'Cancelled' | 'Payment Failed';
  ticketId: string;
}

const formatDisplayDate = (dateStr: string): string => {
  const parsed = new Date(dateStr);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return parsed.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
};

const formatRelativeTime = (isoDate: string): string => {
  const diffMs = Date.now() - new Date(isoDate).getTime();
  if (Number.isNaN(diffMs) || diffMs < 60000) return 'Just now';
  const mins = Math.floor(diffMs / 60000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  return days === 1 ? 'Yesterday' : `${days} days ago`;
};

export const AttendeeLayout: React.FC<AttendeeLayoutProps> = ({ onLogoutToHome }) => {
  const {
    currentUser,
    events: appEvents,
    orders: appOrders,
    messages: appMessages,
    notifications: appNotifications,
    purchaseTickets,
    markAllNotificationsRead,
    updateUser,
    addToast,
  } = useApp();

  const [activeTab, setActiveTab] = useState<AttendeeNavTab>('Dashboard');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Attendee Profile Data synced with logged-in user
  const [profileData, setProfileData] = useState({
    name: currentUser.name || 'Himanshu Sharma',
    email: currentUser.email || 'himanshu.sharma@galgotiasuniversity.edu.in',
    phone: '+91 98765 43210',
    city: 'Greater Noida',
    country: 'India',
  });

  useEffect(() => {
    setProfileData(prev => ({
      ...prev,
      name: currentUser.name,
      email: currentUser.email,
    }));
  }, [currentUser.name, currentUser.email]);

  // Notification Preferences State
  const [notifPrefs, setNotifPrefs] = useState({
    eventUpdates: true,
    regConfirmations: true,
    ticketAlerts: true,
    eventReminders: true,
    promotions: false,
  });

  // Track locally read broadcast message IDs
  const [readMessageIds, setReadMessageIds] = useState<string[]>([]);

  // Attendee's orders from shared AppContext
  const myOrders = useMemo(
    () =>
      appOrders.filter(
        o =>
          o.attendeeId === currentUser.id ||
          o.attendeeEmail.toLowerCase() === currentUser.email.toLowerCase()
      ),
    [appOrders, currentUser.id, currentUser.email]
  );

  const registeredEventIds = useMemo(
    () => new Set(myOrders.filter(o => o.paymentStatus === 'paid').map(o => o.eventId)),
    [myOrders]
  );

  // Derive live Public Approved Events catalog from shared AppContext
  const catalogEvents: (DiscoverEventItem & { rawDate: string; soldCount: number })[] = useMemo(() => {
    return appEvents
      .filter(evt => evt.status === 'Approved')
      .map(evt => {
        const prices = evt.ticketTiers.map(t => t.price);
        const startingPrice = prices.length > 0 ? Math.min(...prices) : 0;
        const availableTickets = evt.ticketTiers.reduce(
          (sum, t) => sum + Math.max(0, t.quantity - t.sold),
          0
        );
        const soldCount = evt.ticketTiers.reduce((sum, t) => sum + t.sold, 0);

        return {
          id: evt.id,
          name: evt.title,
          organizer: evt.verification?.clubDepartment
            ? `${evt.verification.clubDepartment} (${evt.organizerName})`
            : evt.organizerName,
          organizerEmail: evt.organizerEmail,
          clubName: evt.clubName,
          collaboratingClubs: evt.collaboratingClubs,
          isInterClub: evt.isInterClub,
          clubBadge: getEventClubBadgeText(evt),
          fallbackGradient: evt.fallbackGradient,
          date: formatDisplayDate(evt.date),
          rawDate: evt.date,
          time: evt.time || '10:00 AM',
          venue: evt.venue,
          city: evt.address?.includes('Greater Noida') ? 'Greater Noida' : 'Galgotias Campus',
          category: evt.category,
          description: evt.description,
          imageUrl:
            evt.bannerUrl ||
            'https://images.unsplash.com/photo-1540575467063-178a50c2df87?auto=format&fit=crop&w=1200&q=85',
          startingPrice,
          availableTickets,
          soldCount,
          isRegistered: registeredEventIds.has(evt.id),
          ticketTiers: evt.ticketTiers.map(t => ({
            id: t.id,
            name: t.name,
            price: t.price,
            available: Math.max(0, t.quantity - t.sold),
            description: t.description || 'Verified campus event pass',
          })),
        };
      });
  }, [appEvents, registeredEventIds]);

  // Derive active purchased tickets from shared orders
  const ticketsList: AttendeeTicketRecord[] = useMemo(() => {
    return myOrders
      .filter(o => o.paymentStatus === 'paid')
      .map(o => {
        const matchedEvent = appEvents.find(e => e.id === o.eventId);
        return {
          id: o.id,
          ticketId: o.ticketCode || `GU-${o.id.toUpperCase()}`,
          eventName: o.eventTitle,
          ticketTier: o.ticketTierName,
          date: formatDisplayDate(o.eventDate),
          time: matchedEvent?.time || '10:00 AM',
          venue: o.eventVenue,
          status: o.checkedIn ? 'Used' : 'Confirmed',
          price: o.totalAmount === 0 ? 'Free' : `₹${o.totalAmount.toLocaleString('en-IN')}`,
          attendeeName: o.attendeeName,
        };
      });
  }, [myOrders, appEvents]);

  // Derive registration history from shared orders
  const historyList: RegistrationHistoryRecord[] = useMemo(() => {
    return myOrders.map(o => {
      const matchedEvent = appEvents.find(e => e.id === o.eventId);
      let status: RegistrationHistoryRecord['status'] = 'Confirmed';
      if (o.paymentStatus === 'failed') status = 'Payment Failed';
      else if (o.paymentStatus === 'refunded') status = 'Cancelled';
      else if (matchedEvent?.status === 'Completed') status = 'Completed';

      return {
        id: o.id,
        event: o.eventTitle,
        date: formatDisplayDate(o.eventDate),
        time: matchedEvent?.time || '10:00 AM',
        venue: o.eventVenue,
        ticketTier: o.ticketTierName,
        amount: o.totalAmount === 0 ? 'Free' : `₹${o.totalAmount.toLocaleString('en-IN')}`,
        status,
        ticketId: o.ticketCode || `GU-${o.id.toUpperCase()}`,
      };
    });
  }, [myOrders, appEvents]);

  // Derive live notifications from AppContext notifications + organizer broadcast messages
  const notifications: AttendeeNotificationItem[] = useMemo(() => {
    const broadcastItems: AttendeeNotificationItem[] = appMessages
      .filter(
        m => registeredEventIds.has(m.eventId) || appEvents.some(e => e.id === m.eventId && e.status === 'Approved')
      )
      .map(m => ({
        id: m.id,
        title: m.subject,
        message: `${m.content} — ${m.senderName}`,
        time: formatRelativeTime(m.createdAt),
        read: m.readBy.includes(currentUser.id) || readMessageIds.includes(m.id),
        event: m.eventTitle,
      }));

    const systemItems: AttendeeNotificationItem[] = appNotifications.map(n => ({
      id: n.id,
      title: n.title,
      message: n.message,
      time: n.time || formatRelativeTime(n.createdAt),
      read: n.read,
      event: n.event || 'Galgotias Campus Update',
    }));

    return [...broadcastItems, ...systemItems];
  }, [appMessages, appNotifications, appEvents, registeredEventIds, currentUser.id, readMessageIds]);

  // Discover Events Filters
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedClub, setSelectedClub] = useState('All');
  const [selectedCity] = useState('All');

  // Modals State
  const [ticketModalItem, setTicketModalItem] = useState<AttendeeTicketRecord | null>(null);
  const [eventDetailsModalItem, setEventDetailsModalItem] = useState<DiscoverEventItem | null>(null);
  const [checkoutModalOpen, setCheckoutModalOpen] = useState(false);
  const [checkoutEvent, setCheckoutEvent] = useState<DiscoverEventItem | null>(null);
  const [checkoutTierId, setCheckoutTierId] = useState('');
  const [checkoutQuantity, setCheckoutQuantity] = useState(1);

  // History Pagination
  const [historyPage, setHistoryPage] = useState(1);
  const itemsPerPage = 5;
  const totalHistoryPages = Math.max(1, Math.ceil(historyList.length / itemsPerPage));
  const displayedHistory = historyList.slice(
    (historyPage - 1) * itemsPerPage,
    historyPage * itemsPerPage
  );

  // Highlighted Next Event derived from live tickets or first approved campus event
  const nextEventHighlight = useMemo(() => {
    const firstTicket = ticketsList[0];
    if (firstTicket) {
      const matchedCatalog = catalogEvents.find(c => c.name === firstTicket.eventName);
      return {
        eventName: firstTicket.eventName,
        date: firstTicket.date,
        time: firstTicket.time,
        venue: firstTicket.venue,
        ticketId: firstTicket.ticketId,
        ticketTier: firstTicket.ticketTier,
        targetDate: matchedCatalog?.rawDate
          ? `${matchedCatalog.rawDate}T10:00:00`
          : '2026-10-16T10:00:00',
        ticketRecord: firstTicket,
        catalogItem: matchedCatalog || catalogEvents[0] || null,
      };
    }
    const firstCatalog = catalogEvents[0];
    if (firstCatalog) {
      return {
        eventName: firstCatalog.name,
        date: firstCatalog.date,
        time: firstCatalog.time,
        venue: firstCatalog.venue,
        ticketId: 'OPEN FOR REGISTRATION',
        ticketTier: firstCatalog.ticketTiers[0]?.name || 'Campus Pass',
        targetDate: `${firstCatalog.rawDate}T10:00:00`,
        ticketRecord: null,
        catalogItem: firstCatalog,
      };
    }
    return null;
  }, [ticketsList, catalogEvents]);

  // Handlers
  const handleMarkAllNotificationsRead = () => {
    markAllNotificationsRead();
    setReadMessageIds(appMessages.map(m => m.id));
    addToast('info', 'Notifications Cleared', 'All campus event updates marked as read.');
  };

  const handleOpenTicketModal = (ticket: AttendeeTicketRecord) => {
    setTicketModalItem(ticket);
  };

  const handleDownloadTicket = () => {
    addToast(
      'success',
      'Ticket Downloaded',
      `Digital QR entry pass for ${ticketModalItem?.eventName || 'campus event'} downloaded as PDF.`
    );
  };

  const handleStartCheckout = (event: DiscoverEventItem, tierId: string, quantity: number) => {
    setEventDetailsModalItem(null);
    setCheckoutEvent(event);
    setCheckoutTierId(tierId);
    setCheckoutQuantity(quantity);
    setCheckoutModalOpen(true);
  };

  const handlePaymentSuccess = (
    event: DiscoverEventItem,
    _tierName: string,
    _totalAmount: number,
    qty: number
  ) => {
    const resolvedTierId = checkoutTierId || event.ticketTiers[0]?.id || '';
    const result = purchaseTickets({
      eventId: event.id,
      ticketTierId: resolvedTierId,
      quantity: qty,
    });
    if (!result.success && result.error) {
      addToast('error', 'Registration Failed', result.error);
    }
    return result;
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!profileData.name.trim() || !profileData.email.trim()) {
      addToast('error', 'Validation Error', 'Name and email address are required.');
      return;
    }
    updateUser(currentUser.id, {
      name: profileData.name.trim(),
      email: profileData.email.trim(),
    });
    addToast('success', 'Profile Saved', 'Your student profile has been updated.');
  };

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    addToast('success', 'Preferences Updated', 'Notification preferences saved.');
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  // Discover Categories (Consistent Galgotias University taxonomy)
  const categoriesList = DISCOVER_CATEGORIES;

  const filteredCatalog = catalogEvents.filter(evt => {
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      evt.name.toLowerCase().includes(q) ||
      evt.venue.toLowerCase().includes(q) ||
      evt.category.toLowerCase().includes(q) ||
      evt.organizer.toLowerCase().includes(q) ||
      (evt.clubBadge && evt.clubBadge.toLowerCase().includes(q)) ||
      evt.city.toLowerCase().includes(q);
    const matchesCat = matchesDiscoverCategory(evt.category, selectedCategory);
    const matchesClub = eventMatchesClubFilter(
      {
        clubName: evt.clubName,
        collaboratingClubs: evt.collaboratingClubs,
        isInterClub: evt.isInterClub,
        organizerName: evt.organizer,
      },
      selectedClub
    );
    const matchesCity = selectedCity === 'All' || evt.city === selectedCity;
    return matchesSearch && matchesCat && matchesClub && matchesCity;
  });

  // Dynamic page header metadata per tab - NO greetings anywhere
  const getPageMeta = () => {
    switch (activeTab) {
      case 'Discover Events':
        return {
          title: 'Discover Events',
          description: 'Browse verified Galgotias University fests, hackathons, summits, and workshops',
        };
      case 'My Events':
        return {
          title: 'My Registered Events',
          description: 'Overview of all upcoming and past events you are currently booked for',
        };
      case 'My Tickets':
        return {
          title: 'My Tickets & Badges',
          description: 'View digital passes, scan QR codes and download printable booking vouchers',
        };
      case 'Event Updates':
        return {
          title: 'Event Updates & Broadcasts',
          description: 'Live alerts, venue change notices and reminders from event organizers',
        };
      case 'Registration History':
        return {
          title: 'Registration History & Receipts',
          description: 'Complete audit trail of all previous ticket bookings and payment transactions',
        };
      case 'Profile':
        return {
          title: 'Attendee Profile & Settings',
          description: 'Manage personal contact information, preferences and communication channels',
        };
      case 'Dashboard':
      default:
        return {
          title: 'Attendee Dashboard',
          description: 'Track your registered events, active tickets and latest organizer announcements',
        };
    }
  };

  const pageMeta = getPageMeta();

  return (
    <div className="min-h-screen bg-[#F5F6FF] text-[#0F172A] flex font-sans selection:bg-[#4F6BED] selection:text-white">
      {/* 1. Left Sidebar */}
      <AttendeeSidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        unreadUpdatesCount={unreadCount}
        isOpenMobile={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
        onLogout={onLogoutToHome}
        attendeeName={profileData.name}
        attendeeEmail={profileData.email}
        myEventsCount={catalogEvents.filter(e => e.isRegistered).length}
        myTicketsCount={ticketsList.length}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* 2. Top Header */}
        <AttendeeTopHeader
          onToggleMobileSidebar={() => setMobileSidebarOpen(true)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          notifications={notifications}
          onMarkAllNotificationsRead={handleMarkAllNotificationsRead}
          onNavigateToTab={setActiveTab}
          onLogout={onLogoutToHome}
          attendeeName={profileData.name}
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

            {/* Current Date Badge & Discover Events CTA */}
            <div className="flex items-center gap-3">
              <div className="px-3.5 py-1.5 rounded-full bg-white border border-slate-200/80 shadow-2xs text-xs font-semibold text-slate-700 flex items-center gap-2 self-start sm:self-auto font-mono">
                <span className="w-2 h-2 rounded-full bg-[#4F6BED]" />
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
                onClick={() => setActiveTab('Discover Events')}
                className="px-4 py-2 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 flex items-center gap-1.5 cursor-pointer"
              >
                <Compass className="w-4 h-4" />
                <span>Discover Events</span>
              </button>
            </div>
          </div>

          {/* TAB 1: MAIN DASHBOARD */}
          {activeTab === 'Dashboard' && (
            <div className="space-y-7">
              {/* 4. Four Summary Statistic Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <AttendeeStatCard
                  label="Upcoming Events"
                  value={catalogEvents.filter(e => e.isRegistered).length}
                  subtext="Events you're registered for"
                  icon={<Calendar className="w-5 h-5 stroke-[2.2]" />}
                  iconBgColor="bg-indigo-50"
                  iconColor="text-[#4F6BED]"
                  onClick={() => setActiveTab('My Events')}
                />

                <AttendeeStatCard
                  label="Active Tickets"
                  value={ticketsList.length}
                  subtext="Tickets available"
                  icon={<Ticket className="w-5 h-5 stroke-[2.2]" />}
                  iconBgColor="bg-blue-50"
                  iconColor="text-blue-600"
                  onClick={() => setActiveTab('My Tickets')}
                />

                <AttendeeStatCard
                  label="Total Registrations"
                  value={historyList.length}
                  subtext="All-time registrations"
                  icon={<ClipboardCheck className="w-5 h-5 stroke-[2.2]" />}
                  iconBgColor="bg-emerald-50"
                  iconColor="text-emerald-600"
                  onClick={() => setActiveTab('Registration History')}
                />

                <AttendeeStatCard
                  label="Event Updates"
                  value={unreadCount}
                  subtext="Unread updates"
                  badge={unreadCount > 0 ? `${unreadCount} new` : undefined}
                  icon={<Bell className="w-5 h-5 stroke-[2.2]" />}
                  iconBgColor="bg-amber-50"
                  iconColor="text-amber-600"
                  onClick={() => setActiveTab('Event Updates')}
                />
              </div>

              {/* 6. Highlighted Next Event / Dynamic Countdown Card */}
              {nextEventHighlight && (
                <AttendeeNextEventCard
                  eventName={nextEventHighlight.eventName}
                  date={nextEventHighlight.date}
                  time={nextEventHighlight.time}
                  venue={nextEventHighlight.venue}
                  ticketId={nextEventHighlight.ticketId}
                  ticketTier={nextEventHighlight.ticketTier}
                  targetDate={nextEventHighlight.targetDate}
                  onViewTicket={() => {
                    if (nextEventHighlight.ticketRecord) {
                      handleOpenTicketModal(nextEventHighlight.ticketRecord);
                    } else if (nextEventHighlight.catalogItem) {
                      setEventDetailsModalItem(nextEventHighlight.catalogItem);
                    }
                  }}
                  onViewEvent={() => {
                    if (nextEventHighlight.catalogItem) {
                      setEventDetailsModalItem(nextEventHighlight.catalogItem);
                    }
                  }}
                />
              )}

              {/* Main Two-Column Layout */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* 5. Left Column: Upcoming Events Section (2 columns) */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-base font-bold text-[#0B1230] tracking-tight">
                        Upcoming Events
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Events you're registered for.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setActiveTab('My Events')}
                      className="text-xs font-semibold text-[#4F6BED] hover:text-[#A855F7] flex items-center gap-1 cursor-pointer"
                    >
                      <span>View All</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="space-y-3">
                    {catalogEvents.slice(0, 3).map(evt => (
                      <div
                        key={evt.id}
                        className="bg-white rounded-2xl border border-slate-100 p-4 sm:p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:border-slate-200 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-4 min-w-0">
                          <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 shadow-2xs">
                            <EditorialImage
                              src={evt.imageUrl}
                              alt={evt.name}
                              fallbackTitle={evt.name}
                              fallbackGradient={evt.fallbackGradient}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 space-y-1">
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border uppercase ${
                                  evt.isRegistered
                                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200/60'
                                    : 'bg-indigo-50 text-[#4F6BED] border-indigo-200/60'
                                }`}
                              >
                                {evt.isRegistered ? 'Registered' : 'Verified Open'}
                              </span>
                              <span className="text-[11px] text-slate-400 font-mono">
                                {evt.category}
                              </span>
                            </div>
                            <h4 className="font-bold text-[#0B1230] text-sm tracking-tight truncate">
                              {evt.name}
                            </h4>
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500">
                              <span className="flex items-center gap-1">
                                <Calendar className="w-3.5 h-3.5 text-[#4F6BED]" />
                                <span>{evt.date}</span>
                              </span>
                              <span>·</span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3.5 h-3.5 text-slate-400" />
                                <span>{evt.time}</span>
                              </span>
                              <span>·</span>
                              <span className="flex items-center gap-1 truncate">
                                <MapPin className="w-3.5 h-3.5 text-slate-400" />
                                <span className="truncate">{evt.venue}</span>
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between sm:justify-end gap-3 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-100">
                          <div className="text-left sm:text-right">
                            <span className="text-[11px] text-slate-400 flex items-center gap-1">
                              <Users className="w-3 h-3 text-slate-400" />
                              <span>{evt.soldCount} attendees</span>
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => setEventDetailsModalItem(evt)}
                            className="px-4 py-2 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-[#4F6BED] border border-slate-200 hover:border-indigo-100 text-xs font-semibold rounded-xl transition-all shadow-2xs cursor-pointer"
                          >
                            View Event
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Right Column: Quick Actions & Recent Activity */}
                <div className="space-y-6">
                  {/* 13. Quick Actions */}
                  <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
                    <div>
                      <h3 className="text-base font-bold text-[#0B1230] tracking-tight">Quick Actions</h3>
                      <p className="text-xs text-slate-500 mt-0.5">Instant access to key tasks</p>
                    </div>

                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('Discover Events')}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-indigo-50/60 text-slate-800 hover:text-[#4F6BED] border border-slate-100 hover:border-indigo-100 transition-all cursor-pointer group text-xs text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 group-hover:border-indigo-200 flex items-center justify-center text-[#4F6BED] shadow-2xs">
                            <Compass className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold">Discover Events</div>
                            <div className="text-[11px] text-slate-400">Find events you may like</div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-[#4F6BED]" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('My Tickets')}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-blue-50 text-slate-800 hover:text-blue-600 border border-slate-100 hover:border-blue-200 transition-all cursor-pointer group text-xs text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 group-hover:border-blue-200 flex items-center justify-center text-blue-600 shadow-2xs">
                            <Ticket className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold">My Tickets</div>
                            <div className="text-[11px] text-slate-400">View purchased passes</div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-blue-600" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('Registration History')}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-emerald-50 text-slate-800 hover:text-emerald-700 border border-slate-100 hover:border-emerald-200 transition-all cursor-pointer group text-xs text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 group-hover:border-emerald-200 flex items-center justify-center text-emerald-600 shadow-2xs">
                            <ClipboardCheck className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold">Registration History</div>
                            <div className="text-[11px] text-slate-400">Review past invoices</div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-emerald-700" />
                      </button>

                      <button
                        type="button"
                        onClick={() => setActiveTab('Profile')}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-slate-50 hover:bg-amber-50 text-slate-800 hover:text-amber-700 border border-slate-100 hover:border-amber-200 transition-all cursor-pointer group text-xs text-left"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 group-hover:border-amber-200 flex items-center justify-center text-amber-600 shadow-2xs">
                            <Bell className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="font-bold">Notification Settings</div>
                            <div className="text-[11px] text-slate-400">Manage event updates</div>
                          </div>
                        </div>
                        <ChevronRight className="w-4 h-4 text-slate-400 group-hover:text-amber-700" />
                      </button>
                    </div>
                  </div>

                  {/* 14. Recent Activity */}
                  <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
                    <h3 className="text-base font-bold text-[#0B1230] tracking-tight">Recent Activity</h3>

                    <div className="space-y-3.5 text-xs">
                      {historyList.slice(0, 3).map((rec, idx) => (
                        <div key={rec.id} className="flex items-start gap-3">
                          <span
                            className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                              idx === 0
                                ? 'bg-[#4F6BED]'
                                : idx === 1
                                ? 'bg-blue-500'
                                : 'bg-emerald-500'
                            }`}
                          />
                          <div>
                            <div className="font-medium text-slate-800">
                              {rec.status === 'Payment Failed'
                                ? 'Payment failed for '
                                : 'Registered for '}
                              <strong>{rec.event}</strong> ({rec.ticketTier})
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                              {rec.date} · {rec.amount}
                            </div>
                          </div>
                        </div>
                      ))}

                      {notifications.slice(0, 1).map(notif => (
                        <div key={notif.id} className="flex items-start gap-3">
                          <span className="w-2 h-2 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                          <div>
                            <div className="font-medium text-slate-800">
                              {notif.title} — <strong>{notif.event}</strong>
                            </div>
                            <div className="text-[11px] text-slate-400 font-mono mt-0.5">
                              {notif.time}
                            </div>
                          </div>
                        </div>
                      ))}

                      {historyList.length === 0 && notifications.length === 0 && (
                        <p className="text-slate-400">
                          No activity recorded yet. Register for a Galgotias University event to get started.
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* 7. Quick My Tickets Section Preview */}
              <div className="space-y-4 pt-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-[#0B1230] tracking-tight">My Tickets</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      View and manage your purchased event tickets.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('My Tickets')}
                    className="text-xs font-semibold text-[#4F6BED] hover:text-[#A855F7] flex items-center gap-1 cursor-pointer"
                  >
                    <span>View All Tickets</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {ticketsList.slice(0, 2).map(tkt => (
                    <div
                      key={tkt.id}
                      className="bg-white rounded-2xl border border-slate-100 p-5 shadow-[0_2px_12px_rgba(0,0,0,0.03)] hover:border-slate-200 transition-all flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#4F6BED] font-bold text-[10px]">
                            {tkt.ticketTier} TICKET
                          </span>
                          <span className="text-[10px] font-mono text-slate-400">
                            {tkt.ticketId}
                          </span>
                        </div>

                        <h4 className="font-bold text-[#0B1230] text-base">{tkt.eventName}</h4>

                        <div className="text-xs text-slate-500 space-y-1">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#4F6BED]" />
                            <span>{tkt.date}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>{tkt.venue}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-md">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Status: Confirmed</span>
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenTicketModal(tkt)}
                            className="px-3 py-1.5 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-lg transition-all shadow-md shadow-[#4F6BED]/20 cursor-pointer"
                          >
                            View Ticket
                          </button>
                          <button
                            type="button"
                            onClick={handleDownloadTicket}
                            className="p-1.5 bg-slate-50 hover:bg-slate-100 text-slate-600 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                            title="Download PDF Ticket"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: DISCOVER EVENTS */}
          {activeTab === 'Discover Events' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
                <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-[#0B1230] tracking-tight">Discover Campus Events</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Explore verified Galgotias University fests, hackathons, competitions, and inter-club flagships.
                    </p>
                  </div>

                  {/* Filter by Club Dropdown + Search Input */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <div className="relative min-w-[230px]">
                      <Filter className="w-3.5 h-3.5 text-[#153E35] absolute left-3 top-2.5 pointer-events-none" />
                      <select
                        aria-label="Filter by Club"
                        value={selectedClub}
                        onChange={e => setSelectedClub(e.target.value)}
                        className="w-full text-xs font-medium pl-8.5 pr-8 py-2 bg-[#FAF7F2] border border-[#EAE5DF] text-[#1C1917] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#153E35]/20 focus:border-[#153E35] transition-all cursor-pointer"
                      >
                        <option value="All">Filter by Club: All 25 Clubs</option>
                        <option value="Inter-Club Collaborations">
                          ★ Inter-Club Collaborations
                        </option>
                        {CLUB_DOMAINS.map(domain => (
                          <optgroup key={domain.id} label={domain.label}>
                            {GALGOTIAS_CLUBS.filter(c => c.domain === domain.id).map(club => (
                              <option key={club.id} value={club.name}>
                                {club.fullName}
                              </option>
                            ))}
                          </optgroup>
                        ))}
                      </select>
                    </div>

                    <div className="relative w-full sm:w-64">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                        placeholder="Search event, club, venue..."
                        className="w-full text-xs pl-8.5 pr-3 py-2 bg-slate-50 border border-slate-200/80 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#4F6BED]/20 focus:border-[#4F6BED] transition-all"
                      />
                    </div>
                  </div>
                </div>

                {/* Category Pills & Active Filter Summary */}
                <div className="flex items-center justify-between gap-3 flex-wrap">
                  <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
                    {categoriesList.map(cat => (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => setSelectedCategory(cat)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                          selectedCategory === cat
                            ? 'bg-[#153E35] text-white shadow-xs font-bold'
                            : 'bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/60'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>

                  {(selectedCategory !== 'All' || selectedClub !== 'All' || searchQuery.trim() !== '') && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedCategory('All');
                        setSelectedClub('All');
                        setSearchQuery('');
                      }}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B54723] hover:text-[#9A3B1C] cursor-pointer shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Reset Filters ({filteredCatalog.length} shown)</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Event Cards Grid */}
              {filteredCatalog.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200/80 p-12 text-center space-y-3">
                  <Compass className="w-8 h-8 text-[#B54723] mx-auto" />
                  <h4 className="text-base font-bold text-[#0B1230]">
                    No verified events match your selected club or category
                  </h4>
                  <p className="text-xs text-slate-500 max-w-md mx-auto">
                    Try choosing another Galgotias University club or reset filters to browse all {catalogEvents.length} live campus events.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCategory('All');
                      setSelectedClub('All');
                      setSearchQuery('');
                    }}
                    className="px-4 py-2 bg-[#153E35] hover:bg-[#0F2E27] text-white text-xs font-semibold rounded-xl cursor-pointer transition-colors"
                  >
                    Show All {catalogEvents.length} Campus Events
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {filteredCatalog.map(evt => (
                    <div
                      key={evt.id}
                      className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col justify-between"
                    >
                      <div className="h-44 w-full relative overflow-hidden">
                        <EditorialImage
                          src={evt.imageUrl}
                          alt={evt.name}
                          fallbackTitle={evt.name}
                          fallbackGradient={evt.fallbackGradient}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-3 left-3 flex items-center gap-1.5">
                          <span className="px-2.5 py-1 rounded-full bg-black/65 backdrop-blur-xs text-white text-[10px] font-bold uppercase">
                            {evt.category}
                          </span>
                          {evt.isInterClub && (
                            <span className="px-2.5 py-1 rounded-full bg-[#B54723] text-white text-[10px] font-bold uppercase shadow-xs">
                              Inter-Club
                            </span>
                          )}
                        </div>
                        {evt.isRegistered && (
                          <div className="absolute top-3 right-3">
                            <span className="px-2.5 py-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold uppercase shadow-xs">
                              REGISTERED
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
                        <div className="space-y-2">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#FAF7F2] border border-[#EAE5DF] text-[11px] font-semibold text-[#153E35] max-w-full">
                            <Users className="w-3 h-3 text-[#B54723] shrink-0" />
                            <span className="truncate">{evt.clubBadge}</span>
                          </div>

                          <h4 className="font-bold text-[#0B1230] text-base leading-snug">{evt.name}</h4>
                          <div className="flex items-center gap-1.5 text-slate-500 text-xs">
                            <Calendar className="w-3.5 h-3.5 text-[#4F6BED] shrink-0" />
                            <span>{evt.date} · {evt.time}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-slate-500 text-xs">
                            <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                            <span className="truncate">{evt.venue}, {evt.city}</span>
                          </div>
                          <p className="text-xs text-slate-500 line-clamp-2 pt-0.5">{evt.description}</p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                          <div>
                            <span className="text-[10px] text-slate-400 block font-medium">FROM</span>
                            <span className="text-base font-bold font-mono text-slate-900">
                              {evt.startingPrice === 0 ? 'Free' : `₹${evt.startingPrice}`}
                            </span>
                          </div>

                          <button
                            type="button"
                            onClick={() => setEventDetailsModalItem(evt)}
                            className="px-4 py-2 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 cursor-pointer"
                          >
                            View Event
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: MY EVENTS */}
          {activeTab === 'My Events' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#0B1230] tracking-tight">My Registered Events</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Review all upcoming events where your attendance is confirmed.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('Discover Events')}
                    className="px-4 py-2 bg-indigo-50 hover:bg-indigo-100 text-[#4F6BED] text-xs font-semibold rounded-xl transition-all border border-indigo-200 flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Explore More Events</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                  {catalogEvents.filter(e => e.isRegistered).map(evt => (
                    <div
                      key={evt.id}
                      className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                    >
                      <div className="flex items-start gap-4">
                        <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0">
                          <EditorialImage
                            src={evt.imageUrl}
                            alt={evt.name}
                            fallbackTitle={evt.name}
                            fallbackGradient={evt.fallbackGradient}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="space-y-1 min-w-0">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200/60 uppercase">
                            Registered
                          </span>
                          <h4 className="font-bold text-[#0B1230] text-sm truncate">{evt.name}</h4>
                          <div className="text-xs text-slate-500 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-[#4F6BED]" />
                            <span>{evt.date}</span>
                          </div>
                          <div className="text-xs text-slate-500 flex items-center gap-1 truncate">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span className="truncate">{evt.venue}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-600">
                          Organizer: <span className="text-slate-800">{evt.organizer}</span>
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setEventDetailsModalItem(evt)}
                            className="px-3 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg border border-slate-200 transition-colors cursor-pointer"
                          >
                            Details
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const found = ticketsList.find(t => t.eventName === evt.name) || ticketsList[0];
                              handleOpenTicketModal(found);
                            }}
                            className="px-3.5 py-1.5 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-lg transition-all shadow-md shadow-[#4F6BED]/20 cursor-pointer"
                          >
                            View Ticket
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: MY TICKETS */}
          {activeTab === 'My Tickets' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#0B1230] tracking-tight">My Tickets</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      View and manage your purchased event tickets.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('Discover Events')}
                    className="px-4 py-2 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 flex items-center gap-1.5 self-start sm:self-auto cursor-pointer"
                  >
                    <Compass className="w-3.5 h-3.5" />
                    <span>Buy More Tickets</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
                  {ticketsList.map(tkt => (
                    <div
                      key={tkt.id}
                      className="bg-white rounded-2xl border border-slate-200/80 p-5 shadow-2xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                    >
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-[#4F6BED] font-bold text-[10px] tracking-wide uppercase">
                            {tkt.ticketTier} TICKET
                          </span>
                          <span className="text-xs font-mono font-semibold text-slate-600 bg-slate-50 px-2 py-0.5 rounded-md border border-slate-200">
                            ID: {tkt.ticketId}
                          </span>
                        </div>

                        <h4 className="font-bold text-[#0B1230] text-lg">{tkt.eventName}</h4>

                        <div className="grid grid-cols-2 gap-2 text-xs text-slate-600 pt-1">
                          <div className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#4F6BED]" />
                            <span>{tkt.date}</span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <span>{tkt.time}</span>
                          </div>
                          <div className="flex items-center gap-1.5 col-span-2">
                            <MapPin className="w-3.5 h-3.5 text-slate-400" />
                            <span>{tkt.venue}</span>
                          </div>
                        </div>
                      </div>

                      <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200/60">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Confirmed</span>
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenTicketModal(tkt)}
                            className="px-3.5 py-2 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 cursor-pointer"
                          >
                            View Ticket
                          </button>
                          <button
                            type="button"
                            onClick={handleDownloadTicket}
                            className="px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors cursor-pointer shadow-2xs flex items-center gap-1"
                          >
                            <Download className="w-3.5 h-3.5 text-slate-500" />
                            <span>Download</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 5: EVENT UPDATES */}
          {activeTab === 'Event Updates' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#0B1230] tracking-tight">Event Updates</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Latest announcements from your registered events.
                    </p>
                  </div>

                  {unreadCount > 0 && (
                    <button
                      type="button"
                      onClick={handleMarkAllNotificationsRead}
                      className="px-3.5 py-1.5 text-xs font-semibold text-[#4F6BED] bg-indigo-50 hover:bg-indigo-100 rounded-xl border border-indigo-200 transition-all cursor-pointer self-start sm:self-auto"
                    >
                      Mark All as Read
                    </button>
                  )}
                </div>

                <div className="divide-y divide-slate-100 pt-2">
                  {notifications.map(item => (
                    <div
                      key={item.id}
                      className={`py-4 px-4 rounded-xl transition-all ${
                        !item.read ? 'bg-indigo-50/40 border border-indigo-100/60 my-1.5' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-[#4F6BED] uppercase tracking-wider">
                              {item.event}
                            </span>
                            {!item.read && (
                              <span className="px-2 py-0.2 rounded-full bg-amber-100 text-amber-800 text-[9px] font-semibold">
                                New
                              </span>
                            )}
                          </div>
                          <h4 className="text-sm font-semibold text-slate-800">{item.title}</h4>
                          <p className="text-xs text-slate-600 leading-relaxed">{item.message}</p>
                        </div>

                        <span className="text-[11px] font-mono text-slate-400 shrink-0">
                          {item.time}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: REGISTRATION HISTORY */}
          {activeTab === 'Registration History' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div>
                    <h3 className="text-base font-bold text-[#0B1230] tracking-tight">Registration History</h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Review all past bookings, invoices, and ticket statuses.
                    </p>
                  </div>

                  <span className="text-xs text-slate-400 font-mono">
                    Total: {historyList.length} records
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-slate-100 text-slate-400 font-medium">
                        <th className="py-3 px-3">Event</th>
                        <th className="py-3 px-3">Date</th>
                        <th className="py-3 px-3">Ticket</th>
                        <th className="py-3 px-3">Amount</th>
                        <th className="py-3 px-3">Status</th>
                        <th className="py-3 px-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50">
                      {displayedHistory.map(row => {
                        const getStatusBadge = (status: RegistrationHistoryRecord['status']) => {
                          switch (status) {
                            case 'Confirmed':
                              return 'bg-emerald-50 text-emerald-700 border-emerald-200/60';
                            case 'Completed':
                              return 'bg-blue-50 text-blue-700 border-blue-200/60';
                            case 'Cancelled':
                              return 'bg-rose-50 text-rose-700 border-rose-200/60';
                            case 'Payment Failed':
                              return 'bg-amber-50 text-amber-700 border-amber-200/60';
                          }
                        };

                        return (
                          <tr key={row.id} className="hover:bg-slate-50/60 transition-colors">
                            <td className="py-3 px-3 font-semibold text-slate-800">
                              {row.event}
                            </td>
                            <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">
                              {row.date}
                            </td>
                            <td className="py-3 px-3">
                              <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium text-[10px]">
                                {row.ticketTier}
                              </span>
                            </td>
                            <td className="py-3 px-3 font-mono font-bold text-slate-900">
                              {row.amount}
                            </td>
                            <td className="py-3 px-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-semibold border ${getStatusBadge(
                                  row.status
                                )}`}
                              >
                                {row.status}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-right">
                              <button
                                type="button"
                                onClick={() => {
                                  const target = ticketsList.find(t => t.eventName === row.event) || {
                                    id: row.id,
                                    ticketId: row.ticketId,
                                    eventName: row.event,
                                    ticketTier: row.ticketTier,
                                    date: row.date,
                                    time: row.time,
                                    venue: row.venue,
                                    status: 'Confirmed' as const,
                                    price: row.amount,
                                  };
                                  handleOpenTicketModal(target);
                                }}
                                className="px-3 py-1 bg-slate-50 hover:bg-indigo-50 text-slate-700 hover:text-[#4F6BED] rounded-lg border border-slate-200 hover:border-indigo-100 transition-colors cursor-pointer text-xs font-semibold"
                              >
                                View
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                  <span>
                    Showing {historyList.length === 0 ? 0 : (historyPage - 1) * itemsPerPage + 1} to{' '}
                    {Math.min(historyPage * itemsPerPage, historyList.length)} of {historyList.length}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setHistoryPage(Math.max(1, historyPage - 1))}
                      disabled={historyPage === 1}
                      className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <span className="font-mono px-2">
                      Page {historyPage} of {totalHistoryPages}
                    </span>
                    <button
                      type="button"
                      onClick={() => setHistoryPage(Math.min(totalHistoryPages, historyPage + 1))}
                      disabled={historyPage === totalHistoryPages}
                      className="p-1.5 rounded-lg border border-slate-200 disabled:opacity-40 hover:bg-slate-50 cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 7: PROFILE & NOTIFICATION PREFERENCES */}
          {activeTab === 'Profile' && (
            <div className="max-w-4xl space-y-6">
              {/* Profile Management Section */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-6">
                <div>
                  <h3 className="text-base font-bold text-[#0B1230] tracking-tight">My Profile</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Manage your personal information and preferences.
                  </p>
                </div>

                <form onSubmit={handleSaveProfile} className="space-y-6 pt-2">
                  {/* Photo Section */}
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-full bg-indigo-50 border-2 border-indigo-100 text-[#4F6BED] font-bold text-xl flex items-center justify-center shrink-0 shadow-xs">
                      {profileData.name
                        .split(' ')
                        .map(n => n[0])
                        .join('')
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                    <div className="space-y-1">
                      <div className="text-xs font-semibold text-slate-800">Profile Photo</div>
                      <button
                        type="button"
                        onClick={() => addToast('info', 'Photo Upload', 'Photo picker opened.')}
                        className="px-3.5 py-1.5 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors cursor-pointer flex items-center gap-1.5"
                      >
                        <Camera className="w-3.5 h-3.5 text-slate-500" />
                        <span>Upload Photo</span>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-600">Full Name</label>
                      <input
                        type="text"
                        value={profileData.name}
                        onChange={e => setProfileData({ ...profileData, name: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED] focus:ring-2 focus:ring-[#4F6BED]/20"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-600">Email Address</label>
                      <input
                        type="email"
                        value={profileData.email}
                        onChange={e => setProfileData({ ...profileData, email: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED] focus:ring-2 focus:ring-[#4F6BED]/20"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-600">Phone Number</label>
                      <input
                        type="tel"
                        value={profileData.phone}
                        onChange={e => setProfileData({ ...profileData, phone: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED] focus:ring-2 focus:ring-[#4F6BED]/20"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs font-medium text-slate-600">City</label>
                      <input
                        type="text"
                        value={profileData.city}
                        onChange={e => setProfileData({ ...profileData, city: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED] focus:ring-2 focus:ring-[#4F6BED]/20"
                      />
                    </div>

                    <div className="space-y-1 sm:col-span-2">
                      <label className="text-xs font-medium text-slate-600">Country</label>
                      <input
                        type="text"
                        value={profileData.country}
                        onChange={e => setProfileData({ ...profileData, country: e.target.value })}
                        className="w-full text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:border-[#4F6BED] focus:ring-2 focus:ring-[#4F6BED]/20"
                      />
                    </div>
                  </div>

                  <div className="pt-2 flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-gradient-to-r from-[#4F6BED] to-[#A855F7] hover:opacity-95 text-white text-xs font-semibold rounded-xl transition-all shadow-md shadow-[#4F6BED]/20 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Changes</span>
                    </button>
                  </div>
                </form>
              </div>

              {/* 12. Notification Preferences Section */}
              <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-[0_2px_12px_rgba(0,0,0,0.03)] space-y-5">
                <div>
                  <h3 className="text-base font-bold text-[#0B1230] tracking-tight">Notification Preferences</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Choose what updates and communications you receive from EventHub.
                  </p>
                </div>

                <form onSubmit={handleSavePreferences} className="space-y-4 pt-1">
                  <div className="space-y-3">
                    <label className="flex items-center gap-3 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifPrefs.eventUpdates}
                        onChange={e =>
                          setNotifPrefs({ ...notifPrefs, eventUpdates: e.target.checked })
                        }
                        className="rounded border-slate-300 text-[#4F6BED] focus:ring-[#4F6BED]"
                      />
                      <span>Event updates & schedule announcements</span>
                    </label>

                    <label className="flex items-center gap-3 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifPrefs.regConfirmations}
                        onChange={e =>
                          setNotifPrefs({ ...notifPrefs, regConfirmations: e.target.checked })
                        }
                        className="rounded border-slate-300 text-[#4F6BED] focus:ring-[#4F6BED]"
                      />
                      <span>Registration confirmations & ticket receipts</span>
                    </label>

                    <label className="flex items-center gap-3 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifPrefs.ticketAlerts}
                        onChange={e =>
                          setNotifPrefs({ ...notifPrefs, ticketAlerts: e.target.checked })
                        }
                        className="rounded border-slate-300 text-[#4F6BED] focus:ring-[#4F6BED]"
                      />
                      <span>Ticket notifications & entry barcode passes</span>
                    </label>

                    <label className="flex items-center gap-3 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifPrefs.eventReminders}
                        onChange={e =>
                          setNotifPrefs({ ...notifPrefs, eventReminders: e.target.checked })
                        }
                        className="rounded border-slate-300 text-[#4F6BED] focus:ring-[#4F6BED]"
                      />
                      <span>Event reminders 24 hours prior to starting time</span>
                    </label>

                    <label className="flex items-center gap-3 text-xs text-slate-700 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={notifPrefs.promotions}
                        onChange={e =>
                          setNotifPrefs({ ...notifPrefs, promotions: e.target.checked })
                        }
                        className="rounded border-slate-300 text-[#4F6BED] focus:ring-[#4F6BED]"
                      />
                      <span>Promotional announcements & early bird discount drops</span>
                    </label>
                  </div>

                  <div className="pt-3 flex justify-end">
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-indigo-50 hover:bg-indigo-100 text-[#4F6BED] border border-indigo-200 text-xs font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>Save Preferences</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* MODALS */}
      {/* 1. Ticket Details Modal */}
      <AttendeeTicketModal
        ticket={ticketModalItem}
        onClose={() => setTicketModalItem(null)}
        onDownload={handleDownloadTicket}
        onViewEvent={() => {
          const found = catalogEvents.find(e => e.name === ticketModalItem?.eventName);
          setTicketModalItem(null);
          if (found) setEventDetailsModalItem(found);
        }}
        attendeeName={profileData.name}
      />

      {/* 2. Event Details Modal */}
      <AttendeeEventDetailsModal
        event={eventDetailsModalItem}
        onClose={() => setEventDetailsModalItem(null)}
        onProceedToCheckout={handleStartCheckout}
      />

      {/* 3. Checkout Modal */}
      <AttendeeCheckoutModal
        isOpen={checkoutModalOpen}
        event={checkoutEvent}
        tierId={checkoutTierId}
        quantity={checkoutQuantity}
        onClose={() => {
          setCheckoutModalOpen(false);
          setCheckoutEvent(null);
        }}
        onPaymentSuccess={handlePaymentSuccess}
        attendeeName={profileData.name}
        attendeeEmail={profileData.email}
      />
    </div>
  );
};
