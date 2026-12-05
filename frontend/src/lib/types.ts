export type UserRole = "ATTENDEE" | "ORGANIZER" | "ADMIN";
export type UserStatus = "ACTIVE" | "SUSPENDED";
export type EventCategory = "CONFERENCE" | "WORKSHOP" | "CONCERT" | "HACKATHON";
export type EventStatus = "DRAFT" | "PUBLISHED" | "CANCELLED" | "COMPLETED";
export type BookingStatus = "CONFIRMED" | "CANCELLED" | "CHECKED_IN";
export type PaymentChannel = "UPI" | "CARD" | "NETBANKING" | "WALLET";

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
