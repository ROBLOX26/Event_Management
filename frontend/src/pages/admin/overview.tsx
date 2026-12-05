import { useEffect, useState } from "react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { AdminOverview } from "@/lib/types";

export function AdminOverviewPage() {
    const [data, setData] = useState<AdminOverview | null>(null);

    useEffect(() => {
        api.admin.overview().then(setData);
    }, []);

    if (!data) return <div className="text-sm text-slate-500">Loading organizer overview...</div>;

    const channelData = Object.entries(data.revenueByChannel).map(([channel, revenue]) => ({ channel, revenue }));
    const categoryData = Object.entries(data.bookingsByCategory).map(([category, seats]) => ({ category, seats }));

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold text-slate-900">Organizer &amp; Admin Console</h1>
                <p className="text-sm text-slate-500">Platform-wide ticket sales, venue capacity, and channel analytics.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <Card label="Total Revenue" value={formatMoney(data.totalRevenue)} />
                <Card label="Confirmed Seats" value={String(data.confirmedSeats)} />
                <Card label="Published Events" value={`${data.publishedEvents} / ${data.totalEvents}`} />
                <Card label="Registered Users" value={String(data.totalUsers)} />
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <h2 className="mb-4 text-base font-semibold">Revenue by Payment Channel</h2>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={channelData}>
                                <XAxis dataKey="channel" fontSize={12} />
                                <YAxis fontSize={12} />
                                <Tooltip formatter={(v) => formatMoney(Number(v))} />
                                <Bar dataKey="revenue" fill="#0284c7" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <h2 className="mb-4 text-base font-semibold">Seats Sold by Category</h2>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categoryData}>
                                <XAxis dataKey="category" fontSize={12} />
                                <YAxis fontSize={12} />
                                <Tooltip />
                                <Bar dataKey="seats" fill="#0d9488" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

function Card({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">{label}</div>
            <div className="mt-1 text-2xl font-bold text-slate-900">{value}</div>
        </div>
    );
}
