import type {
    AdminOverview,
    ApiErrorBody,
    AuthResponse,
    BookingItem,
    DashboardData,
    EventCategory,
    EventItem,
    EventStatus,
    NotificationItem,
    PaymentChannel,
    User,
    UserStatus,
    Venue,
} from "@/lib/types";

const BASE_URL = import.meta.env.VITE_API_URL ?? "/api";
const TOKEN_KEY = "eventxpress.token";

export const tokenStore = {
    get: () => {
        try {
            return localStorage.getItem(TOKEN_KEY);
        } catch {
            return null;
        }
    },
    set: (token: string) => {
        try {
            localStorage.setItem(TOKEN_KEY, token);
        } catch {
            /* ignore */
        }
    },
    clear: () => {
        try {
            localStorage.removeItem(TOKEN_KEY);
        } catch {
            /* ignore */
        }
    },
};

export class ApiError extends Error {
    status: number;
    fieldErrors?: Record<string, string>;

    constructor(body: ApiErrorBody) {
        super(body.message);
        this.status = body.status;
        this.fieldErrors = body.errors;
    }
}

let onUnauthorized: () => void = () => {};
export const setUnauthorizedHandler = (handler: () => void) => {
    onUnauthorized = handler;
};

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
    const headers: Record<string, string> = { Accept: "application/json" };
    const token = tokenStore.get();
    if (token) headers.Authorization = `Bearer ${token}`;
    if (body !== undefined) headers["Content-Type"] = "application/json";

    let res: Response;
    try {
        res = await fetch(BASE_URL + path, {
            method,
            headers,
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
    } catch {
        throw new ApiError({ status: 0, message: "Cannot reach EventXpress backend on port 8080." });
    }

    if (res.status === 401 && path !== "/auth/login") {
        onUnauthorized();
    }

    if (res.status === 204) return undefined as T;
    const text = await res.text();
    const data = text ? JSON.parse(text) : undefined;
    if (!res.ok) {
        throw new ApiError(data ?? { status: res.status, message: res.statusText });
    }
    return data as T;
}

export const api = {
    login: (email: string, password: string) =>
        request<AuthResponse>("POST", "/auth/login", { email, password }),

    register: (payload: { fullName: string; email: string; phone: string; password: string; organization?: string }) =>
        request<AuthResponse>("POST", "/auth/register", payload),

    getProfile: () => request<User>("GET", "/profile"),
    updateProfile: (payload: { fullName: string; phone: string; organization?: string }) =>
        request<User>("PATCH", "/profile", payload),
    changePassword: (currentPassword: string, newPassword: string) =>
        request<void>("POST", "/profile/password", { currentPassword, newPassword }),

    getDashboard: () => request<DashboardData>("GET", "/dashboard"),

    listEvents: (category?: EventCategory | "", q?: string) => {
        const params = new URLSearchParams();
        if (category) params.set("category", category);
        if (q) params.set("q", q);
        const qs = params.toString();
        return request<EventItem[]>("GET", `/events${qs ? `?${qs}` : ""}`);
    },
    getEvent: (id: number) => request<EventItem>("GET", `/events/${id}`),
    listVenues: () => request<Venue[]>("GET", "/venues"),

    listBookings: () => request<BookingItem[]>("GET", "/bookings"),
    createBooking: (payload: { eventId: number; seatCount: number; paymentChannel: PaymentChannel; attendeeNotes?: string }) =>
        request<BookingItem>("POST", "/bookings", payload),
    cancelBooking: (id: number) => request<BookingItem>("POST", `/bookings/${id}/cancel`),

    listNotifications: () => request<NotificationItem[]>("GET", "/notifications"),
    markNotificationRead: (id: number) => request<void>("POST", `/notifications/${id}/read`),
    markAllNotificationsRead: () => request<void>("POST", "/notifications/read-all"),

    admin: {
        overview: () => request<AdminOverview>("GET", "/admin/overview"),
        listEvents: () => request<EventItem[]>("GET", "/admin/events"),
        createEvent: (payload: {
            title: string;
            description: string;
            category: EventCategory;
            venueId: number;
            startTime: string;
            endTime: string;
            totalSeats: number;
            ticketPrice: number;
            featured: boolean;
        }) => request<EventItem>("POST", "/admin/events", payload),
        updateEventStatus: (id: number, status: EventStatus) =>
            request<EventItem>("PATCH", `/admin/events/${id}/status`, { status }),
        listBookings: () => request<BookingItem[]>("GET", "/admin/bookings"),
        checkInBooking: (id: number) => request<BookingItem>("POST", `/admin/bookings/${id}/checkin`),
        listUsers: () => request<User[]>("GET", "/admin/users"),
        updateUserStatus: (id: number, status: UserStatus) =>
            request<User>("PATCH", `/admin/users/${id}/status`, { status }),
    },
};
