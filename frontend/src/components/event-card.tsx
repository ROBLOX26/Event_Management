import { ArrowUpRight, Clock, Eye, Heart, MapPin, Ticket } from "lucide-react";
import { Link } from "react-router-dom";
import { EventArtwork } from "@/components/event-artwork";
import { formatMoney } from "@/lib/format";
import type { EventItem } from "@/lib/types";
import { useTheme } from "@/providers/theme-provider";

interface EventCardProps {
    event: EventItem;
    actionSlot?: React.ReactNode;
    to?: string;
    isSaved?: boolean;
    onToggleSave?: (eventId: number) => void;
    onQuickPreview?: (event: EventItem) => void;
}

const CATEGORY_META: Record<
    string,
    { label: string; pillDark: string; pillLight: string; bar: string; accentDark: string; accentLight: string }
> = {
    CONFERENCE: {
        label: "Conference",
        pillDark: "bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-400/40",
        pillLight: "bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200",
        bar: "from-cyan-400 to-indigo-400",
        accentDark: "text-cyan-300",
        accentLight: "text-cyan-600",
    },
    WORKSHOP: {
        label: "Workshop",
        pillDark: "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-400/40",
        pillLight: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
        bar: "from-emerald-400 to-teal-400",
        accentDark: "text-emerald-300",
        accentLight: "text-emerald-600",
    },
    CONCERT: {
        label: "Concert",
        pillDark: "bg-violet-500/20 text-violet-200 ring-1 ring-violet-400/40",
        pillLight: "bg-violet-50 text-violet-700 ring-1 ring-violet-200",
        bar: "from-fuchsia-400 to-violet-500",
        accentDark: "text-violet-300",
        accentLight: "text-violet-600",
    },
    HACKATHON: {
        label: "Hackathon",
        pillDark: "bg-amber-500/20 text-amber-200 ring-1 ring-amber-400/40",
        pillLight: "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
        bar: "from-amber-400 to-orange-500",
        accentDark: "text-amber-300",
        accentLight: "text-amber-600",
    },
};

export function formatVentixeDate(iso: string): string {
    const d = new Date(iso);
    const datePart = d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
    });
    const timePart = d.toLocaleTimeString("en-US", {
        hour: "numeric",
        minute: "2-digit",
    });
    return `${datePart} • ${timePart}`;
}

export function EventCard({ event, actionSlot, to, isSaved = false, onToggleSave, onQuickPreview }: EventCardProps) {
    const { isDark, presetMeta } = useTheme();
    const sold = Math.max(0, event.totalSeats - event.availableSeats);
    const soldPercent = event.totalSeats > 0 ? Math.min(100, Math.round((sold / event.totalSeats) * 100)) : 0;
    const cat = CATEGORY_META[event.category] ?? CATEGORY_META.CONFERENCE;
    const targetUrl = to ?? `/events/${event.id}`;

    const dt = new Date(event.startTime);
    const monthBadge = dt.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
    const dayBadge = dt.getDate();
    const timeLabel = dt.toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });

    const content = (
        <article
            className={`ex-preserve group relative flex h-full flex-col justify-between overflow-hidden rounded-3xl border transition-all duration-300 ease-out hover:-translate-y-1.5 ${
                isDark
                    ? "border-slate-800/90 bg-slate-900/80 shadow-[0_14px_34px_rgba(0,0,0,0.45)] backdrop-blur-md hover:border-white/25 hover:shadow-[0_22px_44px_rgba(0,0,0,0.6)]"
                    : "border-slate-200/90 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.06)] hover:border-slate-300 hover:shadow-[0_18px_36px_rgba(15,23,42,0.10)]"
            }`}
        >
            <div>
                <div className="relative h-44 w-full overflow-hidden bg-slate-950">
                    <EventArtwork
                        category={event.category}
                        seed={event.id}
                        className="h-full w-full transition duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-transparent" />

                    {/* Top Bar: Calendar Stamp + Action Icons (Save / Quick Preview) */}
                    <div className="absolute inset-x-3 top-3 flex items-start justify-between gap-2">
                        <div className="ex-preserve flex flex-col items-center rounded-2xl border border-white/15 bg-slate-950/75 px-2.5 py-1.5 text-center backdrop-blur-md">
                            <span className="text-[9px] font-extrabold tracking-widest" style={{ color: presetMeta.accentHex }}>
                                {monthBadge}
                            </span>
                            <span className="text-sm font-extrabold leading-tight text-white">{dayBadge}</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                            {onQuickPreview && (
                                <button
                                    type="button"
                                    title="Quick Preview"
                                    aria-label="Quick preview event"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        onQuickPreview(event);
                                    }}
                                    className="ex-preserve flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-slate-950/75 text-slate-200 backdrop-blur-md transition hover:scale-110 hover:text-white"
                                >
                                    <Eye className="h-3.5 w-3.5" />
                                </button>
                            )}
                            {onToggleSave && (
                                <button
                                    type="button"
                                    title={isSaved ? "Remove from Saved" : "Save Event"}
                                    aria-label={isSaved ? "Remove bookmark" : "Bookmark event"}
                                    onClick={(e) => {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        onToggleSave(event.id);
                                    }}
                                    className={`ex-preserve flex h-8 w-8 items-center justify-center rounded-full border backdrop-blur-md transition hover:scale-110 ${
                                        isSaved
                                            ? "border-rose-400/60 bg-rose-500/25 text-rose-300"
                                            : "border-white/15 bg-slate-950/75 text-slate-200 hover:text-rose-300"
                                    }`}
                                >
                                    <Heart className={`h-3.5 w-3.5 ${isSaved ? "fill-rose-400 text-rose-400" : ""}`} />
                                </button>
                            )}
                            <span className="ex-preserve inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-slate-950/75 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 backdrop-blur-md">
                                <span className="vx-dot-pulse h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                {event.status === "PUBLISHED" ? `${event.availableSeats} left` : event.status}
                            </span>
                        </div>
                    </div>

                    {/* Bottom artwork overlay: Category Pill + Event Code */}
                    <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2">
                        <span
                            className={`ex-preserve rounded-full px-2.5 py-1 text-[11px] font-bold backdrop-blur-md ${
                                isDark ? `${cat.pillDark} bg-slate-950/70` : `${cat.pillLight}`
                            }`}
                        >
                            {cat.label}
                        </span>
                        <span className="font-mono text-[10.5px] font-bold tracking-wider text-slate-300/90">
                            {event.eventCode}
                        </span>
                    </div>
                </div>

                {/* Pass Body */}
                <div className="space-y-2.5 p-4 pb-3">
                    <div className={`flex items-center gap-1.5 text-[11px] font-semibold ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                        <Clock className="h-3.5 w-3.5" style={{ color: presetMeta.accentHex }} />
                        <span>{timeLabel}</span>
                        <span>•</span>
                        <span className="truncate">{event.organizerName}</span>
                    </div>

                    <h3
                        className={`line-clamp-2 min-h-[40px] text-[15px] font-extrabold leading-snug transition ${
                            isDark ? "text-white group-hover:text-slate-200" : "text-slate-900"
                        }`}
                    >
                        {event.title}
                    </h3>

                    <div className={`flex items-center gap-1.5 text-xs ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                        <MapPin className="h-3.5 w-3.5 shrink-0" style={{ color: presetMeta.accentHex }} />
                        <span className="line-clamp-1">
                            {event.venue.name}, {event.venue.city}
                        </span>
                    </div>

                    <div className="pt-1">
                        <div className={`mb-1 flex items-center justify-between text-[11px] font-semibold ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                            <span>Pass fill rate</span>
                            <span className={`font-bold ${isDark ? "text-slate-200" : "text-slate-800"}`}>
                                {sold}/{event.totalSeats} ({soldPercent}%)
                            </span>
                        </div>
                        <div className={`h-1.5 w-full overflow-hidden rounded-full ${isDark ? "bg-slate-800" : "bg-slate-100"}`}>
                            <div
                                className={`vx-progress-fill h-full rounded-full bg-gradient-to-r ${cat.bar}`}
                                style={{ width: `${soldPercent}%` }}
                            />
                        </div>
                    </div>
                </div>
            </div>

            {/* Perforated Ticket Stub Footer */}
            <div
                className={`ex-preserve border-t border-dashed px-4 py-3 ${
                    isDark ? "border-slate-700/80 bg-slate-950/45" : "border-slate-200 bg-slate-50/75"
                }`}
            >
                <div className="flex items-center justify-between gap-3">
                    <div>
                        <div className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? "text-slate-500" : "text-slate-400"}`}>
                            Pass Entry
                        </div>
                        <div className={`text-lg font-extrabold tracking-tight ${isDark ? cat.accentDark : cat.accentLight}`}>
                            {formatMoney(event.ticketPrice)}
                        </div>
                    </div>

                    {!actionSlot && (
                        <span
                            className={`ex-preserve inline-flex items-center gap-1 rounded-full bg-gradient-to-r ${presetMeta.ctaGradient} px-3.5 py-1.5 text-xs font-extrabold text-slate-950 shadow-sm transition group-hover:scale-105`}
                        >
                            <Ticket className="h-3.5 w-3.5" />
                            <span>Get Pass</span>
                            <ArrowUpRight className="h-3.5 w-3.5" />
                        </span>
                    )}
                </div>

                {actionSlot && <div className="mt-2.5">{actionSlot}</div>}
            </div>
        </article>
    );

    if (actionSlot) {
        return content;
    }

    return (
        <Link to={targetUrl} className="block h-full">
            {content}
        </Link>
    );
}
