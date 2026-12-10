import { LayoutGrid, List, Plus, X } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { EventCard } from "@/components/event-card";
import { ApiError, api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { EventCategory, EventItem, EventStatus, Venue } from "@/lib/types";
import { useToast } from "@/providers/toast-provider";

export function ManageEventsPage() {
    const [events, setEvents] = useState<EventItem[]>([]);
    const [venues, setVenues] = useState<Venue[]>([]);
    const [showForm, setShowForm] = useState(false);
    const [viewMode, setViewMode] = useState<"GRID" | "TABLE">("GRID");
    const { showToast } = useToast();

    const [form, setForm] = useState({
        title: "",
        description: "",
        category: "CONFERENCE" as EventCategory,
        venueId: 1,
        startTime: "2026-10-15T10:00",
        endTime: "2026-10-15T17:00",
        totalSeats: 100,
        ticketPrice: 799,
        featured: true,
    });

    const load = () => {
        api.admin.listEvents().then(setEvents);
        api.listVenues().then((v) => {
            setVenues(v);
            if (v.length > 0) setForm((prev) => ({ ...prev, venueId: v[0].id }));
        });
    };

    useEffect(() => {
        load();
    }, []);

    const handleCreate = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            await api.admin.createEvent({
                ...form,
                startTime: `${form.startTime}:00`,
                endTime: `${form.endTime}:00`,
            });
            showToast("Event published!");
            setShowForm(false);
            load();
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Could not create event", "error");
        }
    };

    const setStatus = async (id: number, status: EventStatus) => {
        try {
            await api.admin.updateEventStatus(id, status);
            showToast(`Event marked ${status}`);
            load();
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Status update failed", "error");
        }
    };

    const removeEvent = async (id: number) => {
        try {
            await api.admin.deleteEvent(id);
            showToast("Event deleted.");
            load();
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Could not delete event", "error");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-xs font-medium text-[#8B8FA8]">
                        Create new events, track capacity fill, or update publication status.
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <div className="flex items-center rounded-full bg-[#F3F2FA] p-1">
                        <button
                            type="button"
                            onClick={() => setViewMode("GRID")}
                            aria-label="Card grid view"
                            className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                                viewMode === "GRID" ? "bg-[#252B61] text-white" : "text-[#6E7292]"
                            }`}
                        >
                            <LayoutGrid className="h-3.5 w-3.5" />
                        </button>
                        <button
                            type="button"
                            onClick={() => setViewMode("TABLE")}
                            aria-label="Table view"
                            className={`flex h-7 w-7 items-center justify-center rounded-full transition ${
                                viewMode === "TABLE" ? "bg-[#252B61] text-white" : "text-[#6E7292]"
                            }`}
                        >
                            <List className="h-3.5 w-3.5" />
                        </button>
                    </div>

                    <button
                        onClick={() => setShowForm((s) => !s)}
                        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] px-4 py-2 text-xs font-bold text-white shadow-md shadow-pink-500/20 transition hover:opacity-95"
                    >
                        {showForm ? <X className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                        <span>{showForm ? "Close Form" : "Create Event"}</span>
                    </button>
                </div>
            </div>

            {showForm && (
                <form
                    onSubmit={handleCreate}
                    className="vx-scale-in grid gap-4 rounded-2xl border border-[#EFEFF7] bg-white p-6 shadow-[0_8px_24px_rgba(37,43,97,0.05)] sm:grid-cols-2"
                >
                    <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Event Title</label>
                        <input
                            required
                            minLength={3}
                            value={form.title}
                            onChange={(e) => setForm({ ...form, title: e.target.value })}
                            placeholder="e.g., Cloud Native Builders Summit"
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>
                    <div className="sm:col-span-2">
                        <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Description</label>
                        <textarea
                            required
                            minLength={10}
                            value={form.description}
                            onChange={(e) => setForm({ ...form, description: e.target.value })}
                            rows={3}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Category</label>
                        <select
                            value={form.category}
                            onChange={(e) => setForm({ ...form, category: e.target.value as EventCategory })}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        >
                            <option value="CONFERENCE">CONFERENCE</option>
                            <option value="WORKSHOP">WORKSHOP</option>
                            <option value="CONCERT">CONCERT</option>
                            <option value="HACKATHON">HACKATHON</option>
                        </select>
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Venue</label>
                        <select
                            value={form.venueId}
                            onChange={(e) => setForm({ ...form, venueId: Number(e.target.value) })}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        >
                            {venues.map((v) => (
                                <option key={v.id} value={v.id}>
                                    {v.name} ({v.city}, cap {v.maxCapacity})
                                </option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Start</label>
                        <input
                            type="datetime-local"
                            value={form.startTime}
                            onChange={(e) => setForm({ ...form, startTime: e.target.value })}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">End</label>
                        <input
                            type="datetime-local"
                            value={form.endTime}
                            onChange={(e) => setForm({ ...form, endTime: e.target.value })}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Total Seats</label>
                        <input
                            type="number"
                            min={5}
                            value={form.totalSeats}
                            onChange={(e) => setForm({ ...form, totalSeats: Number(e.target.value) })}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Ticket Price (INR)</label>
                        <input
                            type="number"
                            min={0}
                            value={form.ticketPrice}
                            onChange={(e) => setForm({ ...form, ticketPrice: Number(e.target.value) })}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>
                    <div className="flex justify-end sm:col-span-2">
                        <button className="rounded-full bg-[#252B61] px-6 py-2.5 text-xs font-bold text-white transition hover:bg-[#1C214C]">
                            Publish Event
                        </button>
                    </div>
                </form>
            )}

            {viewMode === "GRID" ? (
                <div className="vx-stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                    {events.map((ev) => (
                        <EventCard
                            key={ev.id}
                            event={ev}
                            actionSlot={
                                <div className="flex items-center justify-between gap-2">
                                    <Link
                                        to={`/events/${ev.id}`}
                                        className="rounded-full bg-[#F3F2FA] px-3 py-1.5 text-[11px] font-bold text-[#252B61] transition hover:bg-[#EAE8F6]"
                                    >
                                        View
                                    </Link>
                                    <div className="flex items-center gap-1.5">
                                        {ev.status === "PUBLISHED" ? (
                                            <button
                                                onClick={() => setStatus(ev.id, "CANCELLED")}
                                                className="rounded-full bg-rose-50 px-3 py-1.5 text-[11px] font-bold text-rose-600 transition hover:bg-rose-100"
                                            >
                                                Cancel
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => setStatus(ev.id, "PUBLISHED")}
                                                className="rounded-full bg-[#FDF2FA] px-3 py-1.5 text-[11px] font-bold text-[#EA47C8] transition hover:bg-[#FCE7F3]"
                                            >
                                                Publish
                                            </button>
                                        )}
                                        <button
                                            onClick={() => removeEvent(ev.id)}
                                            className="rounded-full bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-600 transition hover:bg-slate-200"
                                        >
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            }
                        />
                    ))}
                </div>
            ) : (
                <div className="overflow-x-auto rounded-2xl border border-[#EFEFF7] bg-white shadow-[0_6px_22px_rgba(37,43,97,0.04)]">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-[#F2F1FA] bg-[#F8F7FC] text-xs font-bold text-[#5B5E7D]">
                            <tr>
                                <th className="p-3.5">Code</th>
                                <th className="p-3.5">Title</th>
                                <th className="p-3.5">Format</th>
                                <th className="p-3.5">Start</th>
                                <th className="p-3.5">Seats</th>
                                <th className="p-3.5">Price</th>
                                <th className="p-3.5">Status</th>
                                <th className="p-3.5">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                            {events.map((ev) => (
                                <tr key={ev.id} className="border-b border-[#F4F3FA] hover:bg-[#FCFBFF]">
                                    <td className="p-3.5 font-mono text-xs text-[#6E7292]">{ev.eventCode}</td>
                                    <td className="p-3.5 font-bold text-[#1C214C]">{ev.title}</td>
                                    <td className="p-3.5 text-xs text-[#5B5E7D]">{ev.formatName}</td>
                                    <td className="p-3.5 text-xs text-[#8B8FA8]">{formatDateTime(ev.startTime)}</td>
                                    <td className="p-3.5 text-xs font-semibold text-[#1C214C]">
                                        {ev.availableSeats}/{ev.totalSeats}
                                    </td>
                                    <td className="p-3.5 font-bold text-[#EA47C8]">{formatMoney(ev.ticketPrice)}</td>
                                    <td className="p-3.5">
                                        <span className="rounded-full bg-[#F3F2FA] px-2.5 py-1 text-[11px] font-bold text-[#3B3F6B]">
                                            {ev.status}
                                        </span>
                                    </td>
                                    <td className="p-3.5">
                                        {ev.status === "PUBLISHED" ? (
                                            <button
                                                onClick={() => setStatus(ev.id, "CANCELLED")}
                                                className="text-xs font-bold text-rose-600 hover:underline"
                                            >
                                                Cancel
                                            </button>
                                        ) : (
                                            <button
                                                onClick={() => setStatus(ev.id, "PUBLISHED")}
                                                className="text-xs font-bold text-[#EA47C8] hover:underline"
                                            >
                                                Publish
                                            </button>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
