import {
    ArrowUpRight,
    Calendar as CalendarIcon,
    ChevronLeft,
    ChevronRight,
    Compass,
    CreditCard,
    Layers,
    MapPin,
    Palette,
    QrCode,
    Sparkles,
    Ticket,
    TrendingUp,
    Users,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    Area,
    AreaChart,
    CartesianGrid,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { AnimatedNumber } from "@/components/animated-number";
import { EventCard } from "@/components/event-card";
import { api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { AdminOverview, BookingItem, DashboardData, EventItem } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";

type ChartTab = "CAPACITY" | "REVENUE";
type ColorAccent = "RAINBOW" | "OCEAN" | "SUNSET" | "EMERALD";

const THEME_OPTIONS: Record<
    ColorAccent,
    { label: string; waveStart: string; waveEnd: string; stroke: string; cta: string; dot: string }
> = {
    RAINBOW: {
        label: "Multi-Color",
        waveStart: "#EC4899",
        waveEnd: "#06B6D4",
        stroke: "#8B5CF6",
        cta: "from-pink-500 via-purple-500 to-indigo-500",
        dot: "bg-gradient-to-r from-pink-500 via-amber-400 to-cyan-500",
    },
    OCEAN: {
        label: "Ocean Blue",
        waveStart: "#0EA5E9",
        waveEnd: "#6366F1",
        stroke: "#0284C7",
        cta: "from-sky-500 to-indigo-600",
        dot: "bg-sky-500",
    },
    SUNSET: {
        label: "Sunset Coral",
        waveStart: "#F97316",
        waveEnd: "#EC4899",
        stroke: "#EA580C",
        cta: "from-orange-500 to-rose-500",
        dot: "bg-orange-500",
    },
    EMERALD: {
        label: "Emerald Mint",
        waveStart: "#10B981",
        waveEnd: "#06B6D4",
        stroke: "#059669",
        cta: "from-emerald-500 to-teal-500",
        dot: "bg-emerald-500",
    },
};

const BAR_GRADIENTS = [
    "from-sky-500 to-indigo-500",
    "from-emerald-500 to-teal-400",
    "from-rose-500 to-pink-500",
    "from-amber-500 to-orange-500",
];

const BAR_TEXT_COLORS = ["text-sky-600", "text-emerald-600", "text-rose-600", "text-amber-600"];

export function DashboardPage() {
    const { user } = useAuth();
    const isStaff = user?.role === "ADMIN" || user?.role === "ORGANIZER";

    const [dash, setDash] = useState<DashboardData | null>(null);
    const [overview, setOverview] = useState<AdminOverview | null>(null);
    const [events, setEvents] = useState<EventItem[]>([]);
    const [bookings, setBookings] = useState<BookingItem[]>([]);
    const [loading, setLoading] = useState(true);

    const [chartTab, setChartTab] = useState<ChartTab>("CAPACITY");
    const [accent, setAccent] = useState<ColorAccent>("RAINBOW");
    const [calMonth, setCalMonth] = useState(() => {
        const d = new Date();
        return new Date(d.getFullYear(), d.getMonth(), 1);
    });
    const [selectedDay, setSelectedDay] = useState<number | null>(null);

    useEffect(() => {
        const tasks: Promise<unknown>[] = [
            api.getDashboard().then(setDash),
            api.listEvents().then(setEvents),
            (isStaff ? api.admin.listBookings() : api.listBookings()).then(setBookings).catch(() => {}),
        ];
        if (isStaff) {
            tasks.push(api.admin.overview().then(setOverview).catch(() => {}));
        }
        Promise.all(tasks).finally(() => setLoading(false));
    }, [isStaff]);

    useEffect(() => {
        if (events.length > 0) {
            const firstDate = new Date(events[0].startTime);
            setCalMonth(new Date(firstDate.getFullYear(), firstDate.getMonth(), 1));
        }
    }, [events]);

    const firstName = useMemo(() => (user?.fullName ? user.fullName.split(" ")[0] : "there"), [user?.fullName]);
    const theme = THEME_OPTIONS[accent];

    const calendarCells = useMemo(() => {
        const year = calMonth.getFullYear();
        const month = calMonth.getMonth();
        const firstWeekday = new Date(year, month, 1).getDay();
        const daysInMonth = new Date(year, month + 1, 0).getDate();

        const eventDayMap = new Map<number, EventItem[]>();
        for (const ev of events) {
            const dt = new Date(ev.startTime);
            if (dt.getFullYear() === year && dt.getMonth() === month) {
                const day = dt.getDate();
                const list = eventDayMap.get(day) ?? [];
                list.push(ev);
                eventDayMap.set(day, list);
            }
        }

        const cells: Array<{ day: number | null; events: EventItem[] }> = [];
        for (let i = 0; i < firstWeekday; i++) cells.push({ day: null, events: [] });
        for (let d = 1; d <= daysInMonth; d++) {
            cells.push({ day: d, events: eventDayMap.get(d) ?? [] });
        }
        return { cells, eventDayMap };
    }, [calMonth, events]);

    const selectedDayEvents = useMemo(() => {
        if (selectedDay !== null) {
            return calendarCells.eventDayMap.get(selectedDay) ?? [];
        }
        return events.slice(0, 2);
    }, [selectedDay, calendarCells.eventDayMap, events]);

    if (loading) {
        return (
            <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-32 animate-pulse rounded-2xl bg-white" />
                    ))}
                </div>
                <div className="grid gap-5 lg:grid-cols-12">
                    <div className="h-80 animate-pulse rounded-2xl bg-white lg:col-span-8" />
                    <div className="h-80 animate-pulse rounded-2xl bg-white lg:col-span-4" />
                </div>
            </div>
        );
    }

    if (!dash) {
        return (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-semibold text-rose-700">
                Failed to load dashboard.
            </div>
        );
    }

    const waveData =
        chartTab === "CAPACITY"
            ? events.map((ev) => ({
                  label: ev.eventCode.replace("EXP-2026-", "#"),
                  value: Math.max(0, ev.totalSeats - ev.availableSeats),
              }))
            : overview
              ? Object.entries(overview.revenueByChannel).map(([channel, rev]) => ({
                    label: channel,
                    value: Number(rev),
                }))
              : Object.entries(dash.spendByCategory).map(([cat, amt]) => ({
                    label: cat,
                    value: Number(amt),
                }));

    const monthTitle = calMonth.toLocaleDateString("en-US", { month: "long", year: "numeric" });

    return (
        <div className="space-y-6">
            {/* Greeting + Live Multi-Color Theme Switcher Bar */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#ECEAF6] bg-white px-5 py-4 shadow-[0_4px_18px_rgba(38,43,92,0.04)]">
                <div className="flex items-center gap-3.5">
                    <div className={`vx-float flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${theme.cta} text-white shadow-md`}>
                        <Sparkles className="h-5 w-5" />
                    </div>
                    <div>
                        <h2 className="text-lg font-extrabold text-[#1B1B3A]">
                            Good {new Date().getHours() < 12 ? "morning" : new Date().getHours() < 17 ? "afternoon" : "evening"}, {firstName}
                        </h2>
                        <p className="text-xs text-[#8A8FA8]">
                            {isStaff
                                ? "Multi-color live pulse across events, channels, and bookings."
                                : "Vibrant overview of events, calendar dates, and digital QR passes."}
                        </p>
                    </div>
                </div>

                {/* Color Palette Picker + Actions */}
                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="flex items-center gap-1.5 rounded-full border border-[#ECEAF6] bg-[#F8F7FC] px-2.5 py-1">
                        <Palette className="h-3.5 w-3.5 text-[#8A8FA8]" />
                        {(Object.keys(THEME_OPTIONS) as ColorAccent[]).map((key) => (
                            <button
                                key={key}
                                type="button"
                                title={THEME_OPTIONS[key].label}
                                onClick={() => setAccent(key)}
                                className={`h-4 w-4 rounded-full transition ${THEME_OPTIONS[key].dot} ${
                                    accent === key ? "scale-125 ring-2 ring-[#1B1B3A] ring-offset-1" : "opacity-65 hover:opacity-100"
                                }`}
                            />
                        ))}
                    </div>

                    <Link
                        to="/events"
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F2FA] px-4 py-2 text-xs font-bold text-[#262B5C] transition hover:bg-[#E7E5F4]"
                    >
                        <Compass className="h-3.5 w-3.5" />
                        Events
                    </Link>

                    <Link
                        to={isStaff ? "/admin/events" : "/tickets"}
                        className={`inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r ${theme.cta} px-4 py-2 text-xs font-bold text-white shadow-md transition hover:-translate-y-0.5`}
                    >
                        {isStaff ? <Layers className="h-3.5 w-3.5" /> : <QrCode className="h-3.5 w-3.5" />}
                        <span>{isStaff ? "Manage Events" : "My QR Passes"}</span>
                        <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                </div>
            </div>

            {/* ROW 1: 4 Distinct Color-Coded Sparkline KPI Cards */}
            <div className="vx-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <SparkKpiCard
                    label={isStaff ? "Platform Revenue" : "Total Spent"}
                    value={
                        <AnimatedNumber
                            value={isStaff && overview ? overview.totalRevenue : dash.totalSpent}
                            formatter={(n) => formatMoney(Math.round(n))}
                        />
                    }
                    badge={isStaff ? "Confirmed Sales" : "All Channels"}
                    strokeColor="#EC4899"
                    cardBg="from-pink-50/90 via-white to-rose-50/60 border-pink-100"
                    iconBg="bg-pink-500 text-white shadow-pink-500/25"
                    path="M2,26 C18,22 28,8 46,16 C64,24 76,6 98,4"
                    icon={<CreditCard className="h-4 w-4" />}
                />
                <SparkKpiCard
                    label={isStaff ? "Confirmed Seats" : "Active Passes"}
                    value={
                        <AnimatedNumber
                            value={isStaff && overview ? overview.confirmedSeats : dash.myActiveBookingsCount}
                        />
                    }
                    badge={isStaff ? "Across All Events" : `${dash.totalTicketsBooked} total seats`}
                    strokeColor="#2563EB"
                    cardBg="from-sky-50/90 via-white to-indigo-50/60 border-sky-100"
                    iconBg="bg-sky-600 text-white shadow-sky-500/25"
                    path="M2,24 C20,18 32,26 52,12 C70,2 84,14 98,6"
                    icon={<Ticket className="h-4 w-4" />}
                />
                <SparkKpiCard
                    label="Published Events"
                    value={
                        <AnimatedNumber
                            value={isStaff && overview ? overview.publishedEvents : dash.upcomingEventsCount}
                        />
                    }
                    badge="Open Now"
                    strokeColor="#059669"
                    cardBg="from-emerald-50/90 via-white to-teal-50/60 border-emerald-100"
                    iconBg="bg-emerald-600 text-white shadow-emerald-500/25"
                    path="M2,20 C22,26 36,10 56,14 C76,18 86,8 98,10"
                    icon={<TrendingUp className="h-4 w-4" />}
                />
                <SparkKpiCard
                    label={isStaff ? "Registered Users" : "Unread Alerts"}
                    value={
                        <AnimatedNumber
                            value={isStaff && overview ? overview.totalUsers : dash.unreadNotifications}
                        />
                    }
                    badge={isStaff ? "Active Accounts" : "Inbox Ready"}
                    strokeColor="#D97706"
                    cardBg="from-amber-50/90 via-white to-orange-50/60 border-amber-100"
                    iconBg="bg-amber-500 text-white shadow-amber-500/25"
                    path="M2,25 C18,14 34,20 52,15 C72,10 82,4 98,7"
                    icon={<Users className="h-4 w-4" />}
                />
            </div>

            {/* ROW 2: Multi-Color Area Wave Chart + Interactive Calendar */}
            <div className="grid gap-5 lg:grid-cols-12">
                <div className="flex flex-col justify-between rounded-2xl border border-[#ECEAF6] bg-white p-5 shadow-[0_6px_22px_rgba(38,43,92,0.04)] lg:col-span-8">
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h3 className="text-base font-extrabold text-[#1B1B3A]">
                                {chartTab === "CAPACITY" ? "Seat Booking Velocity" : isStaff ? "Revenue by Channel" : "Category Spend Curve"}
                            </h3>
                            <p className="text-xs text-[#8A8FA8]">
                                {chartTab === "CAPACITY"
                                    ? "Booked seats across published EventXpress events"
                                    : "Live transaction volume distribution"}
                            </p>
                        </div>

                        <div className="flex items-center rounded-full bg-[#F3F2FA] p-1">
                            <button
                                type="button"
                                onClick={() => setChartTab("CAPACITY")}
                                className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold transition ${
                                    chartTab === "CAPACITY" ? "bg-[#262B5C] text-white" : "text-[#4E5273]"
                                }`}
                            >
                                Seat Velocity
                            </button>
                            <button
                                type="button"
                                onClick={() => setChartTab("REVENUE")}
                                className={`rounded-full px-3.5 py-1.5 text-[11px] font-bold transition ${
                                    chartTab === "REVENUE" ? `bg-gradient-to-r ${theme.cta} text-white` : "text-[#4E5273]"
                                }`}
                            >
                                {isStaff ? "Channel Revenue" : "My Spend"}
                            </button>
                        </div>
                    </div>

                    <div className="h-56">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={waveData} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="vxMultiWave" x1="0" y1="0" x2="1" y2="1">
                                        <stop offset="5%" stopColor={theme.waveStart} stopOpacity={0.42} />
                                        <stop offset="95%" stopColor={theme.waveEnd} stopOpacity={0.04} />
                                    </linearGradient>
                                    <linearGradient id="vxStrokeGrad" x1="0" y1="0" x2="1" y2="0">
                                        <stop offset="0%" stopColor={theme.waveStart} />
                                        <stop offset="100%" stopColor={theme.waveEnd} />
                                    </linearGradient>
                                </defs>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0EFF8" />
                                <XAxis
                                    dataKey="label"
                                    tick={{ fill: "#8A8FA8", fontSize: 11, fontWeight: 600 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis tick={{ fill: "#8A8FA8", fontSize: 11 }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{
                                        borderRadius: "14px",
                                        border: "1px solid #ECEAF6",
                                        boxShadow: "0 12px 28px rgba(38,43,92,0.08)",
                                        fontSize: "12px",
                                    }}
                                    formatter={(v) =>
                                        chartTab === "CAPACITY" ? [`${v} seats`, "Booked"] : [formatMoney(Number(v)), "Amount"]
                                    }
                                />
                                <Area
                                    type="monotone"
                                    dataKey="value"
                                    stroke="url(#vxStrokeGrad)"
                                    strokeWidth={3.5}
                                    fill="url(#vxMultiWave)"
                                    animationDuration={900}
                                />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>

                    {/* Multi-Color Event Occupancy Bars */}
                    <div className="mt-4 grid gap-3 border-t border-[#F2F1FA] pt-4 sm:grid-cols-2">
                        {events.slice(0, 4).map((ev, idx) => {
                            const sold = Math.max(0, ev.totalSeats - ev.availableSeats);
                            const pct = ev.totalSeats > 0 ? Math.min(100, Math.round((sold / ev.totalSeats) * 100)) : 0;
                            const barGrad = BAR_GRADIENTS[idx % BAR_GRADIENTS.length];
                            const txtColor = BAR_TEXT_COLORS[idx % BAR_TEXT_COLORS.length];
                            return (
                                <Link
                                    key={ev.id}
                                    to={`/events/${ev.id}`}
                                    className="rounded-xl bg-[#F9F8FE] px-3.5 py-2.5 transition hover:bg-[#F3F0FC]"
                                >
                                    <div className="flex items-center justify-between gap-2 text-xs">
                                        <span className="truncate font-bold text-[#1B1B3A]">{ev.title}</span>
                                        <span className={`shrink-0 font-extrabold ${txtColor}`}>{pct}%</span>
                                    </div>
                                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-[#EAE7F6]">
                                        <div
                                            className={`vx-progress-fill h-full rounded-full bg-gradient-to-r ${barGrad}`}
                                            style={{ width: `${pct}%` }}
                                        />
                                    </div>
                                </Link>
                            );
                        })}
                    </div>
                </div>

                {/* Right 4 cols: Colorful Event Mini-Calendar */}
                <div className="flex flex-col justify-between rounded-2xl border border-[#ECEAF6] bg-white p-5 shadow-[0_6px_22px_rgba(38,43,92,0.04)] lg:col-span-4">
                    <div>
                        <div className="mb-4 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <CalendarIcon className="h-4 w-4 text-sky-600" />
                                <h3 className="text-sm font-extrabold text-[#1B1B3A]">{monthTitle}</h3>
                            </div>
                            <div className="flex items-center gap-1">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedDay(null);
                                        setCalMonth((m) => new Date(m.getFullYear(), m.getMonth() - 1, 1));
                                    }}
                                    className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F3F2FA] text-[#4E5273] hover:bg-[#EAE7F6]"
                                    aria-label="Previous month"
                                >
                                    <ChevronLeft className="h-3.5 w-3.5" />
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSelectedDay(null);
                                        setCalMonth((m) => new Date(m.getFullYear(), m.getMonth() + 1, 1));
                                    }}
                                    className="flex h-7 w-7 items-center justify-center rounded-full bg-[#F3F2FA] text-[#4E5273] hover:bg-[#EAE7F6]"
                                    aria-label="Next month"
                                >
                                    <ChevronRight className="h-3.5 w-3.5" />
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-[#8A8FA8]">
                            {["S", "M", "T", "W", "T", "F", "S"].map((w, i) => (
                                <div key={i} className="py-1">{w}</div>
                            ))}
                        </div>

                        <div className="mt-1 grid grid-cols-7 gap-1 text-center">
                            {calendarCells.cells.map((cell, idx) => {
                                if (!cell.day) return <div key={idx} />;
                                const hasEvent = cell.events.length > 0;
                                const isSelected = selectedDay === cell.day;
                                const dayTint = hasEvent
                                    ? idx % 3 === 0
                                        ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                        : idx % 2 === 0
                                          ? "bg-sky-50 text-sky-700 hover:bg-sky-100"
                                          : "bg-amber-50 text-amber-700 hover:bg-amber-100"
                                    : "text-[#4E5273] hover:bg-[#F3F2FA]";

                                return (
                                    <button
                                        key={idx}
                                        type="button"
                                        onClick={() => setSelectedDay(isSelected ? null : cell.day)}
                                        className={`relative flex h-9 flex-col items-center justify-center rounded-xl text-xs font-semibold transition ${
                                            isSelected
                                                ? `bg-gradient-to-r ${theme.cta} text-white shadow-sm`
                                                : dayTint
                                        }`}
                                    >
                                        <span>{cell.day}</span>
                                        {hasEvent && (
                                            <span
                                                className={`h-1 w-1 rounded-full ${
                                                    isSelected ? "bg-white" : "bg-current"
                                                }`}
                                            />
                                        )}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-4 space-y-2 border-t border-[#F2F1FA] pt-3">
                        <div className="text-[11px] font-bold uppercase tracking-wider text-[#8A8FA8]">
                            {selectedDay ? `Events on ${calMonth.toLocaleDateString("en-US", { month: "short" })} ${selectedDay}` : "Highlighted Events"}
                        </div>
                        {selectedDayEvents.length === 0 ? (
                            <div className="rounded-xl bg-[#F9F8FE] p-3 text-xs text-[#8A8FA8]">
                                No events scheduled on this date.
                            </div>
                        ) : (
                            selectedDayEvents.slice(0, 2).map((ev) => (
                                <Link
                                    key={ev.id}
                                    to={`/events/${ev.id}`}
                                    className="flex items-center justify-between gap-2 rounded-xl bg-sky-50/70 px-3 py-2 text-xs transition hover:bg-emerald-50"
                                >
                                    <div className="min-w-0">
                                        <div className="truncate font-bold text-[#1B1B3A]">{ev.title}</div>
                                        <div className="flex items-center gap-1 text-[10.5px] text-[#8A8FA8]">
                                            <MapPin className="h-3 w-3" />
                                            <span>{ev.venue.city}</span>
                                        </div>
                                    </div>
                                    <span className="shrink-0 font-extrabold text-emerald-600">
                                        {formatMoney(ev.ticketPrice)}
                                    </span>
                                </Link>
                            ))
                        )}
                    </div>
                </div>
            </div>

            {/* ROW 3: Live Bookings Feed + Multi-Color Featured Event Cards */}
            <div className="grid gap-5 lg:grid-cols-12">
                <div className="rounded-2xl border border-[#ECEAF6] bg-white p-5 shadow-[0_6px_22px_rgba(38,43,92,0.04)] lg:col-span-5">
                    <div className="mb-3 flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-extrabold text-[#1B1B3A]">
                                {isStaff ? "Live Platform Bookings" : "My Recent Bookings"}
                            </h3>
                            <p className="text-xs text-[#8A8FA8]">Real-time reservation feed</p>
                        </div>
                        <Link
                            to={isStaff ? "/admin/bookings" : "/bookings"}
                            className="text-xs font-bold text-sky-600 hover:underline"
                        >
                            View all
                        </Link>
                    </div>

                    {bookings.length === 0 ? (
                        <div className="rounded-xl bg-[#F9F8FE] p-6 text-center text-xs text-[#8A8FA8]">
                            No reservations yet.
                        </div>
                    ) : (
                        <div className="vx-stagger space-y-2.5">
                            {bookings.slice(0, 4).map((b) => (
                                <div
                                    key={b.id}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-[#F2F1FA] bg-[#FCFCFF] p-3 transition hover:border-sky-200"
                                >
                                    <div className="min-w-0">
                                        <div className="truncate text-xs font-bold text-[#1B1B3A]">{b.eventTitle}</div>
                                        <div className="mt-0.5 truncate text-[11px] text-[#8A8FA8]">
                                            {b.attendeeName} • {b.seatCount} seat(s) • {formatDateTime(b.createdAt)}
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <div className="text-xs font-extrabold text-[#1B1B3A]">
                                            {formatMoney(b.totalAmount)}
                                        </div>
                                        <span
                                            className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                b.status === "CANCELLED"
                                                    ? "bg-rose-50 text-rose-600"
                                                    : b.status === "CHECKED_IN"
                                                      ? "bg-emerald-50 text-emerald-700"
                                                      : "bg-sky-50 text-sky-700"
                                            }`}
                                        >
                                            {b.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="lg:col-span-7">
                    <div className="mb-3 flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-extrabold text-[#1B1B3A]">Featured Events</h3>
                            <p className="text-xs text-[#8A8FA8]">Color-coded by event category</p>
                        </div>
                        <Link
                            to="/events"
                            className="rounded-full bg-[#F3F2FA] px-4 py-1.5 text-xs font-bold text-[#262B5C] transition hover:bg-[#EAE7F6]"
                        >
                            All Events
                        </Link>
                    </div>
                    <div className="vx-stagger grid gap-4 sm:grid-cols-2">
                        {dash.featuredEvents.slice(0, 2).map((ev) => (
                            <EventCard key={ev.id} event={ev} />
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

function SparkKpiCard({
    label,
    value,
    badge,
    strokeColor,
    cardBg,
    iconBg,
    path,
    icon,
}: {
    label: string;
    value: React.ReactNode;
    badge: string;
    strokeColor: string;
    cardBg: string;
    iconBg: string;
    path: string;
    icon: React.ReactNode;
}) {
    return (
        <div
            className={`rounded-2xl border bg-gradient-to-br ${cardBg} p-4 shadow-[0_6px_22px_rgba(38,43,92,0.04)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_14px_30px_rgba(38,43,92,0.10)]`}
        >
            <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#4E5273]">{label}</span>
                <div className={`flex h-8 w-8 items-center justify-center rounded-xl shadow-md ${iconBg}`}>
                    {icon}
                </div>
            </div>

            <div className="mt-2 flex items-end justify-between gap-2">
                <div>
                    <div className="text-2xl font-extrabold tracking-tight text-[#1B1B3A]">{value}</div>
                    <div className="mt-0.5 text-[11px] font-semibold text-[#8A8FA8]">{badge}</div>
                </div>

                <svg viewBox="0 0 100 30" className="h-9 w-24 shrink-0 overflow-visible" aria-hidden="true">
                    <path
                        d={path}
                        fill="none"
                        stroke={strokeColor}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        className="vx-spark-draw"
                    />
                </svg>
            </div>
        </div>
    );
}
