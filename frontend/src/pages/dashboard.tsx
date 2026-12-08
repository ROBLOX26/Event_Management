import { ArrowUpRight, CalendarDays, CreditCard, Sparkles, Ticket, Wallet } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EventCard } from "@/components/event-card";
import { api } from "@/lib/api";
import { formatDateTime, formatMoney } from "@/lib/format";
import type { DashboardData } from "@/lib/types";

const CHART_COLORS = ["#EA47C8", "#8B5CF6", "#252B61", "#EC4899"];

export function DashboardPage() {
    const [data, setData] = useState<DashboardData | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        api.getDashboard().then(setData).finally(() => setLoading(false));
    }, []);

    if (loading) {
        return (
            <div className="space-y-6">
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                    {Array.from({ length: 4 }).map((_, i) => (
                        <div key={i} className="h-28 animate-pulse rounded-2xl border border-[#EFEFF7] bg-white p-5" />
                    ))}
                </div>
                <div className="h-72 animate-pulse rounded-2xl border border-[#EFEFF7] bg-white" />
            </div>
        );
    }

    if (!data) {
        return (
            <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-sm font-medium text-rose-700">
                Failed to load dashboard.
            </div>
        );
    }

    const chartData = Object.entries(data.spendByCategory).map(([category, amount]) => ({ category, amount }));

    return (
        <div className="space-y-6">
            {/* Top Welcome Banner + Action */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#EFEFF7] bg-gradient-to-r from-[#F9F4FD] via-[#FFFFFF] to-[#F3F2FC] p-5 shadow-[0_6px_22px_rgba(37,43,97,0.03)]">
                <div>
                    <div className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[11px] font-bold text-[#EA47C8] shadow-xs">
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>Live Event Overview</span>
                    </div>
                    <h2 className="mt-2 text-lg font-extrabold text-[#1C214C] sm:text-xl">
                        Your passes, upcoming events &amp; category spending
                    </h2>
                    <p className="mt-0.5 text-xs text-[#8B8FA8]">
                        Group &amp; squad discounts apply automatically when booking 3+ or 4+ seats.
                    </p>
                </div>
                <Link
                    to="/events"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-pink-500/20 transition hover:opacity-95"
                >
                    <span>Browse All Events</span>
                    <ArrowUpRight className="h-4 w-4" />
                </Link>
            </div>

            {/* 4 KPI Stat Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <StatCard
                    label="Published Events"
                    value={String(data.upcomingEventsCount)}
                    sub="Available to book"
                    icon={<CalendarDays className="h-5 w-5 text-[#EA47C8]" />}
                    iconBg="bg-[#FDF2FA]"
                />
                <StatCard
                    label="Active Bookings"
                    value={String(data.myActiveBookingsCount)}
                    sub="Confirmed passes"
                    icon={<Ticket className="h-5 w-5 text-[#7C3AED]" />}
                    iconBg="bg-[#F5F3FF]"
                />
                <StatCard
                    label="Total Tickets"
                    value={String(data.totalTicketsBooked)}
                    sub="Seats reserved"
                    icon={<CreditCard className="h-5 w-5 text-[#252B61]" />}
                    iconBg="bg-[#EEF0FA]"
                />
                <StatCard
                    label="Total Spent"
                    value={formatMoney(data.totalSpent)}
                    sub={`${data.unreadNotifications} unread alerts`}
                    icon={<Wallet className="h-5 w-5 text-[#EC4899]" />}
                    iconBg="bg-[#FCE7F3]"
                />
            </div>

            {/* Analytics Chart + Quick Summary */}
            <div className="grid gap-6 lg:grid-cols-3">
                <div className="rounded-2xl border border-[#EFEFF7] bg-white p-5 shadow-[0_6px_22px_rgba(37,43,97,0.04)] lg:col-span-2">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-bold text-[#1C214C]">Spend by Event Category</h3>
                            <p className="text-xs text-[#8B8FA8]">Ticket spend distributed across formats</p>
                        </div>
                        <span className="rounded-full bg-[#F5F4FB] px-3 py-1 text-[11px] font-bold text-[#5B5E7D]">
                            INR (₹)
                        </span>
                    </div>
                    {chartData.length === 0 ? (
                        <div className="flex h-64 items-center justify-center rounded-xl bg-[#F9F8FE] text-xs font-medium text-[#8B8FA8]">
                            Book an event to visualize your category spending.
                        </div>
                    ) : (
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <BarChart data={chartData} barSize={38}>
                                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0EFF8" />
                                    <XAxis
                                        dataKey="category"
                                        tick={{ fill: "#6E7292", fontSize: 12, fontWeight: 600 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <YAxis
                                        tick={{ fill: "#8B8FA8", fontSize: 11 }}
                                        axisLine={false}
                                        tickLine={false}
                                    />
                                    <Tooltip
                                        cursor={{ fill: "#F7F5FC" }}
                                        contentStyle={{
                                            borderRadius: "14px",
                                            border: "1px solid #EFEFF7",
                                            boxShadow: "0 10px 25px rgba(37,43,97,0.08)",
                                            fontSize: "12px",
                                        }}
                                        formatter={(v) => formatMoney(Number(v))}
                                    />
                                    <Bar dataKey="amount" radius={[10, 10, 4, 4]}>
                                        {chartData.map((_, idx) => (
                                            <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                                        ))}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    )}
                </div>

                {/* Recent Bookings Compact Card */}
                <div className="rounded-2xl border border-[#EFEFF7] bg-white p-5 shadow-[0_6px_22px_rgba(37,43,97,0.04)]">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-bold text-[#1C214C]">Recent Passes</h3>
                            <p className="text-xs text-[#8B8FA8]">Your latest reservations</p>
                        </div>
                        <Link to="/bookings" className="text-xs font-bold text-[#EA47C8] hover:underline">
                            Manage all
                        </Link>
                    </div>
                    {data.recentBookings.length === 0 ? (
                        <div className="rounded-xl bg-[#F9F8FE] p-6 text-center text-xs text-[#8B8FA8]">
                            No bookings yet.
                        </div>
                    ) : (
                        <div className="space-y-2.5">
                            {data.recentBookings.slice(0, 4).map((b) => (
                                <div
                                    key={b.id}
                                    className="flex items-center justify-between gap-3 rounded-xl border border-[#F2F1FA] bg-[#FCFCFF] p-3"
                                >
                                    <div className="min-w-0">
                                        <div className="truncate text-xs font-bold text-[#1C214C]">
                                            {b.eventTitle}
                                        </div>
                                        <div className="mt-0.5 text-[11px] text-[#8B8FA8]">
                                            {b.seatCount} seat(s) • {formatDateTime(b.eventStartTime)}
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <div className="text-xs font-extrabold text-[#EA47C8]">
                                            {formatMoney(b.totalAmount)}
                                        </div>
                                        <span
                                            className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${
                                                b.status === "CANCELLED"
                                                    ? "bg-rose-50 text-rose-600"
                                                    : b.status === "CHECKED_IN"
                                                      ? "bg-emerald-50 text-emerald-700"
                                                      : "bg-[#F3E8FF] text-[#7E22CE]"
                                            }`}
                                        >
                                            {b.status}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Featured Events Ventixe Card Grid */}
            <div>
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h3 className="text-base font-extrabold text-[#1C214C]">Featured Events</h3>
                        <p className="text-xs text-[#8B8FA8]">Curated picks across conferences, workshops, concerts &amp; hackathons</p>
                    </div>
                    <Link
                        to="/events"
                        className="rounded-full bg-[#F3F2FA] px-4 py-1.5 text-xs font-bold text-[#252B61] transition hover:bg-[#EAE8F6]"
                    >
                        View All
                    </Link>
                </div>
                <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {data.featuredEvents.slice(0, 4).map((ev) => (
                        <EventCard key={ev.id} event={ev} />
                    ))}
                </div>
            </div>
        </div>
    );
}

function StatCard({
    label,
    value,
    sub,
    icon,
    iconBg,
}: {
    label: string;
    value: string;
    sub: string;
    icon: React.ReactNode;
    iconBg: string;
}) {
    return (
        <div className="flex items-center justify-between rounded-2xl border border-[#EFEFF7] bg-white p-5 shadow-[0_6px_22px_rgba(37,43,97,0.04)]">
            <div>
                <div className="text-xs font-semibold text-[#8B8FA8]">{label}</div>
                <div className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#1C214C]">{value}</div>
                <div className="mt-1 text-[11px] font-medium text-[#A4A7BF]">{sub}</div>
            </div>
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconBg}`}>
                {icon}
            </div>
        </div>
    );
}
