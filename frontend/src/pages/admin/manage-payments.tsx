import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { PaymentItem } from "@/lib/types";

export function ManagePaymentsPage() {
    const [payments, setPayments] = useState<PaymentItem[]>([]);

    useEffect(() => {
        api.admin.listPayments().then(setPayments);
    }, []);

    const totalCollected = payments
        .filter((p) => p.status === "SUCCESS")
        .reduce((acc, p) => acc + p.amount, 0);

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#8A8FA8]">
                    Platform-wide sandbox payment transactions and refunds.
                </p>
                <div className="rounded-full bg-[#FBE9FD] px-4 py-1.5 text-xs font-extrabold text-[#CD3CE0]">
                    Net Collected: {formatMoney(totalCollected)}
                </div>
            </div>

            <div className="vx-scale-in overflow-x-auto rounded-2xl border border-[#ECEAF6] bg-white shadow-[0_6px_22px_rgba(38,43,92,0.04)]">
                <table className="w-full text-left text-sm">
                    <thead className="border-b border-[#F2F1FA] bg-[#F8F7FC] text-xs font-bold text-[#4E5273]">
                        <tr>
                            <th className="p-3.5">Tx Ref</th>
                            <th className="p-3.5">Attendee</th>
                            <th className="p-3.5">Event</th>
                            <th className="p-3.5">Channel</th>
                            <th className="p-3.5">Mode</th>
                            <th className="p-3.5">Amount</th>
                            <th className="p-3.5">Status</th>
                            <th className="p-3.5">Paid At</th>
                        </tr>
                    </thead>
                    <tbody>
                        {payments.map((p) => (
                            <tr key={p.id} className="border-b border-[#F4F3FA] hover:bg-[#FCFBFF]">
                                <td className="p-3.5 font-mono text-xs font-bold text-[#262B5C]">{p.transactionRef}</td>
                                <td className="p-3.5 font-semibold text-[#1B1B3A]">{p.attendeeName}</td>
                                <td className="p-3.5 text-xs text-[#4E5273]">{p.eventTitle}</td>
                                <td className="p-3.5 text-xs font-semibold text-[#4E5273]">{p.channel}</td>
                                <td className="p-3.5 text-xs text-[#8A8FA8]">{p.gatewayMode}</td>
                                <td className="p-3.5 font-extrabold text-[#E255F2]">{formatMoney(p.amount)}</td>
                                <td className="p-3.5">
                                    <span
                                        className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                            p.status === "REFUNDED"
                                                ? "bg-amber-50 text-amber-700"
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
        </div>
    );
}
