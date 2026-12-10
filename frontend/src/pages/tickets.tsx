import { Calendar, MapPin, Printer, QrCode } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { TicketItem } from "@/lib/types";

export function TicketsPage() {
    const [tickets, setTickets] = useState<TicketItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.listTickets().then(setTickets).finally(() => setLoading(false));
    }, []);

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#8A8FA8]">
                    Present your unique QR ticket at the venue gate for instant staff verification.
                </p>
                <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#262B5C] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1B1B3A]"
                >
                    <Printer className="h-3.5 w-3.5" />
                    Print Passes
                </button>
            </div>

            {loading ? (
                <div className="grid gap-5 md:grid-cols-2">
                    {Array.from({ length: 2 }).map((_, i) => (
                        <div key={i} className="h-52 animate-pulse rounded-2xl border border-[#ECEAF6] bg-white" />
                    ))}
                </div>
            ) : tickets.length === 0 ? (
                <div className="rounded-2xl border border-[#ECEAF6] bg-white p-10 text-center">
                    <QrCode className="mx-auto h-9 w-9 text-[#C4BFE2]" />
                    <div className="mt-2 text-sm font-bold text-[#1B1B3A]">No digital tickets yet</div>
                    <p className="mt-1 text-xs text-[#8A8FA8]">Book an event to generate your QR-coded pass.</p>
                    <Link
                        to="/events"
                        className="mt-4 inline-block rounded-full bg-[#E255F2] px-5 py-2 text-xs font-bold text-white"
                    >
                        Explore Events
                    </Link>
                </div>
            ) : (
                <div className="vx-stagger grid gap-5 lg:grid-cols-2">
                    {tickets.map((t) => (
                        <div
                            key={t.id}
                            className="flex flex-col justify-between gap-5 rounded-2xl border border-[#ECEAF6] bg-white p-5 shadow-[0_6px_22px_rgba(38,43,92,0.05)] transition duration-300 hover:-translate-y-1 hover:border-[#E5C9EE] hover:shadow-[0_14px_30px_rgba(226,85,242,0.12)] sm:flex-row sm:items-center"
                        >
                            <div className="min-w-0 flex-1">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="rounded-full bg-[#FBE9FD] px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#CD3CE0]">
                                        {t.ticketCode}
                                    </span>
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                            t.status === "CANCELLED"
                                                ? "bg-rose-50 text-rose-600"
                                                : t.status === "USED"
                                                  ? "bg-emerald-50 text-emerald-700"
                                                  : "bg-[#F3E8FF] text-[#7E22CE]"
                                        }`}
                                    >
                                        {t.status}
                                    </span>
                                </div>

                                <h2 className="mt-2 truncate text-base font-extrabold text-[#1B1B3A]">
                                    {t.eventTitle}
                                </h2>

                                <div className="mt-1.5 space-y-1 text-xs text-[#4E5273]">
                                    <div className="flex items-center gap-1.5">
                                        <MapPin className="h-3.5 w-3.5 text-[#8A8FA8]" />
                                        <span>{t.venueName}, {t.venueCity}</span>
                                    </div>
                                    <div className="flex items-center gap-1.5">
                                        <Calendar className="h-3.5 w-3.5 text-[#8A8FA8]" />
                                        <span>{formatDateTime(t.eventStartTime)}</span>
                                    </div>
                                </div>

                                <div className="mt-3 flex flex-wrap gap-3 text-[11px] font-semibold text-[#8A8FA8]">
                                    <span>Holder: <strong className="text-[#1B1B3A]">{t.holderName}</strong></span>
                                    <span>Seats: <strong className="text-[#1B1B3A]">{t.seatNumber}</strong></span>
                                    <span>Ref: <strong className="text-[#1B1B3A]">{t.bookingReference}</strong></span>
                                </div>
                            </div>

                            <div className="flex shrink-0 flex-col items-center rounded-2xl border border-[#ECEAF6] bg-[#FBFBFF] p-3">
                                <QRCodeSVG
                                    value={t.qrPayload}
                                    size={112}
                                    fgColor="#1B1B3A"
                                    bgColor="#FBFBFF"
                                    level="M"
                                />
                                <span className="mt-2 font-mono text-[10px] font-semibold text-[#8A8FA8]">
                                    SCAN AT ENTRY
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
