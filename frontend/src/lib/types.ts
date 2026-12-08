export type UserRole = "ATTENDEE" | "ORGANIZER" | "ADMIN";
export type UserStatus = "ACTIVE" | "SUSPENDED";
export type EventCategory = "CONFERENCE" | "WORKSHOP" | "CONCERT" | "HACKATHON";
export type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";
export type BookingStatus = "CONFIRMED" | "CANCELLED" | "CHECKED_IN";
export type PaymentChannel = "UPI" | "CARD" | "NETBANKING" | "WALLET";
export type TicketStatus = "VALID" | "USED" | "CANCELLED";
export type PaymentStatus = "PENDING" | "SUCCESS" | "FAILED" | "REFUNDED";

export interface User {
    id: number;
    fullName: string;
    email: string;
    phone: string;
    role: UserRole;
    status: UserStatus;
    organization: string;
    createdAt: string;
}

export interface AuthResponse {
    token: string;
    user: User;
    userId?: number;
    authorities?: string[];
}

export interface Venue {
    id: number;
    name: string;
    city: string;
    address: string;
    maxCapacity: number;
    indoor: boolean;
    amenities: string;
}

export interface CategoryItem {
    id: number;
    code: string;
    name: string;
    description: string;
    pricingNote: string;
    active: boolean;
}

export interface EventItem {
    id: number;
    eventCode: string;
    title: string;
    description: string;
    category: EventCategory;
    formatName: string;
    highlights: string;
    organizerName: string;
    venue: Venue;
    startTime: string;
    endTime: string;
    totalSeats: number;
    availableSeats: number;
    ticketPrice: number;
    status: EventStatus;
    featured: boolean;
}

export interface BookingItem {
    id: number;
    bookingReference: string;
    eventId: number;
    eventCode: string;
    eventTitle: string;
    category: EventCategory;
    venueName: string;
    venueCity: string;
    eventStartTime: string;
    attendeeName: string;
    attendeeEmail: string;
    seatCount: number;
    unitPrice: number;
    discountAmount: number;
    totalAmount: number;
    status: BookingStatus;
    paymentChannel: PaymentChannel;
    attendeeNotes?: string;
    createdAt: string;
}

export interface TicketItem {
    id: number;
    ticketCode: string;
    qrPayload: string;
    bookingId: number;
    bookingReference: string;
    eventId: number;
    eventCode: string;
    eventTitle: string;
    venueName: string;
    venueCity: string;
    eventStartTime: string;
    holderName: string;
    seatNumber: string;
    status: TicketStatus;
    issuedAt: string;
    checkedInAt?: string;
}

export interface PaymentItem {
    id: number;
    transactionRef: string;
    bookingId: number;
    bookingReference: string;
    eventTitle: string;
    attendeeName: string;
    amount: number;
    currency: string;
    channel: PaymentChannel;
    gatewayMode: string;
    maskedAccount: string;
    status: PaymentStatus;
    paidAt: string;
}

export interface ReviewItem {
    id: number;
    eventId: number;
    eventTitle: string;
    userName: string;
    rating: number;
    comment: string;
    createdAt: string;
}

export interface ContactItem {
    id: number;
    fullName: string;
    email: string;
    subject: string;
    message: string;
    status: string;
    createdAt: string;
}

export interface ScanTicketResponse {
    accessGranted: boolean;
    status: string;
    message: string;
    ticketCode: string;
    eventName: string;
    attendeeName: string;
    ticketType: string;
    availability: boolean;
    checkedInAt?: string;
}

export interface NotificationItem {
    id: number;
    title: string;
    message: string;
    readFlag: boolean;
    createdAt: string;
}

export interface DashboardData {
    upcomingEventsCount: number;
    myActiveBookingsCount: number;
    totalTicketsBooked: number;
    totalSpent: number;
    unreadNotifications: number;
    featuredEvents: EventItem[];
    recentBookings: BookingItem[];
    spendByCategory: Record<string, number>;
}

export interface AdminOverview {
    totalUsers: number;
    totalEvents: number;
    publishedEvents: number;
    totalBookings: number;
    confirmedSeats: number;
    totalRevenue: number;
    bookingsByCategory: Record<string, number>;
    revenueByChannel: Record<string, number>;
    topEvents: EventItem[];
}

export interface ApiErrorBody {
    status: number;
    message: string;
    errors?: Record<string, string>;
}
