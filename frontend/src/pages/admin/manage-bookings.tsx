import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { BookingItem } from "@/lib/types";
import { useToast } from "@/providers/toast-provider";

export function ManageBookingsPage() {
    const [bookings, setBookings] = useState<BookingItem[]>([]);
    const { showToast } = useToast();

    const load = () => {
        api.admin.listBookings().then(setBookings);
    };

    useEffect(() => {
        load();
    }, []);

    const checkIn = async (id: number) => {
        try {
            await api.admin.checkInBooking(id);
            showToast("Attendee checked in.");
            load();
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Check-in failed", "error");
        }
    };

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Bookings &amp; Venue Check-In</h1>
                <p className="text-sm text-slate-500">Verify attendee passes and mark check-ins at event entry.</p>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-slate-200 bg-slate-50 text-slate-600">
                        <tr>
                            <th className="p-3">Ref</th>
                            <th className="p-3">Attendee</th>
                            <th className="p-3">Event</th>
                            <th className="p-3">Seats</th>
                            <th className="p-3">Total</th>
                            <th className="p-3">Booked</th>
                            <th className="p-3">Status</th>
                            <th className="p-3">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map((b) => (
                            <tr key={b.id} className="border-b border-slate-100">
                                <td className="p-3 font-mono text-xs">{b.bookingReference}</td>
                                <td className="p-3">
                                    <div className="font-medium">{b.attendeeName}</div>
                                    <div className="text-xs text-slate-500">{b.attendeeEmail}</div>
                                </td>
                                <td className="p-3">{b.eventTitle}</td>
                                <td className="p-3">{b.seatCount}</td>
                                <td className="p-3">{formatMoney(b.totalAmount)}</td>
                                <td className="p-3 text-xs text-slate-500">{formatDateTime(b.createdAt)}</td>
                                <td className="p-3"><span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold">{b.status}</span></td>
                                <td className="p-3">
                                    {b.status === "CONFIRMED" && (
                                        <button onClick={() => checkIn(b.id)} className="rounded bg-emerald-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-emerald-700">
                                            Check In
                                        </button>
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
