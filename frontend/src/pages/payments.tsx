import { CreditCard, ShieldCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { PaymentItem } from "@/lib/types";

export function PaymentsPage() {
    const [payments, setPayments] = useState<PaymentItem[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.listPayments().then(setPayments).finally(() => setLoading(false));
    }, []);

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#8A8FA8]">
                    Sandbox payment receipts and refund records. Raw card details are never stored.
                </p>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-[11px] font-bold text-emerald-700">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Tokenized Sandbox Mode
                </span>
            </div>

            {loading ? (
                <div className="h-48 animate-pulse rounded-2xl border border-[#ECEAF6] bg-white" />
            ) : payments.length === 0 ? (
                <div className="rounded-2xl border border-[#ECEAF6] bg-white p-10 text-center">
                    <CreditCard className="mx-auto h-8 w-8 text-[#C4BFE2]" />
                    <div className="mt-2 text-sm font-bold text-[#1B1B3A]">No payment transactions yet</div>
                </div>
            ) : (
                <div className="vx-scale-in overflow-x-auto rounded-2xl border border-[#ECEAF6] bg-white shadow-[0_6px_22px_rgba(38,43,92,0.04)]">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-[#F2F1FA] bg-[#F8F7FC] text-xs font-bold text-[#4E5273]">
                            <tr>
                                <th className="p-3.5">Transaction Ref</th>
                                <th className="p-3.5">Booking</th>
                                <th className="p-3.5">Event</th>
                                <th className="p-3.5">Channel</th>
                                <th className="p-3.5">Account</th>
                                <th className="p-3.5">Amount</th>
                                <th className="p-3.5">Status</th>
                                <th className="p-3.5">Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {payments.map((p) => (
                                <tr key={p.id} className="border-b border-[#F4F3FA] hover:bg-[#FCFBFF]">
                                    <td className="p-3.5 font-mono text-xs font-bold text-[#262B5C]">{p.transactionRef}</td>
                                    <td className="p-3.5 font-mono text-xs text-[#8A8FA8]">{p.bookingReference}</td>
                                    <td className="p-3.5 font-semibold text-[#1B1B3A]">{p.eventTitle}</td>
                                    <td className="p-3.5 text-xs font-semibold text-[#4E5273]">{p.channel}</td>
                                    <td className="p-3.5 text-xs text-[#8A8FA8]">{p.maskedAccount}</td>
                                    <td className="p-3.5 font-extrabold text-[#E255F2]">{formatMoney(p.amount)}</td>
                                    <td className="p-3.5">
                                        <span
                                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                                p.status === "REFUNDED"
                                                    ? "bg-amber-50 text-amber-700"
                                                    : p.status === "FAILED"
                                                      ? "bg-rose-50 text-rose-600"
                                                      : "bg-emerald-50 text-emerald-700"
                                            }`}
                                        >
                                            {p.status}
                                        </span>
                                    </td>
                                    <td className="p-3.5 text-xs text-[#8A8FA8]">{formatDateTime(p.paidAt)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
}
