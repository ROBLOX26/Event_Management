import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ApiError, api } from "@/lib/api";
import { estimateBookingTotal, formatDateTime, formatMoney } from "@/lib/format";
import type { EventItem, PaymentChannel } from "@/lib/types";
import { useToast } from "@/providers/toast-provider";

export function EventDetailPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [event, setEvent] = useState<EventItem | null>(null);
    const [seatCount, setSeatCount] = useState(1);
    const [paymentChannel, setPaymentChannel] = useState<PaymentChannel>("UPI");
    const [notes, setNotes] = useState("");
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (id) api.getEvent(Number(id)).then(setEvent);
    }, [id]);

    if (!event) return <div className="text-sm text-slate-500">Loading event...</div>;

    const quote = estimateBookingTotal(event.category, event.ticketPrice, seatCount);

    const handleBook = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            const booking = await api.createBooking({
                eventId: event.id,
                seatCount,
                paymentChannel,
                attendeeNotes: notes || undefined,
            });
            showToast(`Booked ${booking.seatCount} seat(s)! Ref: ${booking.bookingReference}`);
            navigate("/bookings");
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Booking failed", "error");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="grid gap-6 lg:grid-cols-3">
            <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-6 lg:col-span-2">
                <div className="flex items-center gap-2">
                    <span className="rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">{event.formatName}</span>
                    <span className="font-mono text-xs text-slate-400">{event.eventCode}</span>
                </div>
                <h1 className="text-2xl font-bold text-slate-900">{event.title}</h1>
                <p className="text-sm leading-relaxed text-slate-600">{event.description}</p>

                <div className="grid gap-4 rounded-xl bg-slate-50 p-4 text-sm sm:grid-cols-2">
                    <div>
                        <div className="text-xs font-semibold uppercase text-slate-400">Schedule</div>
                        <div className="mt-1 font-medium text-slate-800">{formatDateTime(event.startTime)}</div>
                        <div className="text-xs text-slate-500">Ends {formatDateTime(event.endTime)}</div>
                    </div>
                    <div>
                        <div className="text-xs font-semibold uppercase text-slate-400">Venue</div>
                        <div className="mt-1 font-medium text-slate-800">{event.venue.name}, {event.venue.city}</div>
                        <div className="text-xs text-slate-500">{event.venue.address}</div>
                    </div>
                    <div>
                        <div className="text-xs font-semibold uppercase text-slate-400">Organizer</div>
                        <div className="mt-1 font-medium text-slate-800">{event.organizerName}</div>
                    </div>
                    <div>
                        <div className="text-xs font-semibold uppercase text-slate-400">Amenities</div>
                        <div className="mt-1 text-slate-700">{event.venue.amenities}</div>
                    </div>
                </div>

                <div className="rounded-lg border border-sky-100 bg-sky-50 p-3 text-sm text-sky-900">
                    <strong>Format perks:</strong> {event.highlights}
                </div>
            </div>

            <form onSubmit={handleBook} className="h-fit space-y-4 rounded-xl border border-slate-200 bg-white p-6">
                <h2 className="text-lg font-bold text-slate-900">Reserve Tickets</h2>
                <div className="text-sm text-slate-500">
                    Base price: <strong className="text-slate-900">{formatMoney(event.ticketPrice)}</strong> / seat
                    <div>{event.availableSeats} of {event.totalSeats} seats available</div>
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Number of seats</label>
                    <input
                        type="number"
                        min={1}
                        max={Math.min(20, event.availableSeats)}
                        value={seatCount}
                        onChange={(e) => setSeatCount(Math.max(1, Number(e.target.value)))}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Payment Channel</label>
                    <select
                        value={paymentChannel}
                        onChange={(e) => setPaymentChannel(e.target.value as PaymentChannel)}
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    >
                        <option value="UPI">UPI</option>
                        <option value="CARD">Debit / Credit Card</option>
                        <option value="NETBANKING">NetBanking</option>
                        <option value="WALLET">EventXpress Wallet</option>
                    </select>
                </div>

                <div>
                    <label className="mb-1 block text-sm font-medium text-slate-700">Attendee Notes (optional)</label>
                    <input
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Team name, dietary preference..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                    />
                </div>

                <div className="rounded-lg bg-slate-50 p-3 text-sm">
                    <div className="flex justify-between">
                        <span>Estimated Total</span>
                        <span className="text-lg font-bold text-slate-900">{formatMoney(quote.finalTotal)}</span>
                    </div>
                    {quote.note && <div className="mt-1 text-xs text-sky-700">{quote.note}</div>}
                </div>

                <button
                    disabled={submitting || event.availableSeats === 0}
                    className="w-full rounded-lg bg-sky-600 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
                >
                    {event.availableSeats === 0 ? "Sold Out" : submitting ? "Booking..." : "Confirm Booking"}
                </button>
            </form>
        </div>
    );
}
