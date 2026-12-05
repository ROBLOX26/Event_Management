import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { BookingItem } from "@/lib/types";
import { useToast } from "@/providers/toast-provider";

export function BookingsPage() {
    const [bookings, setBookings] = useState<BookingItem[]>([]);
    const [loading, setLoading] = useState(true);
    const { showToast } = useToast();

    const load = () => {
        setLoading(true);
        api.listBookings().then(setBookings).finally(() => setLoading(false));
    };

    useEffect(() => {
        load();
    }, []);

    const handleCancel = async (id: number) => {
        try {
            await api.cancelBooking(id);
            showToast("Booking cancelled and seats released.");
            load();
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Could not cancel booking", "error");
        }
    };

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">My Bookings &amp; Passes</h1>
                <p className="text-sm text-slate-500">View your ticket passes or cancel confirmed reservations.</p>
            </div>

            {loading ? (
                <div className="text-sm text-slate-500">Loading bookings...</div>
            ) : bookings.length === 0 ? (
                <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                    You have not booked any events yet.
                </div>
            ) : (
                <div className="space-y-3">
                    {bookings.map((b) => (
                        <div key={b.id} className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="font-mono text-xs font-semibold text-sky-700">{b.bookingReference}</span>
                                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                        b.status === "CANCELLED"
                                            ? "bg-rose-50 text-rose-700"
                                            : b.status === "CHECKED_IN"
                                              ? "bg-emerald-50 text-emerald-700"
                                              : "bg-sky-50 text-sky-700"
                                    }`}>
                                        {b.status}
                                    </span>
                                </div>
                                <h2 className="mt-1 text-lg font-bold text-slate-900">{b.eventTitle}</h2>
                                <div className="text-xs text-slate-500">
                                    {b.venueName}, {b.venueCity} • {formatDateTime(b.eventStartTime)}
                                </div>
                                {b.attendeeNotes && <div className="mt-1 text-xs text-slate-600">Note: {b.attendeeNotes}</div>}
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="text-right">
                                    <div className="font-bold text-slate-900">{formatMoney(b.totalAmount)}</div>
                                    <div className="text-xs text-slate-500">{b.seatCount} seat(s) • {b.paymentChannel}</div>
                                </div>
                                {b.status === "CONFIRMED" && (
                                    <button
                                        onClick={() => handleCancel(b.id)}
                                        className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
