import { MessageSquare, Star } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { ReviewItem } from "@/lib/types";

export function ReviewsPage() {
    const [reviews, setReviews] = useState<ReviewItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.myReviews().then(setReviews).finally(() => setLoading(false));
    }, []);

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#8A8FA8]">
                    Your ratings and feedback on attended events. Open any event to post a new review.
                </p>
                <Link
                    to="/events"
                    className="rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] px-4 py-2 text-xs font-bold text-white"
                >
                    Browse Events to Review
                </Link>
            </div>

            {loading ? (
                <div className="h-40 animate-pulse rounded-2xl border border-[#ECEAF6] bg-white" />
            ) : reviews.length === 0 ? (
                <div className="rounded-2xl border border-[#ECEAF6] bg-white p-10 text-center">
                    <MessageSquare className="mx-auto h-8 w-8 text-[#C4BFE2]" />
                    <div className="mt-2 text-sm font-bold text-[#1B1B3A]">No reviews submitted yet</div>
                    <p className="mt-1 text-xs text-[#8A8FA8]">Share your feedback on an event details page.</p>
                </div>
            ) : (
                <div className="vx-stagger grid gap-4 md:grid-cols-2">
                    {reviews.map((r) => (
                        <Link
                            key={r.id}
                            to={`/events/${r.eventId}`}
                            className="rounded-2xl border border-[#ECEAF6] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,92,0.04)] transition duration-200 hover:-translate-y-1 hover:border-[#E255F2] hover:shadow-[0_12px_26px_rgba(226,85,242,0.12)]"
                        >
                            <div className="flex items-center justify-between gap-2">
                                <h2 className="text-sm font-bold text-[#1B1B3A]">{r.eventTitle}</h2>
                                <span className="inline-flex items-center gap-1 rounded-full bg-[#FBE9FD] px-2.5 py-0.5 text-xs font-bold text-[#CD3CE0]">
                                    <Star className="h-3.5 w-3.5 fill-[#E255F2] text-[#E255F2]" />
                                    {r.rating}/5
                                </span>
                            </div>
                            <p className="mt-2 text-xs leading-relaxed text-[#4E5273]">{r.comment}</p>
                            <div className="mt-3 text-[11px] text-[#8A8FA8]">{formatDateTime(r.createdAt)}</div>
                        </Link>
                    ))}
                </div>
            )}
        </div>
    );
}
