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
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Notifications</h1>
                    <p className="text-sm text-slate-500">Booking confirmations, pass check-ins, and updates.</p>
                </div>
                <button
                    onClick={() => api.markAllNotificationsRead().then(load)}
                    className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium hover:bg-slate-50"
                >
                    Mark all read
                </button>
            </div>

            <div className="space-y-3">
                {items.map((n) => (
                    <div
                        key={n.id}
                        className={`flex items-start justify-between gap-4 rounded-xl border p-4 ${
                            n.readFlag ? "border-slate-200 bg-white" : "border-sky-200 bg-sky-50/40"
                        }`}
                    >
                        <div>
                            <div className="font-semibold text-slate-900">{n.title}</div>
                            <p className="mt-0.5 text-sm text-slate-600">{n.message}</p>
                            <div className="mt-1 text-xs text-slate-400">{formatDateTime(n.createdAt)}</div>
                        </div>
                        {!n.readFlag && (
                            <button
                                onClick={() => api.markNotificationRead(n.id).then(load)}
                                className="text-xs font-semibold text-sky-600 hover:underline"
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
