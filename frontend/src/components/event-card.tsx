import { MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { EventArtwork } from "@/components/event-artwork";
import { formatMoney } from "@/lib/format";
import type { EventItem } from "@/lib/types";

interface EventCardProps {
    event: EventItem;
    actionSlot?: React.ReactNode;
    to?: string;
}

const CATEGORY_LABELS: Record<string, string> = {
    CONFERENCE: "Conference",
    WORKSHOP: "Workshop",
    CONCERT: "Concert",
    HACKATHON: "Hackathon",
};

const CATEGORY_COLORS: Record<string, { pill: string; bar: string; price: string }> = {
    CONFERENCE: {
        pill: "bg-sky-50 text-sky-700",
        bar: "from-sky-500 to-indigo-500",
        price: "text-sky-600",
    },
    WORKSHOP: {
        pill: "bg-emerald-50 text-emerald-700",
        bar: "from-emerald-500 to-teal-400",
        price: "text-emerald-600",
    },
    CONCERT: {
        pill: "bg-rose-50 text-rose-700",
        bar: "from-rose-500 to-pink-500",
        price: "text-rose-600",
    },
    HACKATHON: {
        pill: "bg-amber-50 text-amber-700",
        bar: "from-amber-500 to-orange-500",
        price: "text-amber-600",
    },
};

const STATUS_META: Record<string, { label: string; dot: string; text: string }> = {
    PUBLISHED: { label: "Active", dot: "bg-emerald-500", text: "text-[#1C214C]" },
    DRAFT: { label: "Draft", dot: "bg-amber-400", text: "text-amber-800" },
    CANCELLED: { label: "Cancelled", dot: "bg-rose-500", text: "text-rose-700" },
    COMPLETED: { label: "Past", dot: "bg-slate-400", text: "text-slate-600" },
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
    return `${datePart} — ${timePart}`;
}

export function EventCard({ event, actionSlot, to }: EventCardProps) {
    const sold = Math.max(0, event.totalSeats - event.availableSeats);
    const soldPercent = event.totalSeats > 0 ? Math.min(100, Math.round((sold / event.totalSeats) * 100)) : 0;
    const statusMeta = STATUS_META[event.status] ?? STATUS_META.PUBLISHED;
    const categoryLabel = CATEGORY_LABELS[event.category] ?? event.formatName;
    const palette = CATEGORY_COLORS[event.category] ?? {
        pill: "bg-[#FBE9FD] text-[#CD3CE0]",
        bar: "from-[#EA47C8] to-[#B76AF8]",
        price: "text-[#EA47C8]",
    };
    const targetUrl = to ?? `/events/${event.id}`;

    const content = (
        <div className="group flex h-full flex-col justify-between rounded-2xl border border-[#EFEFF7] bg-white p-3.5 shadow-[0_6px_22px_rgba(37,43,97,0.04)] transition-all duration-300 ease-out hover:-translate-y-1.5 hover:border-[#DCD6F7] hover:shadow-[0_16px_34px_rgba(38,43,92,0.12)] active:scale-[0.99]">
            <div>
                <div className="relative h-40 w-full overflow-hidden rounded-xl bg-[#F3F1FA]">
                    <EventArtwork
                        category={event.category}
                        seed={event.id}
                        className="h-full w-full transition duration-500 ease-out group-hover:scale-105"
                    />
                    <div className="absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-2">
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold shadow-sm backdrop-blur-sm ${palette.pill}`}>
                            {categoryLabel}
                        </span>
                        <span className={`inline-flex items-center gap-1.5 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold shadow-sm backdrop-blur-sm ${statusMeta.text}`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${statusMeta.dot} ${event.status === "PUBLISHED" ? "vx-dot-pulse" : ""}`} />
                            {statusMeta.label}
                        </span>
                    </div>
                </div>

                <div className="px-0.5 pt-3">
                    <div className="text-[11px] font-medium text-[#8B8FA8]">
                        {formatVentixeDate(event.startTime)}
                    </div>
                    <h3 className="mt-1 line-clamp-1 text-[15px] font-bold text-[#1C214C] transition group-hover:text-[#6D28D9]">
                        {event.title}
                    </h3>
                    <div className="mt-1 flex items-center gap-1 text-xs text-[#8B8FA8]">
                        <MapPin className="h-3.5 w-3.5 shrink-0 text-[#A4A7BF]" />
                        <span className="line-clamp-1">
                            {event.venue.name}, {event.venue.city}
                        </span>
                    </div>
                </div>
            </div>

            <div className="mt-3.5 px-0.5">
                <div className="flex items-center justify-between gap-3">
                    <div className="flex flex-1 items-center gap-2">
                        <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EFEFF8]">
                            <div
                                className={`vx-progress-fill h-full rounded-full bg-gradient-to-r ${palette.bar}`}
                                style={{ width: `${soldPercent}%` }}
                            />
                        </div>
                        <span className="text-xs font-bold tabular-nums text-[#1C214C]">
                            {soldPercent}%
                        </span>
                    </div>
                    <div className={`text-base font-extrabold tracking-tight ${palette.price}`}>
                        {formatMoney(event.ticketPrice)}
                    </div>
                </div>
                {actionSlot && <div className="mt-3 border-t border-[#F3F2FA] pt-2.5">{actionSlot}</div>}
            </div>
        </div>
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
