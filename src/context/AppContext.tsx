import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import {
  User,
  EventItem,
  Order,
  MessageUpdate,
  SystemSettings,
  ActivityLog,
  ToastMessage,
  Role,
  TicketTier,
  AppNotification
} from '../types';
import {
  initialUsers,
  initialEvents,
  initialOrders,
  initialMessages,
  initialSettings,
  initialActivityLogs,
  initialNotifications
} from '../data/seedData';
import {
  API_BASE,
  BackendConnectionStatus,
  loginWithJavaBackend,
  registerWithJavaBackend,
  logoutJavaBackend,
  fetchEventsFromJava,
  createEventInJava,
  approveOrRejectEventInJava,
  bookTicketsInJava,
  fetchNotificationsFromJava,
} from '../services/javaApi';

interface AuthActionResult {
  success: boolean;
  role?: Role;
  error?: string;
}

interface AppContextType {
  currentUser: User;
  users: User[];
  events: EventItem[];
  orders: Order[];
  messages: MessageUpdate[];
  settings: SystemSettings;
  activityLogs: ActivityLog[];
  toasts: ToastMessage[];
  activeTab: string;
  setActiveTab: (tab: string) => void;
  backendStatus: BackendConnectionStatus;
  apiBaseUrl: string;
  
  // Auth & Roles
  switchUserRole: (role: Role) => void;
  loginUser: (email: string, password: string) => Promise<AuthActionResult>;
  logoutUser: () => void;
  registerUser: (name: string, email: string, role: Role, password: string) => Promise<AuthActionResult>;
  
  // User Management (Admin)
  createUser: (userData: Omit<User, 'id' | 'createdAt'>) => { success: boolean; error?: string };
  updateUser: (id: string, userData: Partial<User>) => void;
  deleteUser: (id: string) => void;
  toggleUserStatus: (id: string) => void;
  
  // Event Management (Organizer & Admin)
  createEvent: (
    eventData: Omit<
      EventItem,
      'id' | 'createdAt' | 'organizerId' | 'organizerName' | 'organizerEmail' | 'status'
    > & { organizerName?: string; organizerEmail?: string }
  ) => { success: boolean; error?: string; eventId?: string };
  updateEvent: (id: string, eventData: Partial<EventItem>) => void;
  deleteEvent: (id: string) => void;
  approveEvent: (id: string) => void;
  rejectEvent: (id: string, reason?: string) => void;
  resubmitEvent: (id: string) => void;
  
  // Ticket Management
  addTicketTier: (eventId: string, tier: Omit<TicketTier, 'id' | 'eventId' | 'sold'>) => void;
  updateTicketTier: (eventId: string, tierId: string, updates: Partial<TicketTier>) => void;
  deleteTicketTier: (eventId: string, tierId: string) => void;
  
  // Orders & Ticketing (Attendee & Organizer)
  purchaseTickets: (params: {
    eventId: string;
    ticketTierId: string;
    quantity: number;
    promoCode?: string;
    simulateFail?: boolean;
    paymentCardLast4?: string;
  }) => { success: boolean; error?: string; order?: Order };
  refundOrder: (orderId: string) => void;
  checkInTicket: (ticketCode: string) => { success: boolean; message: string; order?: Order };
  
  // Attendee Communication (Organizer & Attendee)
  sendMessageToAttendees: (eventId: string, subject: string, content: string, urgency: 'normal' | 'urgent') => { success: boolean; recipientsCount: number };
  markMessageRead: (messageId: string) => void;
  
  // System Settings (Admin)
  updateSettings: (newSettings: Partial<SystemSettings>) => void;
  
  // Toast notifications
  addToast: (type: 'success' | 'error' | 'info', title: string, message?: string) => void;
  removeToast: (id: string) => void;

  // Notifications
  notifications: AppNotification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Ensure seed data is refreshed for the 25-club Galgotias University catalog
  const isV5Clubs = typeof window !== 'undefined' && localStorage.getItem('ep_v5_clubs_init') === 'v5_clubs_true';
  if (!isV5Clubs && typeof window !== 'undefined') {
    localStorage.removeItem('ep_users');
    localStorage.removeItem('ep_events');
    localStorage.removeItem('ep_orders');
    localStorage.removeItem('ep_messages');
    localStorage.removeItem('ep_settings');
    localStorage.removeItem('ep_logs');
    localStorage.removeItem('ep_notifications');
    localStorage.setItem('ep_v5_clubs_init', 'v5_clubs_true');
  }

  // Load state or use seed data
  const [users, setUsers] = useState<User[]>(() => {
    const saved = localStorage.getItem('ep_users');
    return saved ? JSON.parse(saved) : initialUsers;
  });

  const [currentUser, setCurrentUser] = useState<User>(() => {
    const savedRole = localStorage.getItem('ep_active_role');
    const matched = users.find(u => u.role === savedRole) || users[0];
    return matched;
  });

  const [events, setEvents] = useState<EventItem[]>(() => {
    const saved = localStorage.getItem('ep_events');
    return saved ? JSON.parse(saved) : initialEvents;
  });

  const [orders, setOrders] = useState<Order[]>(() => {
    const saved = localStorage.getItem('ep_orders');
    return saved ? JSON.parse(saved) : initialOrders;
  });

  const [messages, setMessages] = useState<MessageUpdate[]>(() => {
    const saved = localStorage.getItem('ep_messages');
    return saved ? JSON.parse(saved) : initialMessages;
  });

  const [notifications, setNotifications] = useState<AppNotification[]>(() => {
    const saved = localStorage.getItem('ep_notifications');
    return saved ? JSON.parse(saved) : initialNotifications;
  });

  const [settings, setSettings] = useState<SystemSettings>(() => {
    const saved = localStorage.getItem('ep_settings');
    return saved ? JSON.parse(saved) : initialSettings;
  });

  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>(() => {
    const saved = localStorage.getItem('ep_logs');
    return saved ? JSON.parse(saved) : initialActivityLogs;
  });

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [activeTab, setActiveTab] = useState<string>('overview');
  const [backendStatus, setBackendStatus] = useState<BackendConnectionStatus>('checking');

  // In-memory session credential store for offline preview registrations (never saved to localStorage)
  const sessionCredentialsRef = useRef<Record<string, string>>({
    'admin@eventpulse.io': 'adminpass',
    'david@metroevents.com': 'orgpass',
    'elena.rostova@techmail.com': 'attendeepass',
  });

  // Initial sync with Java Servlet + JDBC + MySQL backend (gracefully falls back to local seed data if offline)
  useEffect(() => {
    let active = true;

    const syncFromJavaBackend = async () => {
      const [eventsRes, notifRes] = await Promise.all([
        fetchEventsFromJava(),
        fetchNotificationsFromJava(),
      ]);

      if (!active) return;

      if (eventsRes.ok) {
        setBackendStatus('connected');
        if (eventsRes.data && eventsRes.data.length > 0) {
          setEvents(eventsRes.data);
        }
        if (notifRes.ok && notifRes.data && notifRes.data.length > 0) {
          setNotifications(notifRes.data);
        }
      } else if (eventsRes.isOffline) {
        setBackendStatus('offline');
      } else {
        // Server responded (e.g., 401 before login) — Tomcat backend is reachable
        setBackendStatus('connected');
      }
    };

    void syncFromJavaBackend();

    return () => {
      active = false;
    };
  }, []);

  // Sync to localStorage
  useEffect(() => {
    localStorage.setItem('ep_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('ep_events', JSON.stringify(events));
  }, [events]);

  useEffect(() => {
    localStorage.setItem('ep_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('ep_messages', JSON.stringify(messages));
  }, [messages]);

  useEffect(() => {
    localStorage.setItem('ep_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('ep_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('ep_logs', JSON.stringify(activityLogs));
  }, [activityLogs]);

  const addToast = (type: 'success' | 'error' | 'info', title: string, message?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    setToasts(prev => [...prev, { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  };

  const removeToast = (id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  const logActivity = (
    action: string,
    entity: 'User' | 'Event' | 'Ticket' | 'Order' | 'Message' | 'Setting',
    entityTitle: string,
    details: string
  ) => {
    const newLog: ActivityLog = {
      id: `act-${Date.now()}`,
      actorId: currentUser.id,
      actorName: currentUser.name,
      actorRole: currentUser.role,
      action,
      entity,
      entityTitle,
      details,
      timestamp: new Date().toISOString(),
    };
    setActivityLogs(prev => [newLog, ...prev]);
  };

  // Switch role quickly
  const switchUserRole = (role: Role) => {
    const targetUser = users.find(u => u.role === role && u.status === 'active') || users.find(u => u.role === role);
    if (targetUser) {
      setCurrentUser(targetUser);
      localStorage.setItem('ep_active_role', role);
      setActiveTab('overview');
      addToast('info', `Switched role to ${role.charAt(0).toUpperCase() + role.slice(1)}`, `Now operating as ${targetUser.name}`);
    }
  };

  const loginUser = async (email: string, password: string): Promise<AuthActionResult> => {
    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      const msg = 'Please enter a valid email address.';
      addToast('error', 'Validation Error', msg);
      return { success: false, error: msg };
    }
    if (!password || password.length < 6) {
      const msg = 'Password is required and must be at least 6 characters.';
      addToast('error', 'Password Required', msg);
      return { success: false, error: msg };
    }

    // 1. Attempt authentication against Java Servlet + MySQL backend (HttpSession cookie)
    const javaRes = await loginWithJavaBackend(cleanEmail, password);
    if (javaRes.ok && javaRes.data) {
      const serverUser = javaRes.data;
      setBackendStatus('connected');
      setUsers(prev => {
        const exists = prev.some(
          u => u.id === serverUser.id || u.email.toLowerCase() === serverUser.email.toLowerCase()
        );
        return exists
          ? prev.map(u =>
              u.email.toLowerCase() === serverUser.email.toLowerCase() ? { ...u, ...serverUser } : u
            )
          : [serverUser, ...prev];
      });
      setCurrentUser(serverUser);
      localStorage.setItem('ep_active_role', serverUser.role);
      setActiveTab('overview');
      addToast('success', 'Authenticated via Java Backend', `Welcome back, ${serverUser.name}!`);

      // Refresh live events & notifications under the newly established HttpSession
      void Promise.all([fetchEventsFromJava(), fetchNotificationsFromJava()]).then(
        ([evRes, nRes]) => {
          if (evRes.ok && evRes.data && evRes.data.length > 0) setEvents(evRes.data);
          if (nRes.ok && nRes.data && nRes.data.length > 0) setNotifications(nRes.data);
        }
      );

      return { success: true, role: serverUser.role };
    }

    // If Tomcat responded with an explicit auth rejection (401/403/400), do NOT bypass locally
    if (!javaRes.isOffline) {
      setBackendStatus('connected');
      const errMsg = javaRes.error || 'Invalid email or password.';
      addToast('error', 'Authentication Failed', errMsg);
      return { success: false, error: errMsg };
    }

    // 2. Java server offline: fall back to local Galgotias University seed data with password check
    setBackendStatus('offline');
    const target = users.find(u => u.email.toLowerCase() === cleanEmail.toLowerCase());
    if (!target) {
      const msg = 'No account found with this email address.';
      addToast('error', 'Authentication Failed', msg);
      return { success: false, error: msg };
    }
    if (target.status === 'deactivated') {
      const msg = 'This account has been deactivated by an administrator.';
      addToast('error', 'Account Deactivated', msg);
      return { success: false, error: msg };
    }

    const expectedPassword = sessionCredentialsRef.current[target.email.toLowerCase()];
    if (expectedPassword && password !== expectedPassword) {
      const msg = 'Incorrect password. Please verify your credentials and try again.';
      addToast('error', 'Invalid Password', msg);
      return { success: false, error: msg };
    }

    setCurrentUser(target);
    localStorage.setItem('ep_active_role', target.role);
    setActiveTab('overview');
    addToast('success', 'Logged in (Local Preview)', `Welcome back, ${target.name}!`);
    return { success: true, role: target.role };
  };

  const logoutUser = () => {
    void logoutJavaBackend();
    const attendee = users.find(u => u.role === 'attendee') || users[0];
    setCurrentUser(attendee);
    localStorage.setItem('ep_active_role', 'attendee');
    setActiveTab('explore');
    addToast('info', 'Logged out', 'Your session has been ended.');
  };

  const registerUser = async (
    name: string,
    email: string,
    role: Role,
    password: string
  ): Promise<AuthActionResult> => {
    const cleanName = name.trim();
    const cleanEmail = email.trim();

    if (!cleanName || cleanName.length < 2) {
      const msg = 'Full name must be at least 2 characters.';
      addToast('error', 'Validation Error', msg);
      return { success: false, error: msg };
    }
    if (!cleanEmail || !cleanEmail.includes('@') || !cleanEmail.includes('.')) {
      const msg = 'Please enter a valid email address.';
      addToast('error', 'Validation Error', msg);
      return { success: false, error: msg };
    }
    if (!password || password.length < 6) {
      const msg = 'Password must be at least 6 characters long.';
      addToast('error', 'Weak Password', msg);
      return { success: false, error: msg };
    }

    // 1. Attempt registration against Java Servlet + MySQL backend
    const javaRes = await registerWithJavaBackend({
      name: cleanName,
      email: cleanEmail,
      password,
      role,
    });

    if (javaRes.ok && javaRes.data) {
      const createdUser = javaRes.data;
      setBackendStatus('connected');
      setUsers(prev => [createdUser, ...prev.filter(u => u.email.toLowerCase() !== cleanEmail.toLowerCase())]);
      setCurrentUser(createdUser);
      localStorage.setItem('ep_active_role', createdUser.role);
      setActiveTab('overview');
      logActivity('User Registered', 'User', createdUser.name, `Registered via Java Servlet API as ${createdUser.role} (${createdUser.email})`);
      addToast('success', 'Account Created (Java Backend)', `Welcome to EventHub, ${createdUser.name}!`);
      return { success: true, role: createdUser.role };
    }

    if (!javaRes.isOffline) {
      setBackendStatus('connected');
      const errMsg = javaRes.error || 'Unable to register account with the server.';
      addToast('error', 'Registration Failed', errMsg);
      return { success: false, error: errMsg };
    }

    // 2. Java server offline: register in local preview state
    setBackendStatus('offline');
    if (users.some(u => u.email.toLowerCase() === cleanEmail.toLowerCase())) {
      const msg = 'A user with this email address already exists.';
      addToast('error', 'Registration Failed', msg);
      return { success: false, error: msg };
    }
    const newUser: User = {
      id: `user-${Date.now()}`,
      name: cleanName,
      email: cleanEmail,
      role,
      status: 'active',
      createdAt: new Date().toISOString(),
      avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
    };
    sessionCredentialsRef.current[cleanEmail.toLowerCase()] = password;
    setUsers(prev => [newUser, ...prev]);
    setCurrentUser(newUser);
    localStorage.setItem('ep_active_role', role);
    setActiveTab('overview');
    logActivity('User Registered', 'User', cleanName, `Self-registered as ${role} (${cleanEmail})`);
    addToast('success', 'Account Created', `Welcome to EventHub, ${cleanName}!`);
    return { success: true, role };
  };

  // User Management
  const createUser = (userData: Omit<User, 'id' | 'createdAt'>) => {
    if (users.some(u => u.email.toLowerCase() === userData.email.toLowerCase())) {
      return { success: false, error: 'A user with this email address already exists.' };
    }
    const newUser: User = {
      ...userData,
      id: `user-${Date.now()}`,
      createdAt: new Date().toISOString(),
      avatar: userData.avatar || `https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=160&q=80`,
    };
    setUsers(prev => [newUser, ...prev]);
    logActivity('Created User', 'User', userData.name, `Added ${userData.role} account (${userData.email})`);
    addToast('success', 'User created', `Added ${userData.name} (${userData.role}).`);
    return { success: true };
  };

  const updateUser = (id: string, userData: Partial<User>) => {
    setUsers(prev => prev.map(u => u.id === id ? { ...u, ...userData } : u));
    if (currentUser.id === id) {
      setCurrentUser(prev => ({ ...prev, ...userData }));
    }
    logActivity('Updated User', 'User', userData.name || id, `Profile information updated.`);
    addToast('success', 'User updated', 'User details have been saved.');
  };

  const deleteUser = (id: string) => {
    const target = users.find(u => u.id === id);
    if (!target) return;
    if (target.id === currentUser.id) {
      addToast('error', 'Operation blocked', 'You cannot delete your own active administrator account.');
      return;
    }
    setUsers(prev => prev.filter(u => u.id !== id));
    logActivity('Deleted User', 'User', target.name, `Account ${target.email} was removed by admin.`);
    addToast('success', 'User deleted', `Account for ${target.name} has been deleted.`);
  };

  const toggleUserStatus = (id: string) => {
    const target = users.find(u => u.id === id);
    if (!target) return;
    const newStatus = target.status === 'active' ? 'deactivated' : 'active';
    setUsers(prev => prev.map(u => u.id === id ? { ...u, status: newStatus } : u));
    logActivity('Status Changed', 'User', target.name, `Status set to ${newStatus}`);
    addToast('info', 'Status updated', `${target.name} is now ${newStatus}.`);
  };

  // Event Management
  const createEvent = (
    eventData: Omit<
      EventItem,
      'id' | 'createdAt' | 'organizerId' | 'organizerName' | 'organizerEmail' | 'status'
    > & { organizerName?: string; organizerEmail?: string }
  ) => {
    // Date validation
    const eventDate = new Date(`${eventData.date}T${eventData.time || '10:00'}`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (eventDate < today) {
      return { success: false, error: 'Event date cannot be in the past.' };
    }

    const eventId = `evt-gu-${Date.now()}`;
    const initialStatus = 'Pending' as const;

    const resolvedOrgName = eventData.organizerName
      ? eventData.organizerName
      : eventData.verification
      ? `${eventData.verification.clubDepartment} (${eventData.verification.organizerFullName})`
      : currentUser.name;

    const resolvedOrgEmail =
      eventData.organizerEmail ||
      eventData.verification?.officialEmail ||
      currentUser.email;

    const newEvent: EventItem = {
      ...eventData,
      id: eventId,
      organizerId: currentUser.id,
      organizerName: resolvedOrgName,
      organizerEmail: resolvedOrgEmail,
      status: initialStatus,
      createdAt: new Date().toISOString(),
      ticketTiers: eventData.ticketTiers.map((t, idx) => ({
        ...t,
        id: `tkt-${eventId}-${idx + 1}`,
        eventId,
        sold: 0,
      })),
    };

    setEvents(prev => [newEvent, ...prev]);
    logActivity(
      'Submitted Event for Approval',
      'Event',
      newEvent.title,
      `Submitted for ${newEvent.date} at ${newEvent.venue}${
        newEvent.verification?.nocReferenceId
          ? ` (NOC: ${newEvent.verification.nocReferenceId})`
          : ''
      }. Status: Pending Approval`
    );

    addToast(
      'success',
      'Submitted for Admin Approval',
      `"${newEvent.title}" is now in the Admin Pending Approvals queue.`
    );

    // Sync event submission to Java Servlet + MySQL backend when Tomcat is running
    void createEventInJava({
      title: newEvent.title,
      description: newEvent.description,
      category: newEvent.category,
      date: newEvent.date,
      time: newEvent.time,
      venue: newEvent.venue,
      address: newEvent.address,
      bannerUrl: newEvent.bannerUrl,
      capacity: newEvent.capacity,
      clubId: newEvent.clubId,
      clubName: newEvent.clubName,
      collaboratingClubs: newEvent.collaboratingClubs,
      isInterClub: newEvent.isInterClub,
      ticketTiers: newEvent.ticketTiers.map(t => ({
        name: t.name,
        price: t.price,
        quantity: t.quantity,
        description: t.description,
      })),
      verification: newEvent.verification,
    }).then(res => {
      if (res.ok) {
        setBackendStatus('connected');
        if (res.data?.id && res.data.id !== eventId) {
          setEvents(prev =>
            prev.map(evt => (evt.id === eventId ? { ...evt, ...res.data } : evt))
          );
        }
      } else if (res.isOffline) {
        setBackendStatus('offline');
      }
    });

    return { success: true, eventId };
  };

  const updateEvent = (id: string, eventData: Partial<EventItem>) => {
    setEvents(prev => prev.map(evt => evt.id === id ? { ...evt, ...eventData } : evt));
    logActivity('Updated Event', 'Event', eventData.title || id, 'Event details updated by organizer.');
    addToast('success', 'Event updated', 'Changes have been saved successfully.');
  };

  const deleteEvent = (id: string) => {
    const target = events.find(e => e.id === id);
    if (!target) return;
    setEvents(prev => prev.filter(e => e.id !== id));
    logActivity('Deleted Event', 'Event', target.title, `Event deleted by organizer/admin.`);
    addToast('success', 'Event deleted', `"${target.title}" was removed.`);
  };

  const approveEvent = (id: string) => {
    const target = events.find(e => e.id === id);
    if (!target) return;
    setEvents(prev => prev.map(e => e.id === id ? { ...e, status: 'Approved', rejectionReason: undefined } : e));
    logActivity('Approved Event', 'Event', target.title, `Approved by platform administrator.`);
    addToast('success', 'Event approved', `"${target.title}" is now publicly visible.`);

    void approveOrRejectEventInJava(id, 'Approved').then(res => {
      if (res.ok) setBackendStatus('connected');
      else if (res.isOffline) setBackendStatus('offline');
    });
  };

  const rejectEvent = (id: string, reason?: string) => {
    const target = events.find(e => e.id === id);
    if (!target) return;
    const resolvedReason = reason || 'Does not meet current platform event guidelines.';
    setEvents(prev => prev.map(e => e.id === id ? { ...e, status: 'Rejected', rejectionReason: resolvedReason } : e));
    logActivity('Rejected Event', 'Event', target.title, `Rejected. Note: ${reason || 'Guidelines compliance'}`);
    addToast('info', 'Event rejected', `"${target.title}" has been rejected. Organizer informed.`);

    void approveOrRejectEventInJava(id, 'Rejected', resolvedReason).then(res => {
      if (res.ok) setBackendStatus('connected');
      else if (res.isOffline) setBackendStatus('offline');
    });
  };

  const resubmitEvent = (id: string) => {
    setEvents(prev => prev.map(e => e.id === id ? { ...e, status: 'Pending', rejectionReason: undefined } : e));
    addToast('success', 'Event resubmitted', 'Event sent to Admin queue for re-evaluation.');
  };

  // Ticket Tiers
  const addTicketTier = (eventId: string, tier: Omit<TicketTier, 'id' | 'eventId' | 'sold'>) => {
    setEvents(prev => prev.map(evt => {
      if (evt.id !== eventId) return evt;
      const newTier: TicketTier = {
        ...tier,
        id: `tkt-${eventId}-${Date.now().toString().slice(-4)}`,
        eventId,
        sold: 0,
      };
      return { ...evt, ticketTiers: [...evt.ticketTiers, newTier] };
    }));
    addToast('success', 'Ticket Tier Added', `Created ${tier.name} ($${tier.price}).`);
  };

  const updateTicketTier = (eventId: string, tierId: string, updates: Partial<TicketTier>) => {
    setEvents(prev => prev.map(evt => {
      if (evt.id !== eventId) return evt;
      return {
        ...evt,
        ticketTiers: evt.ticketTiers.map(t => t.id === tierId ? { ...t, ...updates } : t),
      };
    }));
    addToast('success', 'Ticket Tier Updated', 'Pricing & allocation updated.');
  };

  const deleteTicketTier = (eventId: string, tierId: string) => {
    setEvents(prev => prev.map(evt => {
      if (evt.id !== eventId) return evt;
      return {
        ...evt,
        ticketTiers: evt.ticketTiers.filter(t => t.id !== tierId),
      };
    }));
    addToast('info', 'Ticket Tier Removed', 'Tier deleted from event.');
  };

  // Orders / Purchase
  const purchaseTickets = ({
    eventId,
    ticketTierId,
    quantity,
    promoCode,
    simulateFail = false,
    paymentCardLast4 = '4242'
  }: {
    eventId: string;
    ticketTierId: string;
    quantity: number;
    promoCode?: string;
    simulateFail?: boolean;
    paymentCardLast4?: string;
  }) => {
    const targetEvent = events.find(e => e.id === eventId);
    if (!targetEvent) return { success: false, error: 'Event not found.' };

    const targetTier = targetEvent.ticketTiers.find(t => t.id === ticketTierId);
    if (!targetTier) return { success: false, error: 'Ticket tier not found.' };

    // Inventory check
    const remaining = targetTier.quantity - targetTier.sold;
    if (quantity > remaining) {
      return {
        success: false,
        error: `Only ${remaining} ticket${remaining === 1 ? '' : 's'} remaining. Cannot fulfill order.`,
      };
    }

    if (quantity > settings.maxTicketsPerOrder) {
      return {
        success: false,
        error: `Maximum allowed tickets per single order is ${settings.maxTicketsPerOrder}.`,
      };
    }

    // Duplicate check
    const existingRegistration = orders.find(
      o => o.eventId === eventId && o.attendeeId === currentUser.id && o.paymentStatus === 'paid'
    );
    // Duplicate warning: if user is already registered for this event with this tier
    if (existingRegistration && existingRegistration.ticketTierId === ticketTierId) {
      // allow add-ons but note it
    }

    // Payment failure simulation (Requirement ATT-7: Handle failed payments with a clear error and retry)
    if (simulateFail) {
      const failedOrder: Order = {
        id: `ord-fail-${Date.now()}`,
        eventId: targetEvent.id,
        eventTitle: targetEvent.title,
        eventDate: targetEvent.date,
        eventVenue: targetEvent.venue,
        attendeeId: currentUser.id,
        attendeeName: currentUser.name,
        attendeeEmail: currentUser.email,
        ticketTierId: targetTier.id,
        ticketTierName: targetTier.name,
        quantity,
        unitPrice: targetTier.price,
        discount: 0,
        totalAmount: targetTier.price * quantity,
        paymentStatus: 'failed',
        paymentMethod: `Card ···· ${paymentCardLast4}`,
        promoCode,
        createdAt: new Date().toISOString(),
        ticketCode: '',
        checkedIn: false,
      };
      setOrders(prev => [failedOrder, ...prev]);
      logActivity(
        'Payment Failed',
        'Order',
        targetEvent.title,
        `Declined card ···· ${paymentCardLast4} for amount ₹${failedOrder.totalAmount}`
      );
      return {
        success: false,
        error: 'Your card was declined by the issuer (simulated gateway test). Please check your card details and retry.',
      };
    }

    // Promo calculation
    let discount = 0;
    if (promoCode) {
      const code = promoCode.trim().toUpperCase();
      if (code === 'EARLYBIRD10') {
        discount = (targetTier.price * quantity) * 0.10;
      } else if (code === 'COMMUNITY') {
        discount = Math.min(targetTier.price * quantity, 15);
      } else if (code === 'VIP50') {
        discount = (targetTier.price * quantity) * 0.50;
      }
    }

    const subtotal = targetTier.price * quantity;
    const finalAmount = Math.max(0, subtotal - discount);

    const ticketHash = `${targetEvent.title.substring(0, 3).toUpperCase()}-${Date.now().toString().slice(-4)}-${currentUser.name.substring(0, 3).toUpperCase()}`;

    const newOrder: Order = {
      id: `ord-${Date.now().toString().slice(-5)}`,
      eventId: targetEvent.id,
      eventTitle: targetEvent.title,
      eventDate: targetEvent.date,
      eventVenue: targetEvent.venue,
      attendeeId: currentUser.id,
      attendeeName: currentUser.name,
      attendeeEmail: currentUser.email,
      ticketTierId: targetTier.id,
      ticketTierName: targetTier.name,
      quantity,
      unitPrice: targetTier.price,
      discount,
      promoCode,
      totalAmount: finalAmount,
      paymentStatus: 'paid',
      paymentMethod: targetTier.price === 0 ? 'Complimentary' : `Card ···· ${paymentCardLast4}`,
      createdAt: new Date().toISOString(),
      ticketCode: ticketHash,
      checkedIn: false,
    };

    // Update inventory
    setEvents(prev => prev.map(e => {
      if (e.id !== eventId) return e;
      return {
        ...e,
        ticketTiers: e.ticketTiers.map(t => {
          if (t.id !== ticketTierId) return t;
          return { ...t, sold: t.sold + quantity };
        }),
      };
    }));

    setOrders(prev => [newOrder, ...prev]);

    logActivity(
      'Purchased Ticket',
      'Order',
      targetEvent.title,
      `Order #${newOrder.id} for ${quantity}x ${targetTier.name} (₹${finalAmount.toFixed(2)})`
    );

    addToast(
      'success',
      'Order Confirmed!',
      `You secured ${quantity} ticket${quantity > 1 ? 's' : ''} for ${targetEvent.title}. Pass is in your dashboard.`
    );

    // Sync ticket booking to Java Servlet + MySQL backend when Tomcat is running
    void bookTicketsInJava(targetEvent.id, targetTier.name, quantity).then(res => {
      if (res.ok) {
        setBackendStatus('connected');
        if (res.data?.ticketCode) {
          setOrders(prev =>
            prev.map(o =>
              o.id === newOrder.id
                ? { ...o, ticketCode: res.data?.ticketCode || o.ticketCode }
                : o
            )
          );
        }
      } else if (res.isOffline) {
        setBackendStatus('offline');
      }
    });

    return { success: true, order: newOrder };
  };

  const refundOrder = (orderId: string) => {
    const order = orders.find(o => o.id === orderId);
    if (!order || order.paymentStatus === 'refunded') return;

    // Restore inventory
    setEvents(prev => prev.map(e => {
      if (e.id !== order.eventId) return e;
      return {
        ...e,
        ticketTiers: e.ticketTiers.map(t => {
          if (t.id !== order.ticketTierId) return t;
          return { ...t, sold: Math.max(0, t.sold - order.quantity) };
        }),
      };
    }));

    setOrders(prev => prev.map(o => o.id === orderId ? { ...o, paymentStatus: 'refunded' } : o));
    logActivity('Refunded Order', 'Order', order.eventTitle, `Order #${order.id} refunded (₹${order.totalAmount.toFixed(2)})`);
    addToast('info', 'Order Refunded', `Order #${order.id} has been refunded and ticket voided.`);
  };

  // QR Code Check-in (Phase 3 feature in PRD)
  const checkInTicket = (ticketCode: string) => {
    const order = orders.find(o => o.ticketCode === ticketCode && o.paymentStatus === 'paid');
    if (!order) {
      return { success: false, message: 'Invalid or unpaid ticket code.' };
    }
    if (order.checkedIn) {
      return {
        success: false,
        message: `Ticket already checked in at ${new Date(order.checkedInAt || '').toLocaleTimeString()}. Duplicate entry prohibited.`,
        order,
      };
    }

    const updatedOrder: Order = {
      ...order,
      checkedIn: true,
      checkedInAt: new Date().toISOString(),
    };

    setOrders(prev => prev.map(o => o.id === order.id ? updatedOrder : o));
    logActivity('Ticket Checked In', 'Order', order.eventTitle, `Attendee ${order.attendeeName} checked in with code ${ticketCode}`);
    addToast('success', 'Ticket Verified', `Checked in: ${order.attendeeName} (${order.ticketTierName})`);
    return { success: true, message: `Check-in approved for ${order.attendeeName}.`, order: updatedOrder };
  };

  // Attendee Communication
  const sendMessageToAttendees = (
    eventId: string,
    subject: string,
    content: string,
    urgency: 'normal' | 'urgent'
  ) => {
    const event = events.find(e => e.id === eventId);
    if (!event) return { success: false, recipientsCount: 0 };

    // Get unique attendee count
    const registeredAttendeeIds = Array.from(
      new Set(orders.filter(o => o.eventId === eventId && o.paymentStatus === 'paid').map(o => o.attendeeId))
    );

    const newMessage: MessageUpdate = {
      id: `msg-${Date.now()}`,
      eventId,
      eventTitle: event.title,
      senderId: currentUser.id,
      senderName: currentUser.name,
      subject,
      content,
      urgency,
      recipientsCount: registeredAttendeeIds.length,
      readBy: [],
      createdAt: new Date().toISOString(),
    };

    setMessages(prev => [newMessage, ...prev]);
    logActivity(
      'Sent Announcement',
      'Message',
      event.title,
      `Broadcast "${subject}" sent to ${registeredAttendeeIds.length} registered attendees.`
    );

    addToast(
      'success',
      'Message Dispatched',
      `Sent to ${registeredAttendeeIds.length} registered attendee${registeredAttendeeIds.length === 1 ? '' : 's'} via in-app & email.`
    );

    return { success: true, recipientsCount: registeredAttendeeIds.length };
  };

  const markMessageRead = (messageId: string) => {
    setMessages(prev => prev.map(m => {
      if (m.id !== messageId) return m;
      if (m.readBy.includes(currentUser.id)) return m;
      return { ...m, readBy: [...m.readBy, currentUser.id] };
    }));
  };

  const markNotificationRead = (notificationId: string) => {
    setNotifications(prev => prev.map(n => n.id === notificationId ? { ...n, read: true } : n));
  };

  const markAllNotificationsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    addToast('info', 'Notifications Cleared', 'All notifications marked as read.');
  };

  // Settings
  const updateSettings = (newSettings: Partial<SystemSettings>) => {
    setSettings(prev => ({
      ...prev,
      ...newSettings,
      updatedBy: currentUser.name,
      updatedAt: new Date().toISOString(),
    }));
    logActivity('Updated Settings', 'Setting', 'Platform Config', 'System settings updated by admin.');
    addToast('success', 'Settings Saved', 'System configuration changes applied.');
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        users,
        events,
        orders,
        messages,
        notifications,
        settings,
        activityLogs,
        toasts,
        activeTab,
        setActiveTab,
        backendStatus,
        apiBaseUrl: API_BASE,
        switchUserRole,
        loginUser,
        logoutUser,
        registerUser,
        createUser,
        updateUser,
        deleteUser,
        toggleUserStatus,
        createEvent,
        updateEvent,
        deleteEvent,
        approveEvent,
        rejectEvent,
        resubmitEvent,
        addTicketTier,
        updateTicketTier,
        deleteTicketTier,
        purchaseTickets,
        refundOrder,
        checkInTicket,
        sendMessageToAttendees,
        markMessageRead,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
