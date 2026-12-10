import { CheckCircle2, QrCode } from "lucide-react";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { BookingItem } from "@/lib/types";
import { useToast } from "@/providers/toast-provider";

export function ManageBookingsPage() {
    const [bookings, setBookings] = useState<BookingItem[]>([]);
    const [qrInput, setQrInput] = useState("");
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

    const handleScan = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!qrInput.trim()) return;
        try {
            const res = await api.admin.scanCheckIn(qrInput.trim());
            showToast(res.message, res.accessGranted ? "success" : "error");
            setQrInput("");
            load();
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "QR scan failed", "error");
        }
    };

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#ECEAF6] bg-white p-4 shadow-[0_4px_18px_rgba(38,43,92,0.04)]">
                <div>
                    <div className="text-xs font-bold text-[#1B1B3A]">Quick QR / Pass Check-In</div>
                    <p className="text-[11px] text-[#8A8FA8]">Paste a QR payload, ticket code (TKT-*), or booking reference (BKG-*).</p>
                </div>
                <form onSubmit={handleScan} className="flex flex-1 gap-2 sm:max-w-md">
                    <input
                        value={qrInput}
                        onChange={(e) => setQrInput(e.target.value)}
                        placeholder="e.g., TKT-DEMO1001 or BKG-DEMO1001"
                        className="flex-1 rounded-full border border-[#ECEAF6] bg-[#F6F5FB] px-4 py-2 text-xs text-[#1B1B3A] focus:border-[#E255F2] focus:bg-white focus:outline-none"
                    />
                    <button className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] px-4 py-2 text-xs font-bold text-white">
                        <QrCode className="h-3.5 w-3.5" />
                        Verify Pass
                    </button>
                </form>
            </div>

            <div className="vx-scale-in overflow-x-auto rounded-2xl border border-[#EFEFF7] bg-white shadow-[0_6px_22px_rgba(37,43,97,0.04)]">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#F2F1FA] bg-[#F8F7FC] text-xs font-bold text-[#5B5E7D]">
                        <tr>
                            <th className="p-3.5">Ref</th>
                            <th className="p-3.5">Attendee</th>
                            <th className="p-3.5">Event</th>
                            <th className="p-3.5">Seats</th>
                            <th className="p-3.5">Total</th>
                            <th className="p-3.5">Booked</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5">Action</th>
                        </tr>
                    </thead>
                    <tbody>
                        {bookings.map((b) => (
                            <tr key={b.id} className="border-b border-[#F4F3FA] hover:bg-[#FCFBFF]">
                                <td className="p-3.5 font-mono text-xs font-semibold text-[#5B5E7D]">
                                    {b.bookingReference}
                                </td>
                                <td className="p-3.5">
                                    <div className="font-bold text-[#1C214C]">{b.attendeeName}</div>
                                    <div className="text-xs text-[#8B8FA8]">{b.attendeeEmail}</div>
                                </td>
                                <td className="p-3.5 font-medium text-[#3B3F6B]">{b.eventTitle}</td>
                                <td className="p-3.5 font-semibold text-[#1C214C]">{b.seatCount}</td>
                                <td className="p-3.5 font-bold text-[#EA47C8]">{formatMoney(b.totalAmount)}</td>
                                <td className="p-3.5 text-xs text-[#8B8FA8]">{formatDateTime(b.createdAt)}</td>
                                <td className="p-3.5">
                                    <span
                                        className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
                                            b.status === "CANCELLED"
                                                ? "bg-rose-50 text-rose-600"
                                                : b.status === "CHECKED_IN"
                                                  ? "bg-emerald-50 text-emerald-700"
                                                  : "bg-[#F3E8FF] text-[#7E22CE]"
                                        }`}
                                    >
                                        {b.status}
                                    </span>
                                </td>
                                <td className="p-3.5">
                                    {b.status === "CONFIRMED" && (
                                        <button
                                            onClick={() => checkIn(b.id)}
                                            className="inline-flex items-center gap-1 rounded-full bg-[#252B61] px-3 py-1.5 text-[11px] font-bold text-white transition hover:bg-[#1C214C]"
                                        >
                                            <CheckCircle2 className="h-3.5 w-3.5" />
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
