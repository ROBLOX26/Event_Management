import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { EventCategory, EventItem } from "@/lib/types";

const CATEGORIES: Array<{ label: string; value: EventCategory | "" }> = [
    { label: "All Categories", value: "" },
    { label: "Conferences", value: "CONFERENCE" },
    { label: "Workshops", value: "WORKSHOP" },
    { label: "Concerts", value: "CONCERT" },
    { label: "Hackathons", value: "HACKATHON" },
];

export function EventsPage() {
    const [events, setEvents] = useState<EventItem[]>([]);
    const [category, setCategory] = useState<EventCategory | "">("");
    const [query, setQuery] = useState("");
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        setLoading(true);
        api.listEvents(category, query)
            .then(setEvents)
            .finally(() => setLoading(false));
    }, [category, query]);

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Explore Events</h1>
                <p className="text-sm text-slate-500">Filter by format or search by title, city, or event code.</p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
                <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search events or cities..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm sm:w-72"
                />
                <div className="flex flex-wrap gap-2">
                    {CATEGORIES.map((c) => (
                        <button
                            key={c.label}
                            onClick={() => setCategory(c.value)}
                            className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                                category === c.value
                                    ? "bg-sky-600 text-white"
                                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                            }`}
                        >
                            {c.label}
                        </button>
                    ))}
                </div>
            </div>

            {loading ? (
                <div className="text-sm text-slate-500">Loading events...</div>
            ) : events.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                    No matching events found.
                </div>
            ) : (
                <div className="grid gap-5 md:grid-cols-2">
                    {events.map((ev) => (
                        <div key={ev.id} className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5">
                            <div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="rounded-full bg-sky-50 px-2.5 py-0.5 text-xs font-semibold text-sky-700">
                                        {ev.formatName}
                                    </span>
                                    <span className="font-mono text-xs text-slate-400">{ev.eventCode}</span>
                                </div>
                                <h2 className="mt-2 text-lg font-bold text-slate-900">{ev.title}</h2>
                                <p className="mt-1 line-clamp-2 text-sm text-slate-600">{ev.description}</p>
                                <div className="mt-3 text-xs text-slate-500">
                                    <div>{ev.venue.name}, {ev.venue.city}</div>
                                    <div>{formatDateTime(ev.startTime)}</div>
                                </div>
                                <div className="mt-2 rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-600">
                                    {ev.highlights}
                                </div>
                            </div>

                            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3">
                                <div>
                                    <div className="text-lg font-bold text-slate-900">{formatMoney(ev.ticketPrice)}</div>
                                    <div className="text-xs text-slate-500">{ev.availableSeats} / {ev.totalSeats} seats left</div>
                                </div>
                                <Link
                                    to={`/events/${ev.id}`}
                                    className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700"
                                >
                                    Book Seats
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
