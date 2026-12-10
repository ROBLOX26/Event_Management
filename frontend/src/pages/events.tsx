import {
    Calendar,
    ChevronDown,
    ChevronLeft,
    ChevronRight,
    LayoutGrid,
    List,
    MapPin,
    Search,
    SlidersHorizontal,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { EventArtwork } from "@/components/event-artwork";
import { EventCard, formatVentixeDate } from "@/components/event-card";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { EventCategory, EventItem } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";

type StatusTab = "ACTIVE" | "SECONDARY" | "PAST";
type DateWindow = "ALL" | "WEEK" | "MONTH";
type SortMode = "SOONEST" | "PRICE_ASC" | "POPULAR";
type ViewMode = "GRID" | "LIST";

export function EventsPage() {
    const { user } = useAuth();
    const isStaff = user?.role === "ADMIN" || user?.role === "ORGANIZER";
    const [searchParams] = useSearchParams();

    const [allEvents, setAllEvents] = useState<EventItem[]>([]);
    const [loading, setLoading] = useState(true);

    const [tab, setTab] = useState<StatusTab>("ACTIVE");
    const [query, setQuery] = useState(() => searchParams.get("q") ?? "");
    const [category, setCategory] = useState<EventCategory | "">(() => (searchParams.get("category") as EventCategory) ?? "");
    const [dateWindow, setDateWindow] = useState<DateWindow>("ALL");
    const [sortMode, setSortMode] = useState<SortMode>("SOONEST");
    const [viewMode, setViewMode] = useState<ViewMode>("GRID");

    const [pageSize, setPageSize] = useState(8);
    const [page, setPage] = useState(1);

    useEffect(() => {
        setLoading(true);
        const fetcher = isStaff ? api.admin.listEvents() : api.listEvents();
        fetcher.then(setAllEvents).finally(() => setLoading(false));
    }, [isStaff]);

    const now = Date.now();

    const buckets = useMemo(() => {
        const active: EventItem[] = [];
        const secondary: EventItem[] = [];
        const past: EventItem[] = [];

        for (const ev of allEvents) {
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
        return { active, secondary, past };
    }, [allEvents, isStaff, now]);

    const filteredEvents = useMemo(() => {
        const source =
            tab === "ACTIVE" ? buckets.active : tab === "SECONDARY" ? buckets.secondary : buckets.past;

        const q = query.trim().toLowerCase();
        const weekAhead = now + 7 * 24 * 60 * 60 * 1000;
        const monthAhead = now + 30 * 24 * 60 * 60 * 1000;

        const list = source.filter((ev) => {
            if (category && ev.category !== category) return false;
            if (q) {
                const hay = `${ev.title} ${ev.venue.name} ${ev.venue.city} ${ev.eventCode} ${ev.formatName}`.toLowerCase();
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
                const fillB = b.totalSeats > 0 ? (b.totalSeats - b.availableSeats) / b.totalSeats : 0;
                return fillB - fillA;
            }
            return new Date(a.startTime).getTime() - new Date(b.startTime).getTime();
        });
    }, [buckets, tab, query, category, dateWindow, sortMode, now]);

    useEffect(() => {
        setPage(1);
    }, [tab, query, category, dateWindow, sortMode, pageSize]);

    const totalPages = Math.max(1, Math.ceil(filteredEvents.length / pageSize));
    const safePage = Math.min(page, totalPages);
    const pagedEvents = filteredEvents.slice((safePage - 1) * pageSize, safePage * pageSize);

    const cycleSort = () => {
        setSortMode((prev) => (prev === "SOONEST" ? "POPULAR" : prev === "POPULAR" ? "PRICE_ASC" : "SOONEST"));
    };

    const sortLabel =
        sortMode === "SOONEST" ? "Sort: Soonest" : sortMode === "POPULAR" ? "Sort: Most Sold" : "Sort: Price Low-High";

    return (
        <div className="space-y-6">
            {/* Ventixe Filter & Toolbar Row */}
            <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
                {/* Status Pills */}
                <div className="flex flex-wrap items-center gap-2">
                    <button
                        onClick={() => setTab("ACTIVE")}
                        className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                            tab === "ACTIVE"
                                ? "bg-[#EA47C8] text-white shadow-md shadow-pink-500/20"
                                : "bg-[#F3F2FA] text-[#5B5E7D] hover:bg-[#EAE8F6]"
                        }`}
                    >
                        Active ({buckets.active.length})
                    </button>
                    <button
                        onClick={() => setTab("SECONDARY")}
                        className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                            tab === "SECONDARY"
                                ? "bg-[#EA47C8] text-white shadow-md shadow-pink-500/20"
                                : "bg-[#F3F2FA] text-[#5B5E7D] hover:bg-[#EAE8F6]"
                        }`}
                    >
                        {isStaff ? `Draft (${buckets.secondary.length})` : `Featured (${buckets.secondary.length})`}
                    </button>
                    <button
                        onClick={() => setTab("PAST")}
                        className={`rounded-full px-4 py-2 text-xs font-bold transition ${
                            tab === "PAST"
                                ? "bg-[#EA47C8] text-white shadow-md shadow-pink-500/20"
                                : "bg-[#F3F2FA] text-[#5B5E7D] hover:bg-[#EAE8F6]"
                        }`}
                    >
                        Past ({buckets.past.length})
                    </button>
                </div>

                {/* Search + Filter Controls */}
                <div className="flex flex-wrap items-center gap-2.5">
                    <div className="relative flex-1 sm:w-60 sm:flex-none">
                        <input
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            placeholder="Search event, location, etc."
                            className="w-full rounded-full border border-[#EAE8F5] bg-[#F6F5FB] py-2 pl-4 pr-9 text-xs font-medium text-[#1C214C] placeholder:text-[#989CB5] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                        <Search className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E7292]" />
                    </div>

                    <button
                        type="button"
                        onClick={cycleSort}
                        title={sortLabel}
                        className="flex h-9 w-9 items-center justify-center rounded-full bg-[#252B61] text-white transition hover:bg-[#1C214C]"
                    >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                    </button>

                    {/* Category Dropdown */}
                    <div className="relative">
                        <select
                            value={category}
                            onChange={(e) => setCategory(e.target.value as EventCategory | "")}
                            className="appearance-none rounded-full border border-[#EAE8F5] bg-[#F6F5FB] py-2 pl-4 pr-8 text-xs font-semibold text-[#3B3F6B] focus:border-[#EA47C8] focus:outline-none"
                        >
                            <option value="">All Category</option>
                            <option value="CONFERENCE">Conference</option>
                            <option value="WORKSHOP">Workshop</option>
                            <option value="CONCERT">Concert</option>
                            <option value="HACKATHON">Hackathon</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E7292]" />
                    </div>

                    {/* Timeframe Dropdown */}
                    <div className="relative">
                        <Calendar className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E7292]" />
                        <select
                            value={dateWindow}
                            onChange={(e) => setDateWindow(e.target.value as DateWindow)}
                            className="appearance-none rounded-full border border-[#EAE8F5] bg-[#F6F5FB] py-2 pl-8 pr-8 text-xs font-semibold text-[#3B3F6B] focus:border-[#EA47C8] focus:outline-none"
                        >
                            <option value="ALL">All Dates</option>
                            <option value="WEEK">This Week</option>
                            <option value="MONTH">This Month</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#6E7292]" />
                    </div>

                    {/* Grid / List View Switcher */}
                    <div className="flex items-center rounded-full bg-[#F3F2FA] p-1">
                        <button
                            type="button"
                            onClick={() => setViewMode("GRID")}
                            aria-label="Grid view"
                            className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                                viewMode === "GRID"
                                    ? "bg-[#252B61] text-white shadow-sm"
                                    : "text-[#6E7292] hover:text-[#1C214C]"
                            }`}
                        >
                            <LayoutGrid className="h-3.5 w-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("LIST")}
                            aria-label="List view"
                            className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                                viewMode === "LIST"
                                    ? "bg-[#252B61] text-white shadow-sm"
                                    : "text-[#6E7292] hover:text-[#1C214C]"
                            }`}
                        >
                            <List className="h-3.5 w-3.5" />
                        </button>
                    </div>
                </div>
            </div>

            {/* Events Content */}
            {loading ? (
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-72 animate-pulse rounded-2xl border border-[#EFEFF7] bg-white p-3.5">
                            <div className="h-40 rounded-xl bg-[#F3F1FA]" />
                            <div className="mt-3 h-3 w-24 rounded bg-[#EFEFF8]" />
                            <div className="mt-2 h-4 w-44 rounded bg-[#EFEFF8]" />
                            <div className="mt-4 h-2 w-full rounded bg-[#EFEFF8]" />
                        </div>
                    ))}
                </div>
            ) : pagedEvents.length === 0 ? (
                <div className="rounded-2xl border border-[#EFEFF7] bg-white p-12 text-center">
                    <div className="text-sm font-bold text-[#1C214C]">No matching events found</div>
                    <p className="mt-1 text-xs text-[#8B8FA8]">
                        Try clearing your search query or switching category/date filters.
                    </p>
                </div>
            ) : viewMode === "GRID" ? (
                <div className="vx-stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {pagedEvents.map((ev) => (
                        <EventCard key={ev.id} event={ev} to={user ? `/events/${ev.id}` : `/explore/${ev.id}`} />
                    ))}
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
                                className="flex flex-col gap-4 rounded-2xl border border-[#EFEFF7] bg-white p-3.5 shadow-[0_6px_22px_rgba(37,43,97,0.04)] transition hover:border-[#E5C9EE] sm:flex-row sm:items-center sm:justify-between"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="h-20 w-28 shrink-0 overflow-hidden rounded-xl bg-[#F3F1FA]">
                                        <EventArtwork category={ev.category} seed={ev.id} />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="rounded-full bg-[#F5F3FC] px-2.5 py-0.5 text-[11px] font-semibold text-[#3B3F6B]">
                                                {ev.formatName}
                                            </span>
                                            <span className="text-[11px] font-medium text-[#8B8FA8]">
                                                {formatVentixeDate(ev.startTime)}
                                            </span>
                                        </div>
                                        <h3 className="mt-1 text-base font-bold text-[#1C214C]">{ev.title}</h3>
                                        <div className="mt-0.5 flex items-center gap-1 text-xs text-[#8B8FA8]">
                                            <MapPin className="h-3.5 w-3.5 text-[#A4A7BF]" />
                                            <span>
                                                {ev.venue.name}, {ev.venue.city}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-6 sm:pr-2">
                                    <div className="w-32">
                                        <div className="mb-1 flex justify-between text-[11px] font-semibold text-[#6E7292]">
                                            <span>Sold</span>
                                            <span className="text-[#1C214C]">{soldPercent}%</span>
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-[#EFEFF8]">
                                            <div
                                                className="h-full rounded-full bg-gradient-to-r from-[#EA47C8] to-[#B76AF8]"
                                                style={{ width: `${soldPercent}%` }}
                                            />
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-base font-extrabold text-[#EA47C8]">
                                            {formatMoney(ev.ticketPrice)}
                                        </div>
                                        <div className="text-[11px] text-[#8B8FA8]">
                                            {ev.availableSeats} seats left
                                        </div>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}

            {/* Ventixe Pagination Footer */}
            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                <div className="flex items-center gap-2 text-xs font-medium text-[#8B8FA8]">
                    <span>Showing</span>
                    <div className="relative">
                        <select
                            value={pageSize}
                            onChange={(e) => setPageSize(Number(e.target.value))}
                            className="appearance-none rounded-full border border-[#EAE8F5] bg-[#F6F5FB] py-1.5 pl-3 pr-7 text-xs font-bold text-[#1C214C] focus:outline-none"
                        >
                            <option value={4}>4</option>
                            <option value={8}>8</option>
                            <option value={12}>12</option>
                            <option value={24}>24</option>
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-2 top-1/2 h-3 w-3 -translate-y-1/2 text-[#6E7292]" />
                    </div>
                    <span>out of {filteredEvents.length}</span>
                </div>

                <div className="flex items-center gap-1.5">
                    <button
                        type="button"
                        disabled={safePage <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="flex h-8 w-8 items-center justify-center rounded-full border border-[#EAE8F5] bg-white text-[#5B5E7D] transition hover:bg-[#F3F2FA] disabled:opacity-40"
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
                                className={`flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold transition ${
                                    active
                                        ? "bg-[#EA47C8] text-white shadow-sm shadow-pink-500/25"
                                        : "bg-[#F6F5FB] text-[#5B5E7D] hover:bg-[#EAE8F6]"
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
                        className="flex h-8 w-8 items-center justify-center rounded-full bg-[#252B61] text-white transition hover:bg-[#1C214C] disabled:opacity-40"
                        aria-label="Next page"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
