import { Calendar, MapPin, Ticket } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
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
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#8B8FA8]">
                    View your ticket passes, payment details, or cancel confirmed reservations.
                </p>
                <Link
                    to="/events"
                    className="rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-pink-500/20"
                >
                    + Book Another Event
                </Link>
            </div>

            {loading ? (
                <div className="space-y-3">
                    {Array.from({ length: 3 }).map((_, i) => (
                        <div key={i} className="h-24 animate-pulse rounded-2xl border border-[#EFEFF7] bg-white" />
                    ))}
                </div>
            ) : bookings.length === 0 ? (
                <div className="rounded-2xl border border-[#EFEFF7] bg-white p-10 text-center">
                    <Ticket className="mx-auto h-8 w-8 text-[#C4BFE2]" />
                    <div className="mt-2 text-sm font-bold text-[#1C214C]">No bookings yet</div>
                    <p className="mt-1 text-xs text-[#8B8FA8]">Explore upcoming events to reserve your first pass.</p>
                </div>
            ) : (
                <div className="vx-stagger space-y-3.5">
                    {bookings.map((b) => (
                        <div
                            key={b.id}
                            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EFEFF7] bg-white p-5 shadow-[0_6px_22px_rgba(37,43,97,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#E5C9EE] hover:shadow-[0_12px_28px_rgba(226,85,242,0.10)]"
                        >
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-[#F5F4FB] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#252B61]">
                                        {b.bookingReference}
                                    </span>
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                            b.status === "CANCELLED"
                                                ? "bg-rose-50 text-rose-600"
                                                : b.status === "CHECKED_IN"
                                                  ? "bg-emerald-50 text-emerald-700"
                                                  : "bg-[#F3E8FF] text-[#7E22CE]"
                                        }`}
                                    >
                                        {b.status}
                                    </span>
                                </div>
                                <h2 className="mt-2 text-base font-extrabold text-[#1C214C]">{b.eventTitle}</h2>
                                <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-[#8B8FA8]">
                                    <span className="inline-flex items-center gap-1">
                                        <MapPin className="h-3.5 w-3.5 text-[#A4A7BF]" />
                                        {b.venueName}, {b.venueCity}
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                        <Calendar className="h-3.5 w-3.5 text-[#A4A7BF]" />
                                        {formatDateTime(b.eventStartTime)}
                                    </span>
                                </div>
                                {b.attendeeNotes && (
                                    <div className="mt-1.5 text-xs text-[#5B5E7D]">Note: {b.attendeeNotes}</div>
                                )}
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="text-right">
                                    <div className="text-lg font-extrabold text-[#EA47C8]">
                                        {formatMoney(b.totalAmount)}
                                    </div>
                                    <div className="text-xs font-medium text-[#8B8FA8]">
                                        {b.seatCount} seat(s) • {b.paymentChannel}
                                    </div>
                                </div>
                                {b.status !== "CANCELLED" && (
                                    <Link
                                        to="/tickets"
                                        className="rounded-full bg-[#FBE9FD] px-3.5 py-1.5 text-xs font-bold text-[#CD3CE0] transition hover:bg-[#F5D0FE]"
                                    >
                                        View QR Pass
                                    </Link>
                                )}
                                {b.status === "CONFIRMED" && (
                                    <button
                                        onClick={() => handleCancel(b.id)}
                                        className="rounded-full border border-rose-200 bg-rose-50 px-3.5 py-1.5 text-xs font-bold text-rose-600 transition hover:bg-rose-100"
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
