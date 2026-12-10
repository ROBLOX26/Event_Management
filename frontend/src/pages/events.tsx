import {
    ArrowUpRight,
    Calendar,
    CalendarRange,
    CheckCircle2,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    Compass,
    Heart,
    LayoutGrid,
    List,
    MapPin,
    RotateCcw,
    Search,
    SlidersHorizontal,
    Sparkles,
    Ticket,
    X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { EventArtwork } from "@/components/event-artwork";
import { EventCard, formatVentixeDate } from "@/components/event-card";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { EventCategory, EventItem } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";
import { useToast } from "@/providers/toast-provider";

type StatusTab = "ACTIVE" | "SECONDARY" | "SAVED" | "PAST";
type DateWindow = "ALL" | "WEEK" | "MONTH";
type PriceTier = "ALL" | "BUDGET" | "MID" | "PREMIUM";
type SortMode = "SOONEST" | "PRICE_ASC" | "POPULAR";
type ViewMode = "GRID" | "TIMELINE" | "LIST";

const SAVED_KEY = "eventxpress.savedEvents";

const QUICK_CATEGORIES: Array<{ code: EventCategory | ""; label: string }> = [
    { code: "", label: "All Formats" },
    { code: "CONFERENCE", label: "Conferences" },
    { code: "WORKSHOP", label: "Workshops" },
    { code: "CONCERT", label: "Concerts" },
    { code: "HACKATHON", label: "Hackathons" },
];

export function EventsPage() {
    const { user } = useAuth();
    const { isDark, presetMeta } = useTheme();
    const { showToast } = useToast();
    const isStaff = user?.role === "ADMIN" || user?.role === "ORGANIZER";
    const [searchParams] = useSearchParams();

    const [allEvents, setAllEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState(true);

    const [tab, setTab] = useState<StatusTab>("ACTIVE");
    const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
    const [category, setCategory] = useState<EventCategory | "">(() => (searchParams.get("category") as EventCategory) ?? "");
    const [cityFilter, setCityFilter] = useState<string>("");
    const [priceTier, setPriceTier] = useState<PriceTier>("ALL");
    const [dateWindow, setDateWindow] = useState<DateWindow>("ALL");
    const [sortMode, setSortMode] = useState<SortMode>("SOONEST");
    const [viewMode, setViewMode] = useState<ViewMode>("GRID");
    const [previewEvent, setPreviewEvent] = useState<EventItem | null>(null);

    const [savedIds, setSavedIds] = useState<number[]>(() => {
        try {
            const raw = localStorage.getItem(SAVED_KEY);
            return raw ? (JSON.parse(raw) as number[]) : [];
        } catch {
            return [];
        }
    });

    const [pageSize, setPageSize] = useState(6);
    const [page, setPage] = useState(1);

    useEffect(() => {
        setLoading(true);
        const fetcher = isStaff ? api.admin.listEvents() : api.listEvents();
        fetcher.then(setAllEvents).finally(() => setLoading(false));
    }, [isStaff]);

    const toggleSave = (eventId: number) => {
        setSavedIds((prev) => {
            const exists = prev.includes(eventId);
            const next = exists ? prev.filter((x) => x !== eventId) : [...prev, eventId];
            try {
                localStorage.setItem(SAVED_KEY, JSON.stringify(next));
            } catch {
                /* ignore */
            }
            showToast(exists ? "Removed from saved events" : "Saved to your shortlist");
            return next;
        });
    };

    const availableCities = useMemo(() => {
        const set = new Set<string>();
        for (const ev of allEvents) {
            if (ev.venue?.city) set.add(ev.venue.city);
        }
        return Array.from(set).sort();
    }, [allEvents]);

    const now = Date.now();

    const buckets = useMemo(() => {
        const active: EventItem[] = [];
        const secondary: EventItem[] = [];
        const past: EventItem[] = [];
        const saved: EventItem[] = [];

        for (const ev of allEvents) {
            if (savedIds.includes(ev.id)) {
                saved.push(ev);
            }
            const ended = new Date(ev.endTime).getTime() < now;
            if (ev.status === "COMPLETED" || (ev.status === "PUBLISHED" && ended)) {
                past.push(ev);
            } else if (isStaff && (ev.status === "DRAFT" || ev.status === "CANCELLED")) {
                secondary.push(ev);
            } else {
                active.push(ev);
                if (!isStaff && ev.featured) {
                    secondary.push(ev);
                }
            }
        }
        return { active, secondary, saved, past };
    }, [allEvents, isStaff, now, savedIds]);

    const filteredEvents = useMemo(() => {
        const source =
            tab === "ACTIVE"
                ? buckets.active
                : tab === "SECONDARY"
                  ? buckets.secondary
                  : tab === "SAVED"
                    ? buckets.saved
                    : buckets.past;

        const q = query.trim().toLowerCase();
        const weekAhead = now + 7 * 24 * 60 * 60 * 1000;
        const monthAhead = now + 30 * 24 * 60 * 60 * 1000;

        const list = source.filter((ev) => {
            if (category && ev.category !== category) return false;
            if (cityFilter && ev.venue.city !== cityFilter) return false;
            if (priceTier === "BUDGET" && ev.ticketPrice >= 600) return false;
            if (priceTier === "MID" && (ev.ticketPrice < 600 || ev.ticketPrice > 1200)) return false;
            if (priceTier === "PREMIUM" && ev.ticketPrice <= 1200) return false;
            if (q) {
                const hay = `${ev.title} ${ev.venue.name} ${ev.venue.city} ${ev.eventCode} ${ev.formatName} ${ev.organizerName}`.toLowerCase();
                if (!hay.includes(q)) return false;
            }
            if (dateWindow !== "ALL") {
                const startMs = new Date(ev.startTime).getTime();
                if (dateWindow === "WEEK" && (startMs < now || startMs > weekAhead)) return false;
                if (dateWindow === "MONTH" && (startMs < now || startMs > monthAhead)) return false;
            }
            return true;
        });

        return [...list].sort((a, b) => {
            if (sortMode === "PRICE_ASC") return a.ticketPrice - b.ticketPrice;
            if (sortMode === "POPULAR") {
                const fillA = a.totalSeats > 0 ? (a.totalSeats - a.availableSeats) / a.totalSeats : 0;
                const fillB = b.totalSeats > 0 ? (b.totalSeats - a.availableSeats) / b.totalSeats : 0;
                return fillB - fillA;
            }
            return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
        });
    }, [buckets, tab, query, category, cityFilter, priceTier, dateWindow, sortMode, now]);

    useEffect(() => {
        setPage(1);
    }, [tab, query, category, cityFilter, priceTier, dateWindow, sortMode, pageSize]);

    const spotlightEvent = useMemo(() => {
        if (filteredEvents.length === 0) return null;
        return filteredEvents.find((e) => e.featured) ?? filteredEvents[0];
    }, [filteredEvents]);

    const totalPages = Math.max(1, Math.ceil(filteredEvents.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const pagedEvents = filteredEvents.slice((safePage - 1) * pageSize, safePage * pageSize);

    const hasActiveFilters = Boolean(query || category || cityFilter || priceTier !== "ALL" || dateWindow !== "ALL");

    const resetFilters = () => {
        setQuery("");
        setCategory("");
        setCityFilter("");
        setPriceTier("ALL");
        setDateWindow("ALL");
    };

    const cycleSort = () => {
        setSortMode((prev) => (prev === "SOONEST" ? "POPULAR" : prev === "POPULAR" ? "PRICE_ASC" : "SOONEST"));
    };

    const sortLabel = sortMode === "SOONEST" ? "Soonest" : sortMode === "POPULAR" ? "Top Sold" : "Lowest Price";

    const tabClass = (active: boolean) =>
        `ex-preserve inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-extrabold transition ${
            active
                ? `bg-gradient-to-r ${presetMeta.ctaGradient} text-slate-950 shadow-lg`
                : isDark
                  ? "bg-slate-800/80 text-slate-300 hover:bg-slate-700/80 hover:text-white"
                  : "bg-slate-100 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
        }`;

    const surfacePanel = isDark
        ? "ex-preserve rounded-3xl border border-slate-800/90 bg-slate-900/75 shadow-[0_18px_45px_rgba(0,0,0,0.45)] backdrop-blur-xl"
        : "ex-preserve rounded-3xl border border-slate-200/80 bg-white shadow-[0_12px_32px_rgba(15,23,42,0.06)]";

    return (
        <div className="space-y-6">
            {/* Spotlight Featured Event Hero Banner */}
            {!loading && spotlightEvent && !query && tab !== "SAVED" && (
                <section className={`${surfacePanel} overflow-hidden`}>
                    <div className="grid items-stretch lg:grid-cols-12">
                        <div className="relative min-h-[220px] overflow-hidden bg-slate-950 lg:col-span-5">
                            <EventArtwork category={spotlightEvent.category} seed={spotlightEvent.id} className="h-full w-full" />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-slate-950/35 via-transparent to-slate-950/80" />
                            <div
                                className="ex-preserve absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/80 px-3 py-1 text-[11px] font-bold backdrop-blur-md"
                                style={{ color: presetMeta.accentHex }}
                            >
                                <Sparkles className="h-3.5 w-3.5" />
                                Headliner Spotlight
                            </div>
                        </div>

                        <div className="flex flex-col justify-between gap-4 p-6 lg:col-span-7">
                            <div>
                                <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                                    <span className={`ex-preserve rounded-full px-2.5 py-0.5 text-[11px] font-bold ${presetMeta.badgeCls}`}>
                                        {spotlightEvent.formatName}
                                    </span>
                                    <span className={isDark ? "text-slate-400" : "text-slate-500"}>
                                        {formatVentixeDate(spotlightEvent.startTime)}
                                    </span>
                                </div>

                                <h2 className={`mt-2.5 text-xl font-extrabold tracking-tight sm:text-2xl ${isDark ? "text-white" : "text-slate-900"}`}>
                                    {spotlightEvent.title}
                                </h2>
                                <p className={`mt-2 line-clamp-2 text-xs leading-relaxed sm:text-sm ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                                    {spotlightEvent.description}
                                </p>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-dashed border-slate-700/40 pt-4">
                                <div className="flex flex-wrap items-center gap-4 text-xs">
                                    <span className={`flex items-center gap-1.5 ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                                        <MapPin className="h-4 w-4" style={{ color: presetMeta.accentHex }} />
                                        {spotlightEvent.venue.name}, {spotlightEvent.venue.city}
                                    </span>
                                    <span className="font-bold text-emerald-400">
                                        {spotlightEvent.availableSeats} passes left
                                    </span>
                                </div>

                                <div className="flex flex-wrap items-center gap-2.5">
                                    <button
                                        type="button"
                                        onClick={() => setPreviewEvent(spotlightEvent)}
                                        className={`ex-preserve rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                                            isDark
                                                ? "border-slate-700 bg-slate-800/80 text-slate-200 hover:border-white/40"
                                                : "border-slate-200 bg-slate-100 text-slate-800 hover:bg-slate-200"
                                        }`}
                                    >
                                        Quick Info
                                    </button>
                                    <Link
                                        to={user ? `/events/${spotlightEvent.id}` : `/explore/${spotlightEvent.id}`}
                                        className={`ex-preserve inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r ${presetMeta.ctaGradient} px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-lg transition hover:-translate-y-0.5`}
                                    >
                                        <Ticket className="h-3.5 w-3.5" />
                                        <span>Reserve ({formatMoney(spotlightEvent.ticketPrice)})</span>
                                        <ArrowUpRight className="h-3.5 w-3.5" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Filter Command Deck */}
            <div className={`${surfacePanel} space-y-4 p-4 sm:p-5`}>
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                    <div className="flex flex-wrap items-center gap-2">
                        <button type="button" onClick={() => setTab("ACTIVE")} className={tabClass(tab === "ACTIVE")}>
                            Live ({buckets.active.length})
                        </button>
                        <button type="button" onClick={() => setTab("SECONDARY")} className={tabClass(tab === "SECONDARY")}>
                            {isStaff ? `Draft (${buckets.secondary.length})` : `Featured (${buckets.secondary.length})`}
                        </button>
                        <button type="button" onClick={() => setTab("SAVED")} className={tabClass(tab === "SAVED")}>
                            <Heart className="h-3.5 w-3.5" />
                            <span>Saved ({buckets.saved.length})</span>
                        </button>
                        <button type="button" onClick={() => setTab("PAST")} className={tabClass(tab === "PAST")}>
                            Archive ({buckets.past.length})
                        </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <div className="relative flex-1 sm:w-56 sm:flex-none">
                            <input
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder="Search title, city, venue..."
                                className="w-full rounded-full border py-2 pl-4 pr-9 text-xs font-medium focus:outline-none"
                            />
                            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2" style={{ color: presetMeta.accentHex }} />
                        </div>

                        {/* City Filter */}
                        <div className="relative">
                            <MapPin className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2" style={{ color: presetMeta.accentHex }} />
                            <select
                                value={cityFilter}
                                onChange={(e) => setCityFilter(e.target.value)}
                                className="appearance-none rounded-full border py-2 pl-8 pr-8 text-xs font-semibold focus:outline-none"
                            >
                                <option value="">All Cities</option>
                                {availableCities.map((c) => (
                                    <option key={c} value={c}>
                                        {c}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        </div>

                        {/* Price Tier Filter */}
                        <div className="relative">
                            <select
                                value={priceTier}
                                onChange={(e) => setPriceTier(e.target.value as PriceTier)}
                                className="appearance-none rounded-full border py-2 pl-4 pr-8 text-xs font-semibold focus:outline-none"
                            >
                                <option value="ALL">All Prices</option>
                                <option value="BUDGET">Under ₹600</option>
                                <option value="MID">₹600 – ₹1,200</option>
                                <option value="PREMIUM">Premium ₹1,200+</option>
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        </div>

                        {/* Date Filter */}
                        <div className="relative">
                            <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2" style={{ color: presetMeta.accentHex }} />
                            <select
                                value={dateWindow}
                                onChange={(e) => setDateWindow(e.target.value as DateWindow)}
                                className="appearance-none rounded-full border py-2 pl-8 pr-8 text-xs font-semibold focus:outline-none"
                            >
                                <option value="ALL">All Dates</option>
                                <option value="WEEK">This Week</option>
                                <option value="MONTH">This Month</option>
                            </select>
                            <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                        </div>

                        <button
                            type="button"
                            onClick={cycleSort}
                            className={`ex-preserve inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold transition ${
                                isDark
                                    ? "border-slate-700 bg-slate-800/80 text-slate-200 hover:border-white/40"
                                    : "border-slate-200 bg-slate-100 text-slate-800 hover:border-slate-400"
                            }`}
                        >
                            <SlidersHorizontal className="h-3.5 w-3.5" style={{ color: presetMeta.accentHex }} />
                            <span>{sortLabel}</span>
                        </button>

                        {/* 3-Mode View Switcher: Grid / Timeline / List */}
                        <div className={`ex-preserve flex items-center rounded-full p-1 ${isDark ? "bg-slate-800/90" : "bg-slate-100"}`}>
                            <button
                                type="button"
                                onClick={() => setViewMode("GRID")}
                                title="Pass Grid View"
                                aria-label="Pass grid view"
                                className={`ex-preserve flex h-7 w-7 items-center justify-center rounded-full transition ${
                                    viewMode === "GRID"
                                        ? `bg-gradient-to-r ${presetMeta.ctaGradient} text-slate-950 shadow-sm`
                                        : isDark
                                          ? "text-slate-400 hover:text-white"
                                          : "text-slate-500 hover:text-slate-900"
                                }`}
                            >
                                <LayoutGrid className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode("TIMELINE")}
                                title="Timeline Schedule View"
                                aria-label="Timeline view"
                                className={`ex-preserve flex h-7 w-7 items-center justify-center rounded-full transition ${
                                    viewMode === "TIMELINE"
                                        ? `bg-gradient-to-r ${presetMeta.ctaGradient} text-slate-950 shadow-sm`
                                        : isDark
                                          ? "text-slate-400 hover:text-white"
                                          : "text-slate-500 hover:text-slate-900"
                                }`}
                            >
                                <CalendarRange className="h-3.5 w-3.5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setViewMode("LIST")}
                                title="Compact Agenda View"
                                aria-label="Agenda list view"
                                className={`ex-preserve flex h-7 w-7 items-center justify-center rounded-full transition ${
                                    viewMode === "LIST"
                                        ? `bg-gradient-to-r ${presetMeta.ctaGradient} text-slate-950 shadow-sm`
                                        : isDark
                                          ? "text-slate-400 hover:text-white"
                                          : "text-slate-500 hover:text-slate-900"
                                }`}
                            >
                                <List className="h-3.5 w-3.5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Quick Format Chip Strip + Reset */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-700/20 pt-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                            <Compass className="h-3.5 w-3.5" style={{ color: presetMeta.accentHex }} />
                            Format:
                        </span>
                        {QUICK_CATEGORIES.map((item) => {
                            const active = category === item.code;
                            return (
                                <button
                                    key={item.label}
                                    type="button"
                                    onClick={() => setCategory(item.code)}
                                    className={`ex-preserve rounded-full px-3 py-1 text-[11px] font-bold transition ${
                                        active
                                            ? presetMeta.badgeCls
                                            : isDark
                                              ? "bg-slate-800/60 text-slate-400 hover:text-slate-200"
                                              : "bg-slate-100 text-slate-600 hover:text-slate-900"
                                    }`}
                                >
                                    {item.label}
                                </button>
                            );
                        })}
                    </div>

                    {hasActiveFilters && (
                        <button
                            type="button"
                            onClick={resetFilters}
                            className="ex-preserve inline-flex items-center gap-1 rounded-full bg-rose-500/15 px-3 py-1 text-[11px] font-bold text-rose-400 transition hover:bg-rose-500/25"
                        >
                            <RotateCcw className="h-3 w-3" />
                            Reset Filters
                        </button>
                    )}
                </div>
            </div>

            {/* Events Content */}
            {loading ? (
                <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="h-80 animate-pulse rounded-3xl bg-slate-800/40" />
                    ))}
                </div>
            ) : pagedEvents.length === 0 ? (
                <div className={`${surfacePanel} p-12 text-center`}>
                    <div className={`text-sm font-bold ${isDark ? "text-white" : "text-slate-900"}`}>
                        {tab === "SAVED" ? "No saved events yet" : "No matching events found"}
                    </div>
                    <p className={`mt-1 text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                        {tab === "SAVED"
                            ? "Click the heart button on any event card to bookmark it here."
                            : "Try clearing your search query or switching city/price/date filters."}
                    </p>
                </div>
            ) : viewMode === "GRID" ? (
                <div className="vx-stagger grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                    {pagedEvents.map((ev) => (
                        <EventCard
                            key={ev.id}
                            event={ev}
                            to={user ? `/events/${ev.id}` : `/explore/${ev.id}`}
                            isSaved={savedIds.includes(ev.id)}
                            onToggleSave={toggleSave}
                            onQuickPreview={setPreviewEvent}
                        />
                    ))}
                </div>
            ) : viewMode === "TIMELINE" ? (
                /* Vertical Chronological Timeline View */
                <div className="vx-stagger relative space-y-4 pl-6 before:absolute before:left-2.5 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-700/40">
                    {pagedEvents.map((ev) => {
                        const dt = new Date(ev.startTime);
                        const dateStr = dt.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });
                        const timeStr = dt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
                        return (
                            <div key={ev.id} className="relative">
                                <span
                                    className="absolute -left-[21px] top-6 h-3.5 w-3.5 rounded-full ring-4 ring-slate-950/60"
                                    style={{ backgroundColor: presetMeta.accentHex }}
                                />
                                <div className={`${surfacePanel} flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:justify-between`}>
                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                                        <div className="h-24 w-36 shrink-0 overflow-hidden rounded-2xl bg-slate-950">
                                            <EventArtwork category={ev.category} seed={ev.id} />
                                        </div>
                                        <div>
                                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                                <span className={`ex-preserve rounded-full px-2.5 py-0.5 text-[11px] font-bold ${presetMeta.badgeCls}`}>
                                                    {dateStr} • {timeStr}
                                                </span>
                                                <span className={isDark ? "text-slate-400" : "text-slate-500"}>{ev.formatName}</span>
                                            </div>
                                            <h3 className={`mt-1.5 text-base font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>
                                                {ev.title}
                                            </h3>
                                            <p className={`mt-1 line-clamp-1 text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                                                {ev.highlights || ev.description}
                                            </p>
                                            <div className={`mt-1.5 flex items-center gap-1.5 text-xs ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                                                <MapPin className="h-3.5 w-3.5" style={{ color: presetMeta.accentHex }} />
                                                <span>
                                                    {ev.venue.name}, {ev.venue.city} • {ev.availableSeats} seats left
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-2.5">
                                        <button
                                            type="button"
                                            onClick={() => setPreviewEvent(ev)}
                                            className={`ex-preserve rounded-full border px-3 py-1.5 text-xs font-bold ${
                                                isDark ? "border-slate-700 text-slate-200 hover:border-white/30" : "border-slate-200 text-slate-700"
                                            }`}
                                        >
                                            Preview
                                        </button>
                                        <Link
                                            to={user ? `/events/${ev.id}` : `/explore/${ev.id}`}
                                            className={`ex-preserve inline-flex items-center gap-1 rounded-full bg-gradient-to-r ${presetMeta.ctaGradient} px-4 py-2 text-xs font-extrabold text-slate-950`}
                                        >
                                            <span>{formatMoney(ev.ticketPrice)}</span>
                                            <ArrowUpRight className="h-3.5 w-3.5" />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : (
                <div className="vx-stagger space-y-3">
                    {pagedEvents.map((ev) => {
                        const sold = Math.max(0, ev.totalSeats - ev.availableSeats);
                        const soldPercent =
                            ev.totalSeats > 0 ? Math.min(100, Math.round((sold / ev.totalSeats) * 100)) : 0;
                        return (
                            <Link
                                key={ev.id}
                                to={user ? `/events/${ev.id}` : `/explore/${ev.id}`}
                                className={`${surfacePanel} flex flex-col gap-4 p-3.5 transition hover:border-white/30 sm:flex-row sm:items-center sm:justify-between`}
                            >
                                <div className="flex items-center gap-4">
                                    <div className="h-20 w-32 shrink-0 overflow-hidden rounded-2xl bg-slate-950">
                                        <EventArtwork category={ev.category} seed={ev.id} />
                                    </div>
                                    <div>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className={`ex-preserve rounded-full px-2.5 py-0.5 text-[11px] font-bold ${presetMeta.badgeCls}`}>
                                                {ev.formatName}
                                            </span>
                                            <span className={`text-[11px] font-medium ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                                                {formatVentixeDate(ev.startTime)}
                                            </span>
                                        </div>
                                        <h3 className={`mt-1 text-base font-extrabold ${isDark ? "text-white" : "text-slate-900"}`}>
                                            {ev.title}
                                        </h3>
                                        <div className={`mt-0.5 flex items-center gap-1 text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                                            <MapPin className="h-3.5 w-3.5" style={{ color: presetMeta.accentHex }} />
                                            <span>
                                                {ev.venue.name}, {ev.venue.city}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6 sm:pr-2">
                                    <div className="w-32">
                                        <div className={`mb-1 flex justify-between text-[11px] font-semibold ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                                            <span>Sold</span>
                                            <span className={isDark ? "text-slate-200" : "text-slate-900"}>{soldPercent}%</span>
                                        </div>
                                        <div className={`h-2 overflow-hidden rounded-full ${isDark ? "bg-slate-800" : "bg-slate-100"}`}>
                                            <div
                                                className={`h-full rounded-full bg-gradient-to-r ${presetMeta.ctaGradient}`}
                                                style={{ width: `${soldPercent}%` }}
                                            />
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-base font-extrabold" style={{ color: presetMeta.accentHex }}>
                                            {formatMoney(ev.ticketPrice)}
                                        </div>
                                        <div className={`text-[11px] ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                                            {ev.availableSeats} seats left
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}

            {/* Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
                <div className={`flex items-center gap-2 text-xs font-medium ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                    <span>Showing</span>
                    <div className="relative">
                        <select
                            value={pageSize}
                            onChange={(e) => setPageSize(Number(e.target.value))}
                            className="appearance-none rounded-full border py-1.5 pl-3 pr-7 text-xs font-bold focus:outline-none"
                        >
                            <option value={3}>3</option>
                            <option value={6}>6</option>
                            <option value={9}>9</option>
                            <option value={18}>18</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-slate-400" />
                    </div>
                    <span>out of {filteredEvents.length} events</span>
                </div>

                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className={`ex-preserve flex h-8 w-8 items-center justify-center rounded-full border transition disabled:opacity-40 ${
                            isDark
                                ? "border-slate-700 bg-slate-800 text-slate-200 hover:border-white/30"
                                : "border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
                        }`}
                        aria-label="Previous page"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>

                    {Array.from({ length: totalPages }).map((_, idx) => {
                        const pageNum = idx + 1;
                        const active = pageNum === safePage;
                        return (
                            <button
                                key={pageNum}
                                type="button"
                                onClick={() => setPage(pageNum)}
                                className={`ex-preserve flex h-8 w-8 items-center justify-center rounded-full text-xs font-extrabold transition ${
                                    active
                                        ? `bg-gradient-to-r ${presetMeta.ctaGradient} text-slate-950 shadow-sm`
                                        : isDark
                                          ? "bg-slate-800 text-slate-300 hover:bg-slate-700"
                                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                }`}
                            >
                                {pageNum}
                            </button>
                        );
                    })}

                    <button
                        type="button"
                        disabled={safePage >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                        className={`ex-preserve flex h-8 w-8 items-center justify-center rounded-full transition disabled:opacity-40 ${
                            isDark
                                ? "bg-slate-800 text-slate-200 hover:bg-slate-700"
                                : "bg-slate-900 text-white hover:bg-slate-800"
                        }`}
                        aria-label="Next page"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>
            </div>

            {/* Quick Event Preview Modal */}
            {previewEvent && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 p-4 backdrop-blur-sm"
                    onClick={() => setPreviewEvent(null)}
                >
                    <div
                        className={`ex-preserve vx-scale-in relative w-full max-w-xl overflow-hidden rounded-3xl border shadow-2xl ${
                            isDark ? "border-slate-700 bg-slate-900 text-slate-100" : "border-slate-200 bg-white text-slate-900"
                        }`}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="relative h-48 bg-slate-950">
                            <EventArtwork category={previewEvent.category} seed={previewEvent.id} />
                            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent" />
                            <button
                                type="button"
                                onClick={() => setPreviewEvent(null)}
                                aria-label="Close preview"
                                className="ex-preserve absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-slate-950/80 text-white hover:bg-slate-800"
                            >
                                <X className="h-4 w-4" />
                            </button>
                            <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between gap-2">
                                <span className={`ex-preserve rounded-full px-3 py-1 text-[11px] font-bold ${presetMeta.badgeCls}`}>
                                    {previewEvent.formatName}
                                </span>
                                <span className="font-mono text-xs font-bold text-slate-200">{previewEvent.eventCode}</span>
                            </div>
                        </div>

                        <div className="space-y-4 p-6">
                            <div>
                                <h3 className="text-xl font-extrabold">{previewEvent.title}</h3>
                                <p className={`mt-1.5 text-xs leading-relaxed ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                                    {previewEvent.description}
                                </p>
                            </div>

                            {previewEvent.highlights && (
                                <div className={`rounded-2xl border p-3 text-xs ${isDark ? "border-slate-800 bg-slate-950/60" : "border-slate-100 bg-slate-50"}`}>
                                    <div className="mb-1 flex items-center gap-1.5 font-bold" style={{ color: presetMeta.accentHex }}>
                                        <CheckCircle2 className="h-3.5 w-3.5" />
                                        Event Highlights &amp; Perks
                                    </div>
                                    <p className={isDark ? "text-slate-300" : "text-slate-700"}>{previewEvent.highlights}</p>
                                </div>
                            )}

                            <div className={`grid gap-2 text-xs sm:grid-cols-2 ${isDark ? "text-slate-300" : "text-slate-600"}`}>
                                <div>
                                    <span className="font-bold">Venue:</span> {previewEvent.venue.name}, {previewEvent.venue.city}
                                </div>
                                <div>
                                    <span className="font-bold">When:</span> {formatVentixeDate(previewEvent.startTime)}
                                </div>
                                <div>
                                    <span className="font-bold">Organizer:</span> {previewEvent.organizerName}
                                </div>
                                <div>
                                    <span className="font-bold">Seats Left:</span> {previewEvent.availableSeats} / {previewEvent.totalSeats}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-700/30 pt-4">
                                <div>
                                    <div className={`text-[10px] font-bold uppercase ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                                        Standard Pass
                                    </div>
                                    <div className="text-xl font-extrabold" style={{ color: presetMeta.accentHex }}>
                                        {formatMoney(previewEvent.ticketPrice)}
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => toggleSave(previewEvent.id)}
                                        className={`ex-preserve inline-flex items-center gap-1.5 rounded-full border px-4 py-2 text-xs font-bold ${
                                            savedIds.includes(previewEvent.id)
                                                ? "border-rose-400/50 bg-rose-500/15 text-rose-300"
                                                : isDark
                                                  ? "border-slate-700 text-slate-300"
                                                  : "border-slate-200 text-slate-700"
                                        }`}
                                    >
                                        <Heart className={`h-3.5 w-3.5 ${savedIds.includes(previewEvent.id) ? "fill-rose-400 text-rose-400" : ""}`} />
                                        {savedIds.includes(previewEvent.id) ? "Saved" : "Save"}
                                    </button>
                                    <Link
                                        to={user ? `/events/${previewEvent.id}` : `/explore/${previewEvent.id}`}
                                        onClick={() => setPreviewEvent(null)}
                                        className={`ex-preserve inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r ${presetMeta.ctaGradient} px-5 py-2.5 text-xs font-extrabold text-slate-950 shadow-md`}
                                    >
                                        <span>Book Seat Now</span>
                                        <ArrowUpRight className="h-3.5 w-3.5" />
                                    </Link>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
