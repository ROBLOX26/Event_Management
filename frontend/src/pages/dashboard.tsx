import {
    ArrowUpRight,
    Bell,
    CalendarClock,
    Compass,
    CreditCard,
    Download,
    Layers,
    MapPin,
    QrCode,
    Radio,
    Sparkles,
    Star,
    Ticket,
    Timer,
    TrendingUp,
    Users,
} from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    CartesianGrid,
    Cell,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from "recharts";
import { AnimatedNumber } from "@/components/animated-number";
import { EventCard } from "@/components/event-card";
import { api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { AdminOverview, BookingItem, DashboardData, EventItem, NotificationItem, TicketItem } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";
import { useToast } from "@/providers/toast-provider";

type ChartTab = "VELOCITY" | "REVENUE";
type RangeWindow = "7D" | "30D" | "ALL";

export function DashboardPage() {
    const { user } = useAuth();
    const { isDark, presetMeta } = useTheme();
    const { showToast } = useToast();
    const isStaff = user?.role === "ADMIN" || user?.role === "ORGANIZER";

    const [dash, setDash] = useState<DashboardData | null>(null);
    const [overview, setOverview] = useState<AdminOverview | null>(null);
    const [events, setEvents] = useState<EventItem[]>([]);
    const [bookings, setBookings] = useState<BookingItem[]>([]);
    const [tickets, setTickets] = useState<TicketItem[]>([]);
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [loading, setLoading] = useState(true);
    const [chartTab, setChartTab] = useState<ChartTab>("VELOCITY");
    const [rangeWindow, setRangeWindow] = useState<RangeWindow>("ALL");

    useEffect(() => {
        const tasks: Promise<unknown>[] = [
            api.getDashboard().then(setDash),
            api.listEvents().then(setEvents),
            (isStaff ? api.admin.listBookings() : api.listBookings()).then(setBookings).catch(() => {}),
            api.listTickets().then(setTickets).catch(() => {}),
            api.listNotifications().then(setNotifications).catch(() => {}),
        ];
        if (isStaff) {
            tasks.push(api.admin.overview().then(setOverview).catch(() => {}));
        }
        Promise.all(tasks).finally(() => setLoading(false));
    }, [isStaff]);

    const firstName = useMemo(() => (user?.fullName ? user.fullName.split(" ")[0] : "there"), [user?.fullName]);

    const primaryTicket = useMemo(() => {
        return tickets.find((t) => t.status === "VALID") ?? tickets[0] ?? null;
    }, [tickets]);

    const scopedEvents = useMemo(() => {
        if (rangeWindow === "ALL") return events;
        const nowMs = Date.now();
        const horizon = nowMs + (rangeWindow === "7D" ? 7 : 30) * 24 * 60 * 60 * 1000;
        const matched = events.filter((ev) => {
            const t = new Date(ev.startTime).getTime();
            return t >= nowMs && t <= horizon;
        });
        return matched.length > 0 ? matched : events;
    }, [events, rangeWindow]);

    const upcomingEvents = useMemo(() => {
        return [...scopedEvents]
            .sort((a, b) => new Date(a.startTime).getTime() - new Date(b.startTime).getTime())
            .slice(0, 4);
    }, [scopedEvents]);

    const nextCountdown = useMemo(() => {
        const nextEv = upcomingEvents[0];
        if (!nextEv) return null;
        const diff = new Date(nextEv.startTime).getTime() - Date.now();
        if (diff <= 0) return "Happening now";
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
        return days > 0 ? `${days}d ${hours}h until ${nextEv.eventCode}` : `${hours}h until ${nextEv.eventCode}`;
    }, [upcomingEvents]);

    const handleMarkRead = async (id: number) => {
        try {
            await api.markNotificationRead(id);
            setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, readFlag: true } : n)));
        } catch {
            /* ignore */
        }
    };

    const handleExportCsv = () => {
        const rows = [
            ["BookingRef", "Event", "Attendee", "Seats", "Amount", "Status", "CreatedAt"],
            ...bookings.map((b) => [
                b.bookingReference,
                `"${b.eventTitle.replace(/"/g, '""')}"`,
                `"${b.attendeeName.replace(/"/g, '""')}"`,
                String(b.seatCount),
                String(b.totalAmount),
                b.status,
                b.createdAt,
            ]),
        ];
        const csv = rows.map((r) => r.join(",")).join("\n");
        const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.setAttribute("download", `eventxpress-dashboard-${rangeWindow.toLowerCase()}.csv`);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        showToast("Exported bookings snapshot CSV");
    };

    if (loading) {
        return (
            <div className="grid gap-6 lg:grid-cols-12">
                <div className="space-y-5 lg:col-span-8">
                    <div className="h-24 animate-pulse rounded-2xl bg-slate-800/40" />
                    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div key={i} className="h-32 animate-pulse rounded-2xl bg-slate-800/40" />
                        ))}
                    </div>
                    <div className="h-80 animate-pulse rounded-2xl bg-slate-800/40" />
                </div>
                <div className="space-y-5 lg:col-span-4">
                    <div className="h-72 animate-pulse rounded-2xl bg-slate-800/40" />
                    <div className="h-64 animate-pulse rounded-2xl bg-slate-800/40" />
                </div>
            </div>
        );
    }

    if (!dash) {
        return (
            <div className="rounded-2xl border border-rose-500/30 bg-rose-500/10 p-6 text-sm font-semibold text-rose-400">
                Failed to load dashboard.
            </div>
        );
    }

    const barPalette = [presetMeta.accentHex, presetMeta.tertiaryHex, presetMeta.secondaryHex, "#FBBF24"];

    const waveData =
        chartTab === "VELOCITY"
            ? scopedEvents.map((ev) => ({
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

    const categoryBarData = isStaff && overview
        ? Object.entries(overview.bookingsByCategory).map(([name, val]) => ({
              name: name.slice(0, 5),
              value: Number(val),
          }))
        : scopedEvents.slice(0, 4).map((ev) => ({
              name: ev.eventCode.replace("EXP-2026-", "#"),
              value: ev.totalSeats > 0 ? Math.round(((ev.totalSeats - ev.availableSeats) / ev.totalSeats) * 100) : 0,
          }));

    const surfaceCls = isDark
        ? "ex-preserve rounded-2xl border border-slate-800/90 bg-slate-900/75 shadow-[0_14px_38px_rgba(0,0,0,0.4)] backdrop-blur-xl"
        : "ex-preserve rounded-2xl border border-slate-200/80 bg-white shadow-[0_8px_28px_rgba(15,23,42,0.05)]";

    const innerTileCls = isDark
        ? "ex-preserve rounded-xl border border-slate-800/80 bg-slate-800/45"
        : "ex-preserve rounded-xl border border-slate-200/70 bg-slate-50/80";

    const chartGridStroke = isDark ? "rgba(148,163,184,0.12)" : "#E2E8F0";
    const chartTickFill = isDark ? "#94A3B8" : "#64748B";
    const tooltipStyle = {
        borderRadius: "14px",
        border: `1px solid ${presetMeta.accentHex}44`,
        backgroundColor: isDark ? "#0F172A" : "#FFFFFF",
        color: isDark ? "#F8FAFC" : "#0F172A",
        boxShadow: isDark ? "0 14px 36px rgba(0,0,0,0.55)" : "0 10px 26px rgba(15,23,42,0.08)",
        fontSize: "12px",
    };

    return (
        <div className="grid items-start gap-6 lg:grid-cols-12">
            {/* =================================================================
                LEFT 8 COLUMNS: KPI Strip + Multi-Chart Analytics + Live Bookings
               ================================================================= */}
            <div className="space-y-6 lg:col-span-8">
                {/* Command Header Banner with Horizon Filter & CSV Export */}
                <div
                    className={`ex-preserve relative overflow-hidden rounded-2xl border p-5 ${
                        isDark
                            ? "border-slate-800 bg-gradient-to-br from-slate-900 via-[#0F172A] to-slate-900 shadow-[0_18px_45px_rgba(0,0,0,0.45)]"
                            : "border-slate-200 bg-gradient-to-br from-white via-slate-50 to-white shadow-[0_10px_30px_rgba(15,23,42,0.06)]"
                    }`}
                >
                    <div
                        className="vx-orb pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full opacity-20 blur-3xl"
                        style={{ backgroundColor: presetMeta.accentHex }}
                    />
                    <div
                        className="vx-orb pointer-events-none absolute left-1/3 -bottom-12 h-36 w-36 rounded-full opacity-15 blur-3xl"
                        style={{ backgroundColor: presetMeta.secondaryHex }}
                    />

                    <div className="relative flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${presetMeta.badgeCls}`}
                                >
                                    <Radio className="vx-dot-pulse h-3 w-3" />
                                    Live Pulse
                                </span>
                                {nextCountdown && (
                                    <span
                                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                            isDark ? "bg-slate-800 text-slate-200" : "bg-slate-100 text-slate-700"
                                        }`}
                                    >
                                        <Timer className="h-3 w-3" style={{ color: presetMeta.accentHex }} />
                                        {nextCountdown}
                                    </span>
                                )}
                            </div>

                            <h2 className={`text-xl font-extrabold tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
                                Welcome back, {firstName}
                            </h2>
                            <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                                Switch presets in Theme Studio, inspect pass telemetry, or export live bookings CSV.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            {/* Range Selector */}
                            <div className={`ex-preserve flex items-center rounded-full p-1 ${isDark ? "bg-slate-800/90" : "bg-slate-100"}`}>
                                {(["7D", "30D", "ALL"] as RangeWindow[]).map((w) => (
                                    <button
                                        key={w}
                                        type="button"
                                        onClick={() => setRangeWindow(w)}
                                        className={`ex-preserve rounded-full px-2.5 py-1 text-[11px] font-extrabold transition ${
                                            rangeWindow === w
                                                ? `bg-gradient-to-r ${presetMeta.ctaGradient} text-slate-950`
                                                : isDark
                                                  ? "text-slate-400 hover:text-white"
                                                  : "text-slate-600 hover:text-slate-900"
                                        }`}
                                    >
                                        {w}
                                    </button>
                                ))}
                            </div>

                            <button
                                type="button"
                                onClick={handleExportCsv}
                                className={`ex-preserve inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                                    isDark
                                        ? "border-slate-700 bg-slate-800/90 text-slate-200 hover:border-white/30"
                                        : "border-slate-200 bg-white text-slate-800 hover:bg-slate-50"
                                }`}
                            >
                                <Download className="h-3.5 w-3.5" style={{ color: presetMeta.accentHex }} />
                                <span>CSV</span>
                            </button>

                            <Link
                                to={isStaff ? "/admin/events" : "/tickets"}
                                className={`ex-preserve inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r ${presetMeta.ctaGradient} px-4 py-2 text-xs font-extrabold text-slate-950 shadow-lg transition hover:-translate-y-0.5`}
                            >
                                {isStaff ? <Layers className="h-3.5 w-3.5" /> : <QrCode className="h-3.5 w-3.5" />}
                                <span>{isStaff ? "Manage Events" : "QR Passes"}</span>
                                <ArrowUpRight className="h-3.5 w-3.5" />
                            </Link>
                        </div>
                    </div>

                    {/* Quick Action Shortcuts */}
                    <div className="relative mt-4 flex flex-wrap gap-2 border-t border-slate-700/20 pt-3">
                        <Link to="/events" className={`${innerTileCls} inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold transition hover:border-white/30`}>
                            <Compass className="h-3.5 w-3.5" style={{ color: presetMeta.accentHex }} />
                            <span>Browse Events</span>
                        </Link>
                        <Link to="/bookings" className={`${innerTileCls} inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold transition hover:border-white/30`}>
                            <Ticket className="h-3.5 w-3.5" style={{ color: presetMeta.tertiaryHex }} />
                            <span>Booking Ledger</span>
                        </Link>
                        <Link to="/payments" className={`${innerTileCls} inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold transition hover:border-white/30`}>
                            <CreditCard className="h-3.5 w-3.5" style={{ color: presetMeta.secondaryHex }} />
                            <span>Payment Receipts</span>
                        </Link>
                        <Link to="/reviews" className={`${innerTileCls} inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-bold transition hover:border-white/30`}>
                            <Star className="h-3.5 w-3.5 text-amber-400" />
                            <span>Reviews</span>
                        </Link>
                    </div>
                </div>

                {/* 4 Glassmorphic Neon KPI Cards */}
                <div className="vx-stagger grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <GlassKpiCard
                        isDark={isDark}
                        label={isStaff ? "Total Revenue" : "Total Spent"}
                        value={
                            <AnimatedNumber
                                value={isStaff && overview ? overview.totalRevenue : dash.totalSpent}
                                formatter={(n) => formatMoney(Math.round(n))}
                            />
                        }
                        badge={isStaff ? "Confirmed Sales" : "All Channels"}
                        accentColor={presetMeta.accentHex}
                        path="M2,26 C18,22 28,8 46,16 C64,24 76,6 98,4"
                        icon={<CreditCard className="h-4 w-4" />}
                    />
                    <GlassKpiCard
                        isDark={isDark}
                        label={isStaff ? "Confirmed Seats" : "Active Passes"}
                        value={
                            <AnimatedNumber
                                value={isStaff && overview ? overview.confirmedSeats : dash.myActiveBookingsCount}
                            />
                        }
                        badge={isStaff ? "Booked Volume" : `${dash.totalTicketsBooked} seats total`}
                        accentColor={presetMeta.tertiaryHex}
                        path="M2,24 C20,18 32,26 52,12 C70,2 84,14 98,6"
                        icon={<Ticket className="h-4 w-4" />}
                    />
                    <GlassKpiCard
                        isDark={isDark}
                        label="Live Events"
                        value={
                            <AnimatedNumber
                                value={isStaff && overview ? overview.publishedEvents : dash.upcomingEventsCount}
                            />
                        }
                        badge="Open For Booking"
                        accentColor={presetMeta.secondaryHex}
                        path="M2,20 C22,26 36,10 56,14 C76,18 86,8 98,10"
                        icon={<TrendingUp className="h-4 w-4" />}
                    />
                    <GlassKpiCard
                        isDark={isDark}
                        label={isStaff ? "Platform Users" : "Unread Alerts"}
                        value={
                            <AnimatedNumber
                                value={isStaff && overview ? overview.totalUsers : dash.unreadNotifications}
                            />
                        }
                        badge={isStaff ? "Registered Members" : "Inbox Updates"}
                        accentColor="#FBBF24"
                        path="M2,25 C18,14 34,20 52,15 C72,10 82,4 98,7"
                        icon={<Users className="h-4 w-4" />}
                    />
                </div>

                {/* Multi-Chart Analytics Workspace */}
                <div className="grid gap-5 xl:grid-cols-12">
                    <div className={`${surfaceCls} p-5 xl:col-span-7`}>
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h3 className={`text-base font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>
                                    {chartTab === "VELOCITY"
                                        ? "Seat Velocity Pulse"
                                        : isStaff
                                          ? "Revenue by Channel"
                                          : "Category Spend Curve"}
                                </h3>
                                <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                                    {chartTab === "VELOCITY"
                                        ? `Reserved seats (${rangeWindow} horizon)`
                                        : "Financial flow across payment methods"}
                                </p>
                            </div>

                            <div className={`ex-preserve flex items-center rounded-full p-1 ${isDark ? "bg-slate-800/90" : "bg-slate-100"}`}>
                                <button
                                    type="button"
                                    onClick={() => setChartTab("VELOCITY")}
                                    className={`ex-preserve rounded-full px-3 py-1 text-[11px] font-bold transition ${
                                        chartTab === "VELOCITY"
                                            ? `bg-gradient-to-r ${presetMeta.ctaGradient} text-slate-950 shadow-sm`
                                            : isDark
                                              ? "text-slate-400 hover:text-white"
                                              : "text-slate-600 hover:text-slate-900"
                                    }`}
                                >
                                    Velocity
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setChartTab("REVENUE")}
                                    className={`ex-preserve rounded-full px-3 py-1 text-[11px] font-bold transition ${
                                        chartTab === "REVENUE"
                                            ? `bg-gradient-to-r ${presetMeta.ctaGradient} text-slate-950 shadow-sm`
                                            : isDark
                                              ? "text-slate-400 hover:text-white"
                                              : "text-slate-600 hover:text-slate-900"
                                    }`}
                                >
                                    {isStaff ? "Revenue" : "Spend"}
                                </button>
                            </div>
                        </div>

                        <div className="h-56">
                            <ResponsiveContainer width="100%" height="100%">
                                <AreaChart data={waveData} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
                                    <defs>
                                        <linearGradient id="themeWaveFill" x1="0" y1="0" x2="1" y2="1">
                                            <stop offset="5%" stopColor={presetMeta.accentHex} stopOpacity={0.42} />
                                            <stop offset="55%" stopColor={presetMeta.secondaryHex} stopOpacity={0.22} />
                                            <stop offset="95%" stopColor={presetMeta.tertiaryHex} stopOpacity={0.02} />
                                        </linearGradient>
                                        <linearGradient id="themeWaveStroke" x1="0" y1="0" x2="1" y2="0">
                                            <stop offset="0%" stopColor={presetMeta.accentHex} />
                                            <stop offset="55%" stopColor={presetMeta.secondaryHex} />
                                            <stop offset="100%" stopColor={presetMeta.tertiaryHex} />
                                        </linearGradient>
                                    </defs>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridStroke} />
                                    <XAxis
                                        dataKey="label"
                                        tick={{ fill: chartTickFill, fontSize: 11, fontWeight: 600 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis tick={{ fill: chartTickFill, fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <Tooltip
                                        contentStyle={tooltipStyle}
                                        formatter={(v) =>
                                            chartTab === "VELOCITY" ? [`${v} seats`, "Booked"] : [formatMoney(Number(v)), "Amount"]
                                        }
                                    />
                                    <Area
                                        type="monotone"
                                        dataKey="value"
                                        stroke="url(#themeWaveStroke)"
                                        strokeWidth={3.2}
                                        fill="url(#themeWaveFill)"
                                        animationDuration={850}
                                    />
                                </AreaChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className={`${surfaceCls} flex flex-col justify-between p-5 xl:col-span-5`}>
                        <div className="mb-3">
                            <h3 className={`text-base font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>
                                {isStaff ? "Category Demand" : "Event Fill Rate"}
                            </h3>
                            <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                                {isStaff ? "Confirmed seats by category" : "Current seat occupancy (%)"}
                            </p>
                        </div>

                        <div className="h-44">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={categoryBarData} margin={{ top: 8, right: 6, left: -20, bottom: 0 }}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartGridStroke} />
                                    <XAxis
                                        dataKey="name"
                                        tick={{ fill: chartTickFill, fontSize: 11, fontWeight: 600 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis tick={{ fill: chartTickFill, fontSize: 11 }} axisLine={false} tickLine={false} />
                                    <Tooltip
                                        contentStyle={tooltipStyle}
                                        formatter={(v) => [isStaff ? `${v} seats` : `${v}% filled`, isStaff ? "Booked" : "Fill"]}
                                    />
                                    <Bar dataKey="value" radius={[8, 8, 4, 4]} animationDuration={850}>
                                        {categoryBarData.map((_, idx) => (
                                            <Cell key={idx} fill={barPalette[idx % barPalette.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>

                        <div className={`mt-3 flex items-center justify-between border-t pt-3 text-xs ${isDark ? "border-slate-800 text-slate-400" : "border-slate-100 text-slate-500"}`}>
                            <span>{scopedEvents.length} scoped events</span>
                            <Link to={isStaff ? "/admin" : "/events"} className="font-bold hover:underline" style={{ color: presetMeta.accentHex }}>
                                Deep Analytics →
                            </Link>
                        </div>
                    </div>
                </div>

                {/* Live Bookings Stream */}
                <div className={`${surfaceCls} p-5`}>
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h3 className={`text-base font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>
                                {isStaff ? "Recent Platform Bookings" : "My Recent Bookings"}
                            </h3>
                            <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                                Instant booking ledger synced with Spring Boot API
                            </p>
                        </div>
                        <Link
                            to={isStaff ? "/admin/bookings" : "/bookings"}
                            className="text-xs font-bold hover:underline"
                            style={{ color: presetMeta.accentHex }}
                        >
                            View all
                        </Link>
                    </div>

                    {bookings.length === 0 ? (
                        <div className={`${innerTileCls} p-6 text-center text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                            No bookings found yet. Reserve an event pass to see live entries here.
                        </div>
                    ) : (
                        <div className="vx-stagger space-y-2.5">
                            {bookings.slice(0, 4).map((b) => (
                                <div
                                    key={b.id}
                                    className={`${innerTileCls} flex flex-wrap items-center justify-between gap-3 px-4 py-3 transition hover:border-white/25`}
                                >
                                    <div className="min-w-0">
                                        <div className={`truncate text-xs font-bold ${isDark ? "text-slate-100" : "text-slate-900"}`}>
                                            {b.eventTitle}
                                        </div>
                                        <div className={`mt-0.5 truncate text-[11px] ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                                            {b.attendeeName} • {b.seatCount} seat(s) • {b.bookingReference} • {formatDateTime(b.createdAt)}
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="text-xs font-extrabold" style={{ color: presetMeta.accentHex }}>
                                            {formatMoney(b.totalAmount)}
                                        </span>
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${
                                                b.status === "CANCELLED"
                                                    ? "bg-rose-500/15 text-rose-400"
                                                    : b.status === "CHECKED_IN"
                                                      ? "bg-emerald-500/15 text-emerald-400"
                                                      : presetMeta.badgeCls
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

                {/* Featured Events Row */}
                <div>
                    <div className="mb-3 flex items-center justify-between">
                        <div>
                            <h3 className={`text-base font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>
                                Spotlight Events
                            </h3>
                            <p className={`text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                                Boarding-pass featured events across EventXpress
                            </p>
                        </div>
                        <Link
                            to="/events"
                            className={`ex-preserve rounded-full px-4 py-1.5 text-xs font-bold transition ${
                                isDark ? "bg-slate-800 text-slate-200 hover:bg-slate-700" : "bg-slate-100 text-slate-800 hover:bg-slate-200"
                            }`}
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

            {/* =================================================================
                RIGHT 4 COLUMNS (STICKY): QR Pass Preview + Schedule + Live Alerts
               ================================================================= */}
            <aside className="space-y-5 lg:sticky lg:top-6 lg:col-span-4">
                {/* 1. Live QR Pass Preview */}
                <div
                    className={`ex-preserve relative overflow-hidden rounded-2xl border p-5 ${
                        isDark
                            ? "border-slate-700/80 bg-gradient-to-br from-slate-900 via-[#0E182E] to-slate-900 shadow-[0_18px_45px_rgba(0,0,0,0.5)]"
                            : "border-slate-200 bg-gradient-to-br from-white via-slate-50 to-white shadow-[0_10px_28px_rgba(15,23,42,0.06)]"
                    }`}
                >
                    <div className="mb-3 flex items-center justify-between">
                        <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${presetMeta.badgeCls}`}>
                            <Sparkles className="h-3 w-3" />
                            {primaryTicket ? "Active QR Pass" : "QR Gate Preview"}
                        </span>
                        <span className={`font-mono text-[11px] font-bold ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                            {primaryTicket ? primaryTicket.ticketCode : "GATE-PREVIEW"}
                        </span>
                    </div>

                    <div className="flex items-center gap-4">
                        <div className="ex-preserve relative shrink-0 overflow-hidden rounded-2xl bg-white p-2.5 shadow-lg">
                            <QRCodeSVG
                                value={
                                    primaryTicket
                                        ? primaryTicket.qrPayload
                                        : `EVENTXPRESS:PREVIEW:${events[0]?.eventCode ?? "LIVE"}`
                                }
                                size={92}
                                bgColor="#FFFFFF"
                                fgColor="#0F172A"
                            />
                            <div
                                className="vx-scan-line pointer-events-none absolute inset-x-1 top-0 h-0.5 rounded-full"
                                style={{ backgroundColor: presetMeta.accentHex, boxShadow: `0 0 8px ${presetMeta.accentHex}` }}
                            />
                        </div>

                        <div className="min-w-0 flex-1">
                            <div className={`line-clamp-2 text-sm font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>
                                {primaryTicket ? primaryTicket.eventTitle : events[0]?.title ?? "Reserve an event pass"}
                            </div>
                            <div className={`mt-1 text-[11px] ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                                {primaryTicket
                                    ? `Seat ${primaryTicket.seatNumber} • ${primaryTicket.venueCity}`
                                    : events[0]
                                      ? `${events[0].venue.name}, ${events[0].venue.city}`
                                      : "Instant QR generation upon checkout"}
                            </div>
                            <Link
                                to={primaryTicket ? "/tickets" : events[0] ? `/events/${events[0].id}` : "/events"}
                                className={`ex-preserve mt-3 inline-flex items-center gap-1 rounded-full bg-gradient-to-r ${presetMeta.ctaGradient} px-3.5 py-1.5 text-[11px] font-extrabold text-slate-950 transition hover:opacity-95`}
                            >
                                <span>{primaryTicket ? "View Full Pass" : "Book Pass"}</span>
                                <ArrowUpRight className="h-3 w-3" />
                            </Link>
                        </div>
                    </div>
                </div>

                {/* 2. Upcoming Schedule Feed */}
                <div className={`${surfaceCls} p-5`}>
                    <div className="mb-3.5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <CalendarClock className="h-4 w-4" style={{ color: presetMeta.accentHex }} />
                            <h3 className={`text-sm font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>
                                Upcoming Schedule
                            </h3>
                        </div>
                        <Link to="/events" className="text-[11px] font-bold hover:underline" style={{ color: presetMeta.accentHex }}>
                            See all
                        </Link>
                    </div>

                    {upcomingEvents.length === 0 ? (
                        <div className={`${innerTileCls} p-4 text-center text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                            No upcoming events scheduled.
                        </div>
                    ) : (
                        <div className="vx-stagger space-y-2.5">
                            {upcomingEvents.map((ev) => {
                                const dt = new Date(ev.startTime);
                                const month = dt.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
                                const day = dt.getDate();
                                return (
                                    <Link
                                        key={ev.id}
                                        to={`/events/${ev.id}`}
                                        className={`${innerTileCls} flex items-center justify-between gap-3 p-3 transition hover:-translate-y-0.5 hover:border-white/25`}
                                    >
                                        <div className="flex min-w-0 items-center gap-3">
                                            <div
                                                className={`ex-preserve flex h-11 w-11 shrink-0 flex-col items-center justify-center rounded-xl text-center ${presetMeta.badgeCls}`}
                                            >
                                                <span className="text-[9px] font-extrabold leading-none">{month}</span>
                                                <span className="mt-0.5 text-sm font-extrabold leading-none">{day}</span>
                                            </div>
                                            <div className="min-w-0">
                                                <div className={`truncate text-xs font-bold ${isDark ? "text-slate-100" : "text-slate-900"}`}>
                                                    {ev.title}
                                                </div>
                                                <div className={`mt-0.5 flex items-center gap-1 text-[10.5px] ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                                                    <MapPin className="h-3 w-3 shrink-0" />
                                                    <span className="truncate">
                                                        {ev.venue.city} • {ev.availableSeats} seats left
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                        <span className="shrink-0 text-xs font-extrabold text-emerald-400">
                                            {formatMoney(ev.ticketPrice)}
                                        </span>
                                    </Link>
                                );
                            })}
                        </div>
                    )}
                </div>

                {/* 3. Live Notifications Feed */}
                <div className={`${surfaceCls} p-5`}>
                    <div className="mb-3.5 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                            <Bell className="h-4 w-4" style={{ color: presetMeta.secondaryHex }} />
                            <h3 className={`text-sm font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>
                                Live Notifications
                            </h3>
                        </div>
                        <Link to="/notifications" className="text-[11px] font-bold hover:underline" style={{ color: presetMeta.secondaryHex }}>
                            Open Inbox
                        </Link>
                    </div>

                    {notifications.length === 0 ? (
                        <div className={`${innerTileCls} p-4 text-center text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                            You're all caught up!
                        </div>
                    ) : (
                        <div className="space-y-2.5">
                            {notifications.slice(0, 4).map((n) => (
                                <div
                                    key={n.id}
                                    className={`${innerTileCls} p-3 transition`}
                                    style={!n.readFlag ? { borderLeftWidth: "3px", borderLeftColor: presetMeta.accentHex } : undefined}
                                >
                                    <div className="flex items-start justify-between gap-2">
                                        <div className={`text-xs font-bold ${isDark ? "text-slate-100" : "text-slate-900"}`}>
                                            {n.title}
                                        </div>
                                        {!n.readFlag && (
                                            <button
                                                type="button"
                                                onClick={() => handleMarkRead(n.id)}
                                                className="shrink-0 text-[10px] font-bold hover:underline"
                                                style={{ color: presetMeta.accentHex }}
                                            >
                                                Mark read
                                            </button>
                                        )}
                                    </div>
                                    <p className={`mt-1 line-clamp-2 text-[11px] leading-relaxed ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                                        {n.message}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </aside>
        </div>
    );
}

function GlassKpiCard({
    isDark,
    label,
    value,
    badge,
    accentColor,
    path,
    icon,
}: {
    isDark: boolean;
    label: string;
    value: React.ReactNode;
    badge: string;
    accentColor: string;
    path: string;
    icon: React.ReactNode;
}) {
    return (
        <div
            className={`ex-preserve rounded-2xl border p-4 transition duration-300 hover:-translate-y-1 ${
                isDark
                    ? "border-slate-800/90 bg-slate-900/75 shadow-[0_12px_30px_rgba(0,0,0,0.4)] backdrop-blur-xl hover:border-white/25"
                    : "border-slate-200/80 bg-white shadow-[0_6px_22px_rgba(15,23,42,0.05)] hover:border-slate-300"
            }`}
        >
            <div className="flex items-center justify-between">
                <span className={`text-xs font-bold ${isDark ? "text-slate-300" : "text-slate-600"}`}>{label}</span>
                <div
                    className="flex h-8 w-8 items-center justify-center rounded-xl"
                    style={{ backgroundColor: `${accentColor}20`, color: accentColor }}
                >
                    {icon}
                </div>
            </div>

            <div className="mt-2.5 flex items-end justify-between gap-2">
                <div>
                    <div className={`text-2xl font-extrabold tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
                        {value}
                    </div>
                    <div className="mt-0.5 text-[11px] font-semibold" style={{ color: accentColor }}>
                        {badge}
                    </div>
                </div>

                <svg viewBox="0 0 100 30" className="h-9 w-20 shrink-0 overflow-visible" aria-hidden="true">
                    <path
                        d={path}
                        fill="none"
                        stroke={accentColor}
                        strokeWidth="2.8"
                        strokeLinecap="round"
                        className="vx-spark-draw"
                    />
                </svg>
            </div>
        </div>
    );
}
