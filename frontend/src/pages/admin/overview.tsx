import { CalendarCheck2, IndianRupee, Ticket, Users } from "lucide-react";
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Cell, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EventCard } from "@/components/event-card";
import { api } from "@/lib/api";
import { formatMoney } from "@/lib/format";
import type { AdminOverview } from "@/lib/types";

const CHANNEL_COLORS = ["#EA47C8", "#8B5CF6", "#252B61", "#EC4899"];
const CATEGORY_COLORS = ["#7C3AED", "#EA47C8", "#252B61", "#C084FC"];

export function AdminOverviewPage() {
    const [data, setData] = useState<AdminOverview | null>(null);

    useEffect(() => {
        api.admin.overview().then(setData);
    }, []);

    if (!data) {
        return <div className="text-sm font-medium text-[#8B8FA8]">Loading organizer analytics...</div>;
    }

    const channelData = Object.entries(data.revenueByChannel).map(([channel, revenue]) => ({ channel, revenue }));
    const categoryData = Object.entries(data.bookingsByCategory).map(([category, seats]) => ({ category, seats }));

    return (
        <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <KpiCard
                    label="Total Revenue"
                    value={formatMoney(data.totalRevenue)}
                    icon={<IndianRupee className="h-5 w-5 text-[#EA47C8]" />}
                    iconBg="bg-[#FDF2FA]"
                />
                <KpiCard
                    label="Confirmed Seats"
                    value={String(data.confirmedSeats)}
                    icon={<Ticket className="h-5 w-5 text-[#7C3AED]" />}
                    iconBg="bg-[#F5F3FF]"
                />
                <KpiCard
                    label="Published Events"
                    value={`${data.publishedEvents} / ${data.totalEvents}`}
                    icon={<CalendarCheck2 className="h-5 w-5 text-[#252B61]" />}
                    iconBg="bg-[#EEF0FA]"
                />
                <KpiCard
                    label="Registered Users"
                    value={String(data.totalUsers)}
                    icon={<Users className="h-5 w-5 text-[#EC4899]" />}
                    iconBg="bg-[#FCE7F3]"
                />
            </div>

            {/* Charts */}
            <div className="grid gap-6 lg:grid-cols-2">
                <div className="rounded-2xl border border-[#EFEFF7] bg-white p-5 shadow-[0_6px_22px_rgba(37,43,97,0.04)]">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-bold text-[#1C214C]">Revenue by Payment Channel</h2>
                            <p className="text-xs text-[#8B8FA8]">UPI, Card, NetBanking &amp; Wallet split</p>
                        </div>
                        <span className="rounded-full bg-[#F5F4FB] px-3 py-1 text-[11px] font-bold text-[#5B5E7D]">
                            INR (₹)
                        </span>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={channelData} barSize={36}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0EFF8" />
                                <XAxis
                                    dataKey="channel"
                                    tick={{ fill: "#6E7292", fontSize: 12, fontWeight: 600 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis tick={{ fill: "#8B8FA8", fontSize: 11 }} axisLine={false} tickLine={false} />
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
                                <Bar dataKey="revenue" radius={[10, 10, 4, 4]}>
                                    {channelData.map((_, idx) => (
                                        <Cell key={idx} fill={CHANNEL_COLORS[idx % CHANNEL_COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="rounded-2xl border border-[#EFEFF7] bg-white p-5 shadow-[0_6px_22px_rgba(37,43,97,0.04)]">
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-base font-bold text-[#1C214C]">Seats Sold by Category</h2>
                            <p className="text-xs text-[#8B8FA8]">Booked attendance across event formats</p>
                        </div>
                        <span className="rounded-full bg-[#F5F4FB] px-3 py-1 text-[11px] font-bold text-[#5B5E7D]">
                            Seats
                        </span>
                    </div>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={categoryData} barSize={36}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F0EFF8" />
                                <XAxis
                                    dataKey="category"
                                    tick={{ fill: "#6E7292", fontSize: 12, fontWeight: 600 }}
                                    axisLine={false}
                                    tickLine={false}
                                />
                                <YAxis tick={{ fill: "#8B8FA8", fontSize: 11 }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    cursor={{ fill: "#F7F5FC" }}
                                    contentStyle={{
                                        borderRadius: "14px",
                                        border: "1px solid #EFEFF7",
                                        boxShadow: "0 10px 25px rgba(37,43,97,0.08)",
                                        fontSize: "12px",
                                    }}
                                />
                                <Bar dataKey="seats" radius={[10, 10, 4, 4]}>
                                    {categoryData.map((_, idx) => (
                                        <Cell key={idx} fill={CATEGORY_COLORS[idx % CATEGORY_COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            {/* Top Performing Events */}
            {data.topEvents && data.topEvents.length > 0 && (
                <div>
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h3 className="text-base font-extrabold text-[#1C214C]">Top Events</h3>
                            <p className="text-xs text-[#8B8FA8]">Live seat occupancy and ticket pricing</p>
                        </div>
                        <Link
                            to="/admin/events"
                            className="rounded-full bg-[#F3F2FA] px-4 py-1.5 text-xs font-bold text-[#252B61] transition hover:bg-[#EAE8F6]"
                        >
                            Manage Events
                        </Link>
                    </div>
                    <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {data.topEvents.slice(0, 4).map((ev) => (
                            <EventCard key={ev.id} event={ev} />
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}

function KpiCard({
    label,
    value,
    icon,
    iconBg,
}: {
    label: string;
    value: string;
    icon: React.ReactNode;
    iconBg: string;
}) {
    return (
        <div className="flex items-center justify-between rounded-2xl border border-[#EFEFF7] bg-white p-5 shadow-[0_6px_22px_rgba(37,43,97,0.04)]">
            <div>
                <div className="text-xs font-semibold text-[#8B8FA8]">{label}</div>
                <div className="mt-1.5 text-2xl font-extrabold tracking-tight text-[#1C214C]">{value}</div>
            </div>
            <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${iconBg}`}>{icon}</div>
        </div>
    );
}
