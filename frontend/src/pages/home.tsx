import { ArrowRight, CalendarCheck2, QrCode, Search, ShieldCheck, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { EventCard } from "@/components/event-card";
import { api } from "@/lib/api";
import type { CategoryItem, EventItem } from "@/lib/types";

export function HomePage() {
    const [events, setEvents] = useState<EventItem[]>([]);
    const [categories, setCategories] = useState<CategoryItem[]>([]);
    const [search, setSearch] = useState("");
    const navigate = useNavigate();

    useEffect(() => {
        api.listEvents().then(setEvents).catch(() => {});
        api.listCategories().then(setCategories).catch(() => {});
    }, []);

    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        navigate(`/explore${search.trim() ? `?q=${encodeURIComponent(search.trim())}` : ""}`);
    };

    const featured = events.filter((e) => e.featured).slice(0, 4);
    const displayEvents = featured.length > 0 ? featured : events.slice(0, 4);

    return (
        <div className="space-y-10">
            {/* Hero Banner */}
            <section className="relative overflow-hidden rounded-3xl border border-[#EFEFF7] bg-gradient-to-br from-[#F7F1FE] via-[#FFFFFF] to-[#F3F2FC] p-7 sm:p-11">
                <div className="grid items-center gap-8 lg:grid-cols-12">
                    <div className="lg:col-span-7">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-xs font-bold text-[#E255F2] shadow-xs">
                            <Sparkles className="h-3.5 w-3.5" />
                            Plan. Manage. Celebrate.
                        </span>
                        <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-[#1B1B3A] sm:text-5xl sm:leading-[1.12]">
                            Discover &amp; book unforgettable{" "}
                            <span className="bg-gradient-to-r from-[#E255F2] to-[#8B5CF6] bg-clip-text text-transparent">
                                live experiences
                            </span>
                        </h1>
                        <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#4E5273] sm:text-base">
                            EventXpress brings conferences, hands-on workshops, concerts, and hackathons together with
                            instant QR tickets, automatic group discounts, and real-time seat availability.
                        </p>

                        <form
                            onSubmit={handleSearch}
                            className="mt-6 flex flex-col gap-2.5 rounded-2xl border border-[#ECEAF6] bg-white p-2 shadow-[0_8px_28px_rgba(38,43,92,0.06)] sm:flex-row sm:items-center sm:rounded-full"
                        >
                            <div className="flex flex-1 items-center gap-2.5 px-3">
                                <Search className="h-4 w-4 text-[#8A8FA8]" />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Search conferences, workshops, concerts, or city..."
                                    className="w-full bg-transparent py-1.5 text-sm text-[#1B1B3A] placeholder:text-[#8A8FA8] focus:outline-none"
                                />
                            </div>
                            <button
                                type="submit"
                                className="inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] px-6 py-3 text-xs font-bold text-white shadow-md shadow-pink-500/20 transition hover:opacity-95"
                            >
                                <span>Find Events</span>
                                <ArrowRight className="h-4 w-4" />
                            </button>
                        </form>
                    </div>

                    <div className="vx-stagger grid gap-3.5 sm:grid-cols-2 lg:col-span-5">
                        <HighlightTile
                            icon={<QrCode className="h-5 w-5 text-[#E255F2]" />}
                            title="Digital QR Passes"
                            text="Instant QR-coded passes verified at venue gates."
                        />
                        <HighlightTile
                            icon={<ShieldCheck className="h-5 w-5 text-[#262B5C]" />}
                            title="Zero Overselling"
                            text="Pessimistic row locking protects every seat."
                        />
                        <HighlightTile
                            icon={<CalendarCheck2 className="h-5 w-5 text-[#8B5CF6]" />}
                            title="Smart Pricing"
                            text="Auto 10%–20% group & squad discounts."
                        />
                        <HighlightTile
                            icon={<Sparkles className="h-5 w-5 text-[#E255F2]" />}
                            title="Web + Android"
                            text="Synchronized across browser and native Android."
                        />
                    </div>
                </div>
            </section>

            {/* Categories */}
            {categories.length > 0 && (
                <section>
                    <div className="mb-4 flex items-center justify-between">
                        <div>
                            <h2 className="text-xl font-extrabold text-[#1B1B3A]">Explore by Category</h2>
                            <p className="text-xs text-[#8A8FA8]">Tailored pricing &amp; perks for every format</p>
                        </div>
                        <Link to="/explore" className="text-xs font-bold text-[#E255F2] hover:underline">
                            View all events
                        </Link>
                    </div>
                    <div className="vx-stagger grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {categories.map((cat) => (
                            <Link
                                key={cat.id}
                                to={`/explore?category=${encodeURIComponent(cat.code)}`}
                                className="rounded-2xl border border-[#ECEAF6] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,92,0.04)] transition hover:-translate-y-0.5 hover:border-[#E255F2]"
                            >
                                <span className="inline-block rounded-full bg-[#FBE9FD] px-3 py-1 text-[11px] font-bold text-[#CD3CE0]">
                                    {cat.name}
                                </span>
                                <p className="mt-2.5 text-xs leading-relaxed text-[#4E5273]">{cat.description}</p>
                                {cat.pricingNote && (
                                    <div className="mt-2 text-[11px] font-semibold text-[#262B5C]">{cat.pricingNote}</div>
                                )}
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Featured Events */}
            <section>
                <div className="mb-4 flex items-center justify-between">
                    <div>
                        <h2 className="text-xl font-extrabold text-[#1B1B3A]">Featured Upcoming Events</h2>
                        <p className="text-xs text-[#8A8FA8]">Reserve seats before early tiers sell out</p>
                    </div>
                    <Link
                        to="/explore"
                        className="rounded-full bg-[#F3F2FA] px-4 py-2 text-xs font-bold text-[#262B5C] transition hover:bg-[#EAE7F6]"
                    >
                        Browse All
                    </Link>
                </div>
                <div className="vx-stagger grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                    {displayEvents.map((ev) => (
                        <EventCard key={ev.id} event={ev} to={`/explore/${ev.id}`} />
                    ))}
                </div>
            </section>
        </div>
    );
}

function HighlightTile({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
    return (
        <div className="rounded-2xl border border-[#ECEAF6] bg-white p-4 shadow-[0_6px_20px_rgba(38,43,92,0.04)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F0FF]">{icon}</div>
            <div className="mt-3 text-sm font-bold text-[#1B1B3A]">{title}</div>
            <p className="mt-1 text-xs leading-relaxed text-[#8A8FA8]">{text}</p>
        </div>
    );
}
