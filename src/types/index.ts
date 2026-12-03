export type Role = 'admin' | 'organizer' | 'attendee';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  status: 'active' | 'deactivated';
  avatar?: string;
  phone?: string;
  organization?: string;
  createdAt: string;
}

export type EventStatus = 'Pending' | 'Approved' | 'Rejected' | 'Completed';

export interface TicketTier {
  id: string;
  eventId: string;
  name: string;
  price: number;
  quantity: number;
  sold: number;
  description: string;
}

export interface EventVerificationDetails {
  organizerFullName: string;
  clubDepartment: string;
  officialEmail: string;
  phoneNumber: string;
  departmentAddress: string;
  facultyCoordinatorName: string;
  nocReferenceId: string;
  supportingDocName: string;
  supportingDocUrl?: string;
  supportingDocType?: 'image' | 'pdf';
  legalDeclarationAccepted: boolean;
  submittedAt: string;
}

export type ClubDomain =
  | 'Management & Business'
  | 'Tech & Gaming'
  | 'Literature & Arts'
  | 'Media & Design'
  | 'Social Impact'
  | 'Fashion & Dance';

export interface CampusClub {
  id: string;
  name: string;
  fullName: string;
  domain: ClubDomain;
  tagline: string;
  accentGradient: string;
}

export interface EventItem {
  id: string;
  organizerId: string;
  organizerName: string;
  organizerEmail: string;
  clubId?: string;
  clubName?: string;
  collaboratingClubs?: string[];
  isInterClub?: boolean;
  title: string;
  description: string;
  category: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm
  venue: string;
  address: string;
  bannerUrl: string;
  fallbackGradient?: string;
  status: EventStatus;
  rejectionReason?: string;
  createdAt: string;
  ticketTiers: TicketTier[];
  featured?: boolean;
  capacity?: number;
  verification?: EventVerificationDetails;
}

export interface Order {
  id: string;
  eventId: string;
  eventTitle: string;
  eventDate: string;
  eventVenue: string;
  attendeeId: string;
  attendeeName: string;
  attendeeEmail: string;
  ticketTierId: string;
  ticketTierName: string;
  quantity: number;
  unitPrice: number;
  discount: number;
  totalAmount: number;
  paymentStatus: 'paid' | 'failed' | 'refunded';
  paymentMethod: string;
  promoCode?: string;
  createdAt: string;
  ticketCode: string; // Simulated QR / Barcode string
  checkedIn: boolean;
  checkedInAt?: string;
}

export interface MessageUpdate {
  id: string;
  eventId: string;
  eventTitle: string;
  senderId: string;
  senderName: string;
  subject: string;
  content: string;
  urgency: 'normal' | 'urgent';
  recipientsCount: number;
  readBy: string[]; // attendee IDs
  createdAt: string;
}

export interface SystemSettings {
  siteName: string;
  supportEmail: string;
  autoApproveEvents: boolean;
  allowPublicRegistration: boolean;
  maxTicketsPerOrder: number;
  platformFeePercent: number;
  testPaymentMode: boolean;
  enableEmailNotifications: boolean;
  enableInAppNotifications: boolean;
  enableSmsNotifications: boolean;
  updatedBy: string;
  updatedAt: string;
}

export interface ActivityLog {
  id: string;
  actorId: string;
  actorName: string;
  actorRole: Role;
  action: string;
  entity: 'User' | 'Event' | 'Ticket' | 'Order' | 'Message' | 'Setting';
  entityTitle: string;
  details: string;
  timestamp: string;
}

export interface ToastMessage {
  id: string;
  type: 'success' | 'error' | 'info';
  title: string;
  message?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  event: string;
  createdAt: string;
}

