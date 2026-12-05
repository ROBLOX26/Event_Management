import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { EventCategory, EventItem, EventStatus, Venue } from "@/lib/types";
import { useToast } from "@/providers/toast-provider";

export function ManageEventsPage() {
    const [events, setEvents] = useState<EventItem[]>([]);
    const [venues, setVenues] = useState<Venue[]>([]);
    const [showForm, setShowForm] = useState(false);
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

    return (
        <div className="space-y-5">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Manage Events</h1>
                    <p className="text-sm text-slate-500">Create new events or change publication status.</p>
                </div>
                <button onClick={() => setShowForm((s) => !s)} className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700">
                    {showForm ? "Close Form" : "+ Create Event"}
                </button>
            </div>

            {showForm && (
                <form onSubmit={handleCreate} className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2">
                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-semibold text-slate-600">Title</label>
                        <input required minLength={3} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                    <div className="sm:col-span-2">
                        <label className="mb-1 block text-xs font-semibold text-slate-600">Description</label>
                        <textarea required minLength={10} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" rows={3} />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600">Category</label>
                        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value as EventCategory })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                            <option value="CONFERENCE">CONFERENCE</option>
                            <option value="WORKSHOP">WORKSHOP</option>
                            <option value="CONCERT">CONCERT</option>
                            <option value="HACKATHON">HACKATHON</option>
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600">Venue</label>
                        <select value={form.venueId} onChange={(e) => setForm({ ...form, venueId: Number(e.target.value) })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
                            {venues.map((v) => (
                                <option key={v.id} value={v.id}>{v.name} ({v.city}, cap {v.maxCapacity})</option>
                            ))}
                        </select>
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600">Start</label>
                        <input type="datetime-local" value={form.startTime} onChange={(e) => setForm({ ...form, startTime: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600">End</label>
                        <input type="datetime-local" value={form.endTime} onChange={(e) => setForm({ ...form, endTime: e.target.value })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600">Total Seats</label>
                        <input type="number" min={5} value={form.totalSeats} onChange={(e) => setForm({ ...form, totalSeats: Number(e.target.value) })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-slate-600">Ticket Price (INR)</label>
                        <input type="number" min={0} value={form.ticketPrice} onChange={(e) => setForm({ ...form, ticketPrice: Number(e.target.value) })} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
                    </div>
                    <div className="sm:col-span-2 flex justify-end">
                        <button className="rounded-lg bg-sky-600 px-5 py-2 text-sm font-semibold text-white">Publish Event</button>
                    </div>
                </form>
            )}

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                            <th className="p-3">Code</th>
                            <th className="p-3">Title</th>
                            <th className="p-3">Format</th>
                            <th className="p-3">Start</th>
                            <th className="p-3">Seats</th>
                            <th className="p-3">Price</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {events.map((ev) => (
                            <tr key={ev.id} className="border-b border-slate-100">
                                <td className="p-3 font-mono text-xs">{ev.eventCode}</td>
                                <td className="p-3 font-medium">{ev.title}</td>
                                <td className="p-3">{ev.formatName}</td>
                                <td className="p-3 text-xs text-slate-500">{formatDateTime(ev.startTime)}</td>
                                <td className="p-3">{ev.availableSeats}/{ev.totalSeats}</td>
                                <td className="p-3">{formatMoney(ev.ticketPrice)}</td>
                                <td className="p-3"><span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold">{ev.status}</span></td>
                                <td className="p-3">
                                    {ev.status === "PUBLISHED" ? (
                                        <button onClick={() => setStatus(ev.id, "CANCELLED")} className="text-xs font-semibold text-rose-600 hover:underline">Cancel</button>
                                    ) : (
                                        <button onClick={() => setStatus(ev.id, "PUBLISHED")} className="text-xs font-semibold text-sky-600 hover:underline">Publish</button>
                                    )}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
