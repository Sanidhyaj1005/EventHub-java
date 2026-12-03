import { AppNotification, EventItem, Order, Role, User } from '../types';

export const API_BASE =
  import.meta.env.VITE_JAVA_API_URL || 'http://localhost:8080/eventhub/api';

export type BackendConnectionStatus = 'checking' | 'connected' | 'offline';

export interface JavaApiResult<T> {
  ok: boolean;
  data?: T;
  error?: string;
  status?: number;
  isOffline?: boolean;
}

export interface JavaRegisterPayload {
  name: string;
  email: string;
  password: string;
  role: Role;
  phone?: string;
  organization?: string;
}

export interface JavaCreateEventPayload {
  title: string;
  description: string;
  category: string;
  date: string;
  time: string;
  venue: string;
  address?: string;
  bannerUrl?: string;
  capacity?: number;
  clubId?: string;
  clubName?: string;
  collaboratingClubs?: string[];
  isInterClub?: boolean;
  ticketTiers: Array<{
    name: string;
    price: number;
    quantity: number;
    description: string;
  }>;
  verification?: EventItem['verification'];
}

export interface JavaBookingResponse {
  orderId?: string;
  ticketCode?: string;
  paymentStatus?: string;
  message?: string;
  order?: Partial<Order>;
}

const REQUEST_TIMEOUT_MS = 4000;

async function javaRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<JavaApiResult<T>> {
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      credentials: 'include', // Persist Java HttpSession JSESSIONID cookies across requests
      headers: {
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
        ...(options.headers || {}),
      },
      signal: controller.signal,
    });

    window.clearTimeout(timeoutId);

    const contentType = response.headers.get('content-type') || '';
    let parsed: unknown = null;

    if (contentType.includes('application/json')) {
      try {
        parsed = await response.json();
      } catch {
        parsed = null;
      }
    } else {
      const text = await response.text();
      if (text) {
        try {
          parsed = JSON.parse(text);
        } catch {
          parsed = { message: text };
        }
      }
    }

    if (!response.ok) {
      // Gateway / service unavailable errors indicate Tomcat/proxy is offline
      if (response.status === 502 || response.status === 503 || response.status === 504) {
        return {
          ok: false,
          status: response.status,
          isOffline: true,
          error: 'Java Servlet server is currently unreachable.',
        };
      }

      const payloadObj = (parsed && typeof parsed === 'object' ? parsed : {}) as Record<
        string,
        unknown
      >;
      const errorText =
        (typeof payloadObj.error === 'string' && payloadObj.error) ||
        (typeof payloadObj.message === 'string' && payloadObj.message) ||
        `Request failed with status ${response.status}`;

      return {
        ok: false,
        status: response.status,
        isOffline: false,
        error: errorText,
      };
    }

    return {
      ok: true,
      status: response.status,
      isOffline: false,
      data: parsed as T,
    };
  } catch {
    window.clearTimeout(timeoutId);
    return {
      ok: false,
      isOffline: true,
      error: 'Unable to reach Java Servlet backend. Falling back to local campus data.',
    };
  }
}

/**
 * Safely normalize a Java Servlet user DTO into our frontend User shape.
 */
function normalizeUser(raw: Record<string, unknown>): User {
  const rawRole = String(raw.role || 'attendee').toLowerCase();
  const role: Role =
    rawRole === 'admin' || rawRole === 'organizer' || rawRole === 'attendee'
      ? rawRole
      : 'attendee';

  const rawStatus = String(raw.status || 'active').toLowerCase();
  const status: 'active' | 'deactivated' =
    rawStatus === 'deactivated' || rawStatus === 'inactive' ? 'deactivated' : 'active';

  return {
    id: String(raw.id ?? raw.userId ?? `java-user-${Date.now()}`),
    name: String(raw.name ?? raw.fullName ?? 'Campus User'),
    email: String(raw.email ?? ''),
    role,
    status,
    avatar:
      typeof raw.avatar === 'string' && raw.avatar.startsWith('http')
        ? raw.avatar
        : 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=160&q=80',
    phone: typeof raw.phone === 'string' ? raw.phone : undefined,
    organization:
      typeof raw.organization === 'string'
        ? raw.organization
        : typeof raw.clubName === 'string'
        ? raw.clubName
        : undefined,
    createdAt:
      typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
  };
}

/**
 * POST /auth/login
 * Authenticates email + password against the Java Servlet and establishes an HttpSession cookie.
 */
export async function loginWithJavaBackend(
  email: string,
  password: string
): Promise<JavaApiResult<User>> {
  const res = await javaRequest<Record<string, unknown>>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email: email.trim(), password }),
  });

  if (!res.ok) {
    return { ok: false, error: res.error, status: res.status, isOffline: res.isOffline };
  }

  const rawPayload = res.data || {};
  const userObj =
    rawPayload.user && typeof rawPayload.user === 'object'
      ? (rawPayload.user as Record<string, unknown>)
      : rawPayload;

  return {
    ok: true,
    status: res.status,
    isOffline: false,
    data: normalizeUser(userObj),
  };
}

/**
 * POST /auth/register
 * Registers a new user account in MySQL via Java Servlet.
 */
export async function registerWithJavaBackend(
  userData: JavaRegisterPayload
): Promise<JavaApiResult<User>> {
  const res = await javaRequest<Record<string, unknown>>('/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: userData.name.trim(),
      email: userData.email.trim(),
      password: userData.password,
      role: userData.role,
      phone: userData.phone,
      organization: userData.organization,
    }),
  });

  if (!res.ok) {
    return { ok: false, error: res.error, status: res.status, isOffline: res.isOffline };
  }

  const rawPayload = res.data || {};
  const userObj =
    rawPayload.user && typeof rawPayload.user === 'object'
      ? (rawPayload.user as Record<string, unknown>)
      : rawPayload;

  return {
    ok: true,
    status: res.status,
    isOffline: false,
    data: normalizeUser(userObj),
  };
}

/**
 * POST /auth/logout
 * Invalidates the active Java HttpSession on Tomcat.
 */
export async function logoutJavaBackend(): Promise<JavaApiResult<{ success: boolean }>> {
  return javaRequest<{ success: boolean }>('/auth/logout', {
    method: 'POST',
    body: JSON.stringify({}),
  });
}

/**
 * GET /events
 * Fetches all campus events from the Java Servlet + MySQL database.
 */
export async function fetchEventsFromJava(): Promise<JavaApiResult<EventItem[]>> {
  const res = await javaRequest<EventItem[] | { events?: EventItem[] }>('/events', {
    method: 'GET',
  });

  if (!res.ok) {
    return { ok: false, error: res.error, status: res.status, isOffline: res.isOffline };
  }

  const list = Array.isArray(res.data)
    ? res.data
    : Array.isArray(res.data?.events)
    ? res.data.events
    : [];

  return {
    ok: true,
    status: res.status,
    isOffline: false,
    data: list,
  };
}

/**
 * POST /events
 * Submits a new event for Admin verification to the Java Servlet.
 */
export async function createEventInJava(
  eventData: JavaCreateEventPayload
): Promise<JavaApiResult<EventItem>> {
  const res = await javaRequest<EventItem | { event?: EventItem }>('/events', {
    method: 'POST',
    body: JSON.stringify(eventData),
  });

  if (!res.ok) {
    return { ok: false, error: res.error, status: res.status, isOffline: res.isOffline };
  }

  const payload = res.data as Record<string, unknown> | undefined;
  const created =
    payload && payload.event && typeof payload.event === 'object'
      ? (payload.event as EventItem)
      : (res.data as EventItem);

  return {
    ok: true,
    status: res.status,
    isOffline: false,
    data: created,
  };
}

/**
 * POST /admin/approve
 * Approves or rejects a pending event in MySQL via the Admin Servlet.
 */
export async function approveOrRejectEventInJava(
  eventId: string,
  status: 'Approved' | 'Rejected',
  rejectionReason?: string
): Promise<JavaApiResult<{ eventId: string; status: string }>> {
  return javaRequest<{ eventId: string; status: string }>('/admin/approve', {
    method: 'POST',
    body: JSON.stringify({
      eventId,
      status,
      rejectionReason: rejectionReason || '',
    }),
  });
}

/**
 * POST /tickets/book
 * Books tickets under the authenticated Java HttpSession (simulated academic payment).
 */
export async function bookTicketsInJava(
  eventId: string,
  tierName: string,
  quantity: number
): Promise<JavaApiResult<JavaBookingResponse>> {
  return javaRequest<JavaBookingResponse>('/tickets/book', {
    method: 'POST',
    body: JSON.stringify({
      eventId,
      tierName,
      quantity,
      paymentMode: 'SIMULATED_VERIFIED',
    }),
  });
}

/**
 * GET /notifications
 * Fetches notifications for the currently logged-in user session.
 */
export async function fetchNotificationsFromJava(): Promise<
  JavaApiResult<AppNotification[]>
> {
  const res = await javaRequest<
    AppNotification[] | { notifications?: AppNotification[] }
  >('/notifications', {
    method: 'GET',
  });

  if (!res.ok) {
    return { ok: false, error: res.error, status: res.status, isOffline: res.isOffline };
  }

  const list = Array.isArray(res.data)
    ? res.data
    : Array.isArray(res.data?.notifications)
    ? res.data.notifications
    : [];

  return {
    ok: true,
    status: res.status,
    isOffline: false,
    data: list,
  };
}
