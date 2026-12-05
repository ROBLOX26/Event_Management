import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { DashboardData } from "@/lib/types";

export function DashboardPage() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getDashboard().then(setData).finally(() => setLoading(false));
    }, []);

    if (loading) return <div className="text-sm text-slate-500">Loading dashboard...</div>;
    if (!data) return <div className="text-sm text-rose-600">Failed to load dashboard.</div>;

    const chartData = Object.entries(data.spendByCategory).map(([category, amount]) => ({ category, amount }));

    return (
        <div className="space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h1 className="text-2xl font-bold text-slate-900">Attendee Dashboard</h1>
                    <p className="text-sm text-slate-500">Overview of your passes, upcoming events, and category spending.</p>
                </div>
                <Link to="/events" className="rounded-lg bg-sky-600 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-700">
                    Browse Events
                </Link>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard label="Published Events" value={String(data.upcomingEventsCount)} />
                <StatCard label="Active Bookings" value={String(data.myActiveBookingsCount)} />
                <StatCard label="Total Tickets" value={String(data.totalTicketsBooked)} />
                <StatCard label="Total Spent" value={formatMoney(data.totalSpent)} />
            </div>

            <div className="grid gap-6 lg:grid-cols-3">
                <div className="rounded-xl border border-slate-200 bg-white p-5 lg:col-span-2">
                    <h2 className="mb-4 text-base font-semibold text-slate-900">Spend by Event Category</h2>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={chartData}>
                                <XAxis dataKey="category" fontSize={12} />
                                <YAxis fontSize={12} />
                                <Tooltip formatter={(v) => formatMoney(Number(v))} />
                                <Bar dataKey="amount" fill="#0284c7" radius={[6, 6, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-5">
                    <div className="mb-3 flex items-center justify-between">
                        <h2 className="text-base font-semibold text-slate-900">Featured Events</h2>
                        <Link to="/events" className="text-xs font-semibold text-sky-600 hover:underline">View all</Link>
                    </div>
                    <div className="space-y-3">
                        {data.featuredEvents.map((ev) => (
                            <Link key={ev.id} to={`/events/${ev.id}`} className="block rounded-lg border border-slate-100 p-3 hover:bg-slate-50">
                                <div className="text-xs font-semibold text-sky-600">{ev.formatName}</div>
                                <div className="font-medium text-slate-900">{ev.title}</div>
                                <div className="mt-1 flex justify-between text-xs text-slate-500">
                                    <span>{ev.venue.city}</span>
                                    <span className="font-semibold text-slate-700">{formatMoney(ev.ticketPrice)}</span>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-white p-5">
                <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-base font-semibold text-slate-900">Recent Bookings</h2>
                    <Link to="/bookings" className="text-xs font-semibold text-sky-600 hover:underline">Manage all</Link>
                </div>
                {data.recentBookings.length === 0 ? (
                    <p className="text-sm text-slate-500">No bookings yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-slate-200 text-slate-500">
                                    <th className="py-2 pr-4">Ref</th>
                                    <th className="py-2 pr-4">Event</th>
                                    <th className="py-2 pr-4">Date</th>
                                    <th className="py-2 pr-4">Seats</th>
                                    <th className="py-2 pr-4">Total</th>
                                    <th className="py-2">Status</th>
                                </tr>
                            </thead>
                            <tbody>
                                {data.recentBookings.map((b) => (
                                    <tr key={b.id} className="border-b border-slate-100">
                                        <td className="py-2.5 pr-4 font-mono text-xs">{b.bookingReference}</td>
                                        <td className="py-2.5 pr-4 font-medium">{b.eventTitle}</td>
                                        <td className="py-2.5 pr-4 text-slate-500">{formatDateTime(b.eventStartTime)}</td>
                                        <td className="py-2.5 pr-4">{b.seatCount}</td>
                                        <td className="py-2.5 pr-4 font-medium">{formatMoney(b.totalAmount)}</td>
                                        <td className="py-2.5">
                                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold">{b.status}</span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
}

function StatCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl border border-slate-200 bg-white p-4">
            <div className="text-xs font-medium text-slate-500">{label}</div>
            <div className="mt-1 text-2xl font-bold text-slate-900">{value}</div>
        </div>
    );
}
