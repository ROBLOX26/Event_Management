import { Bell, CheckCheck } from "lucide-react";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { formatDateTime } from "@/lib/format";
import type { NotificationItem } from "@/lib/types";

export function NotificationsPage() {
    const [items, setItems] = useState<NotificationItem[]>([]);

    const load = () => {
        api.listNotifications().then(setItems);
    };

    useEffect(() => {
        load();
    }, []);

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-xs font-medium text-[#8B8FA8]">
                    Booking confirmations, pass check-ins, and account updates.
                </p>
                <button
                    onClick={() => api.markAllNotificationsRead().then(load)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#252B61] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#1C214C]"
                >
                    <CheckCheck className="h-3.5 w-3.5" />
                    Mark all read
                </button>
            </div>

            <div className="vx-stagger space-y-3">
                {items.map((n) => (
                    <div
                        key={n.id}
                        className={`flex items-start justify-between gap-4 rounded-2xl border p-4 shadow-[0_4px_16px_rgba(37,43,97,0.03)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_10px_24px_rgba(38,43,92,0.08)] ${
                            n.readFlag
                                ? "border-[#EFEFF7] bg-white"
                                : "border-[#F1D5F4] bg-[#FDF7FE]"
                        }`}
                    >
                        <div className="flex items-start gap-3">
                            <div
                                className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl ${
                                    n.readFlag ? "bg-[#F3F2FA] text-[#6E7292]" : "vx-dot-pulse bg-[#EA47C8] text-white"
                                }`}
                            >
                                <Bell className="h-4 w-4" />
                            </div>
                            <div>
                                <div className="text-sm font-bold text-[#1C214C]">{n.title}</div>
                                <p className="mt-0.5 text-xs leading-relaxed text-[#5B5E7D]">{n.message}</p>
                                <div className="mt-1.5 text-[11px] font-medium text-[#9A9DB8]">
                                    {formatDateTime(n.createdAt)}
                                </div>
                            </div>
                        </div>
                        {!n.readFlag && (
                            <button
                                onClick={() => api.markNotificationRead(n.id).then(load)}
                                className="shrink-0 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#EA47C8] shadow-xs hover:bg-[#FCE7F3]"
                            >
                                Mark read
                            </button>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
