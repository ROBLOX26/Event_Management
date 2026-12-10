import { ArrowLeft, Calendar, MapPin, Sparkles, Star, UserCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { EventArtwork } from "@/components/event-artwork";
import { ApiError, api } from "@/lib/api";
import { estimateBookingTotal, formatDateTime, formatMoney } from "@/lib/format";
import type { EventItem, PaymentChannel, ReviewItem } from "@/lib/types";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/providers/toast-provider";

export function EventDetailPage() {
    const { id } = useParams();
    const { user } = useAuth();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const [event, setEvent] = useState<EventItem | null>(null);
    const [reviews, setReviews] = useState<ReviewItem[]>([]);
    const [seatCount, setSeatCount] = useState(1);
    const [paymentChannel, setPaymentChannel] = useState<PaymentChannel>("UPI");
    const [notes, setNotes] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState("");
    const [reviewSubmitting, setReviewSubmitting] = useState(false);

    const loadReviews = (eventId: number) => {
        api.listEventReviews(eventId).then(setReviews).catch(() => {});
    };

    useEffect(() => {
        if (id) {
            const numId = Number(id);
            api.getEvent(numId).then(setEvent);
            loadReviews(numId);
        }
    }, [id]);

    if (!event) return <div className="text-sm font-medium text-[#8B8FA8]">Loading event...</div>;

    const quote = estimateBookingTotal(event.category, event.ticketPrice, seatCount);
    const sold = Math.max(0, event.totalSeats - event.availableSeats);
    const soldPercent = event.totalSeats > 0 ? Math.min(100, Math.round((sold / event.totalSeats) * 100)) : 0;

    const handleBook = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            navigate("/login");
            return;
        }
        setSubmitting(true);
        try {
            const booking = await api.createBooking({
                eventId: event.id,
                seatCount,
                paymentChannel,
                attendeeNotes: notes || undefined,
            });
            showToast(`Booked ${booking.seatCount} seat(s)! Ref: ${booking.bookingReference}`);
            navigate("/tickets");
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Booking failed", "error");
        } finally {
            setSubmitting(false);
        }
    };

    const handleReviewSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!user) {
            navigate("/login");
            return;
        }
        setReviewSubmitting(true);
        try {
            await api.addEventReview(event.id, { rating, comment });
            setComment("");
            showToast("Thank you! Your review has been published.");
            loadReviews(event.id);
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Could not submit review", "error");
        } finally {
            setReviewSubmitting(false);
        }
    };

    return (
        <div className="space-y-6">
            <Link
                to={user ? "/events" : "/explore"}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#F3F2FA] px-3.5 py-1.5 text-xs font-bold text-[#252B61] transition hover:bg-[#EAE8F6]"
            >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Events
            </Link>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="space-y-5 lg:col-span-2">
                    <div className="space-y-5 rounded-2xl border border-[#EFEFF7] bg-white p-5 shadow-[0_6px_22px_rgba(37,43,97,0.04)] vx-scale-in">
                        <div className="relative h-56 w-full overflow-hidden rounded-2xl bg-[#F3F1FA]">
                            <EventArtwork category={event.category} seed={event.id} />
                            <div className="absolute inset-x-4 top-4 flex items-center justify-between">
                                <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#252B61] shadow-sm">
                                    {event.formatName}
                                </span>
                                <span className="rounded-full bg-white/95 px-3 py-1 font-mono text-xs font-bold text-[#EA47C8] shadow-sm">
                                    {event.eventCode}
                                </span>
                            </div>
                        </div>

                        <div>
                            <h2 className="text-2xl font-extrabold text-[#1C214C]">{event.title}</h2>
                            <p className="mt-2 text-sm leading-relaxed text-[#5B5E7D]">{event.description}</p>
                        </div>

                        <div className="grid gap-4 rounded-2xl bg-[#F8F7FC] p-4 text-sm sm:grid-cols-2">
                            <div className="flex items-start gap-2.5">
                                <Calendar className="mt-0.5 h-4 w-4 text-[#EA47C8]" />
                                <div>
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A9DB8]">Schedule</div>
                                    <div className="mt-0.5 font-bold text-[#1C214C]">{formatDateTime(event.startTime)}</div>
                                    <div className="text-xs text-[#8B8FA8]">Ends {formatDateTime(event.endTime)}</div>
                                </div>
                            </div>
                            <div className="flex items-start gap-2.5">
                                <MapPin className="mt-0.5 h-4 w-4 text-[#EA47C8]" />
                                <div>
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A9DB8]">Venue</div>
                                    <div className="mt-0.5 font-bold text-[#1C214C]">
                                        {event.venue.name}, {event.venue.city}
                                    </div>
                                    <div className="text-xs text-[#8B8FA8]">{event.venue.address}</div>
                                </div>
                            </div>
                            <div className="flex items-start gap-2.5">
                                <UserCheck className="mt-0.5 h-4 w-4 text-[#7C3AED]" />
                                <div>
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A9DB8]">Organizer</div>
                                    <div className="mt-0.5 font-bold text-[#1C214C]">{event.organizerName}</div>
                                </div>
                            </div>
                            <div>
                                <div className="text-[11px] font-bold uppercase tracking-wider text-[#9A9DB8]">Amenities</div>
                                <div className="mt-0.5 text-xs font-medium text-[#4D5275]">{event.venue.amenities}</div>
                            </div>
                        </div>

                        <div className="flex items-start gap-2.5 rounded-2xl border border-[#F3DDF5] bg-[#FDF4FC] p-4 text-xs font-semibold text-[#8A1F76]">
                            <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-[#EA47C8]" />
                            <div>
                                <strong>Format perks:</strong> {event.highlights}
                            </div>
                        </div>
                    </div>

                    {/* Attendee Reviews & Ratings */}
                    <div className="space-y-4 rounded-2xl border border-[#EFEFF7] bg-white p-5 shadow-[0_6px_22px_rgba(37,43,97,0.04)]">
                        <div className="flex items-center justify-between">
                            <h3 className="text-base font-extrabold text-[#1C214C]">
                                Attendee Reviews ({reviews.length})
                            </h3>
                        </div>

                        {reviews.length === 0 ? (
                            <p className="text-xs text-[#8B8FA8]">No reviews yet. Be the first to rate this event!</p>
                        ) : (
                            <div className="space-y-3">
                                {reviews.map((r) => (
                                    <div key={r.id} className="rounded-xl border border-[#F2F1FA] bg-[#FCFCFF] p-3.5">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-bold text-[#1C214C]">{r.userName}</span>
                                            <span className="inline-flex items-center gap-1 rounded-full bg-[#FBE9FD] px-2.5 py-0.5 text-[11px] font-bold text-[#CD3CE0]">
                                                <Star className="h-3 w-3 fill-[#EA47C8] text-[#EA47C8]" />
                                                {r.rating}/5
                                            </span>
                                        </div>
                                        <p className="mt-1.5 text-xs text-[#4D5275]">{r.comment}</p>
                                    </div>
                                ))}
                            </div>
                        )}

                        {user && (
                            <form onSubmit={handleReviewSubmit} className="space-y-3 border-t border-[#F2F1FA] pt-4">
                                <div className="flex flex-wrap items-center gap-3">
                                    <label className="text-xs font-bold text-[#3B3F6B]">Your Rating:</label>
                                    <select
                                        value={rating}
                                        onChange={(e) => setRating(Number(e.target.value))}
                                        className="rounded-full border border-[#EAE8F5] bg-[#F8F7FC] px-3 py-1.5 text-xs font-bold text-[#1C214C]"
                                    >
                                        <option value={5}>5 ★ — Outstanding</option>
                                        <option value={4}>4 ★ — Very Good</option>
                                        <option value={3}>3 ★ — Good</option>
                                        <option value={2}>2 ★ — Fair</option>
                                        <option value={1}>1 ★ — Needs Work</option>
                                    </select>
                                </div>
                                <div className="flex gap-2">
                                    <input
                                        required
                                        minLength={5}
                                        value={comment}
                                        onChange={(e) => setComment(e.target.value)}
                                        placeholder="Share your experience with this event..."
                                        className="flex-1 rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2 text-xs text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                                    />
                                    <button
                                        disabled={reviewSubmitting}
                                        className="rounded-full bg-[#262B5C] px-4 py-2 text-xs font-bold text-white hover:bg-[#1B1B3A]"
                                    >
                                        {reviewSubmitting ? "Posting..." : "Post Review"}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                </div>

                {/* Reservation & Sandbox Checkout Card */}
                <form
                    onSubmit={handleBook}
                    className="h-fit space-y-4 rounded-2xl border border-[#EFEFF7] bg-white p-6 shadow-[0_6px_22px_rgba(37,43,97,0.04)]"
                >
                    <div className="flex items-center justify-between">
                        <h3 className="text-lg font-extrabold text-[#1C214C]">Reserve Tickets</h3>
                        <span className="text-lg font-extrabold text-[#EA47C8]">{formatMoney(event.ticketPrice)}</span>
                    </div>

                    <div>
                        <div className="mb-1.5 flex justify-between text-xs font-semibold text-[#8B8FA8]">
                            <span>{event.availableSeats} seats left</span>
                            <span className="text-[#1C214C]">{soldPercent}% filled</span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[#EFEFF8]">
                            <div
                                className="vx-progress-fill h-full rounded-full bg-gradient-to-r from-[#EA47C8] to-[#B76AF8]"
                                style={{ width: `${soldPercent}%` }}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Number of seats</label>
                        <input
                            type="number"
                            min={1}
                            max={Math.min(20, event.availableSeats)}
                            value={seatCount}
                            onChange={(e) => setSeatCount(Math.max(1, Number(e.target.value)))}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm font-semibold text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Sandbox Payment Channel</label>
                        <select
                            value={paymentChannel}
                            onChange={(e) => setPaymentChannel(e.target.value as PaymentChannel)}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm font-semibold text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        >
                            <option value="UPI">UPI (Sandbox)</option>
                            <option value="CARD">Debit / Credit Card (Tokenized)</option>
                            <option value="NETBANKING">NetBanking (Sandbox)</option>
                            <option value="WALLET">EventXpress Wallet</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Attendee Notes (optional)</label>
                        <input
                            value={notes}
                            onChange={(e) => setNotes(e.target.value)}
                            placeholder="Team name, dietary preference..."
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>

                    <div className="rounded-2xl bg-[#F8F7FC] p-4">
                        <div className="flex items-center justify-between text-xs font-bold text-[#5B5E7D]">
                            <span>Estimated Total</span>
                            <span className="text-xl font-extrabold text-[#EA47C8]">
                                {formatMoney(quote.finalTotal)}
                            </span>
                        </div>
                        {quote.note && <div className="mt-1.5 text-[11px] font-semibold text-[#7C3AED]">{quote.note}</div>}
                    </div>

                    <button
                        disabled={submitting || event.availableSeats === 0}
                        className="w-full rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] py-3 text-xs font-bold text-white shadow-md shadow-pink-500/20 transition hover:opacity-95 disabled:opacity-50"
                    >
                        {!user
                            ? "Sign In to Book"
                            : event.availableSeats === 0
                              ? "Sold Out"
                              : submitting
                                ? "Processing..."
                                : "Confirm & Generate QR Pass"}
                    </button>
                </form>
            </div>
        </div>
    );
}
