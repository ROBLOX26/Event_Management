import { Download, Mail } from "lucide-react";
import { useEffect, useState } from "react";
import { ApiError, api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { AdminOverview, ContactItem } from "@/lib/types";
import { useToast } from "@/providers/toast-provider";

export function AdminReportsPage() {
    const [overview, setOverview] = useState<AdminOverview | null>(null);
    const [contacts, setContacts] = useState<ContactItem[]>([]);
    const { showToast } = useToast();

    useEffect(() => {
        api.admin.overview().then(setOverview);
        api.admin.listContacts().then(setContacts);
    }, []);

    const handleDownloadCsv = async () => {
        try {
            const csv = await api.admin.downloadCsvReport();
            const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "eventxpress-bookings-report.csv";
            a.click();
            URL.revokeObjectURL(url);
            showToast("Bookings CSV report downloaded.");
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Download failed", "error");
        }
    };

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#8A8FA8]">
                    Export financial/attendance CSV reports and review incoming contact messages.
                </p>
                <div className="flex gap-2.5">
                    <a
                        href="http://localhost:8080/portal/report"
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full bg-[#F3F2FA] px-4 py-2 text-xs font-bold text-[#262B5C]"
                    >
                        Java Worker Report
                    </a>
                    <button
                        onClick={handleDownloadCsv}
                        className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-pink-500/20"
                    >
                        <Download className="h-3.5 w-3.5" />
                        Download CSV Report
                    </button>
                </div>
            </div>

            {overview && (
                <div className="vx-stagger grid gap-4 sm:grid-cols-4">
                    <Box label="Total Revenue" value={formatMoney(overview.totalRevenue)} />
                    <Box label="Confirmed Seats" value={String(overview.confirmedSeats)} />
                    <Box label="Total Bookings" value={String(overview.totalBookings)} />
                    <Box label="Contact Inquiries" value={String(contacts.length)} />
                </div>
            )}

            <div className="vx-scale-in rounded-2xl border border-[#ECEAF6] bg-white p-5 shadow-[0_6px_22px_rgba(38,43,92,0.04)]">
                <div className="mb-4 flex items-center gap-2">
                    <Mail className="h-4 w-4 text-[#E255F2]" />
                    <h2 className="text-base font-extrabold text-[#1B1B3A]">Contact Form Inquiries</h2>
                </div>

                {contacts.length === 0 ? (
                    <p className="text-xs text-[#8A8FA8]">No contact inquiries yet.</p>
                ) : (
                    <div className="space-y-3">
                        {contacts.map((c) => (
                            <div key={c.id} className="rounded-xl border border-[#F2F1FA] bg-[#FCFCFF] p-4">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="text-xs font-bold text-[#1B1B3A]">
                                        {c.subject} <span className="font-normal text-[#8A8FA8]">— {c.fullName} ({c.email})</span>
                                    </div>
                                    <span className="rounded-full bg-[#FBE9FD] px-2.5 py-0.5 text-[10px] font-bold text-[#CD3CE0]">
                                        {c.status}
                                    </span>
                                </div>
                                <p className="mt-1.5 text-xs text-[#4E5273]">{c.message}</p>
                                <div className="mt-1.5 text-[10px] text-[#8A8FA8]">{formatDateTime(c.createdAt)}</div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

function Box({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-2xl border border-[#ECEAF6] bg-white p-4 shadow-[0_4px_16px_rgba(38,43,92,0.04)]">
            <div className="text-xs font-semibold text-[#8A8FA8]">{label}</div>
            <div className="mt-1 text-xl font-extrabold text-[#1B1B3A]">{value}</div>
        </div>
    );
}
