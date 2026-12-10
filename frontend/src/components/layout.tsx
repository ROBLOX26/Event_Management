import {
    BarChart3,
    Bell,
    CalendarDays,
    ClipboardCheck,
    CreditCard,
    FileBarChart2,
    Globe,
    LayoutDashboard,
    LogOut,
    Mail,
    Menu,
    QrCode,
    Settings,
    Sparkles,
    Star,
    Tag,
    Ticket,
    User,
    Users,
    Wrench,
    X,
} from "lucide-react";
import { useMemo, useState } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "@/providers/auth-provider";

function getHeaderMeta(pathname: string): { crumb: string; title: string } {
    if (pathname.startsWith("/events/")) return { crumb: "Events / Details", title: "Event Details" };
    if (pathname.startsWith("/events")) return { crumb: "Dashboard / Events", title: "Events" };
    if (pathname.startsWith("/bookings")) return { crumb: "Dashboard / Bookings", title: "Bookings" };
    if (pathname.startsWith("/tickets")) return { crumb: "Dashboard / My Tickets", title: "Digital QR Tickets" };
    if (pathname.startsWith("/payments")) return { crumb: "Dashboard / Payments", title: "Payment History" };
    if (pathname.startsWith("/reviews")) return { crumb: "Dashboard / Reviews", title: "My Reviews" };
    if (pathname.startsWith("/notifications")) return { crumb: "Dashboard / Inbox", title: "Inbox" };
    if (pathname.startsWith("/profile")) return { crumb: "Dashboard / Profile", title: "Settings" };
    if (pathname === "/admin") return { crumb: "Dashboard / Analytics", title: "Analytics Overview" };
    if (pathname.startsWith("/admin/events")) return { crumb: "Dashboard / Manage Events", title: "Manage Events" };
    if (pathname.startsWith("/admin/categories")) return { crumb: "Dashboard / Categories", title: "Manage Categories" };
    if (pathname.startsWith("/admin/bookings")) return { crumb: "Dashboard / Check-In", title: "Check-In & Bookings" };
    if (pathname.startsWith("/admin/payments")) return { crumb: "Dashboard / Payments", title: "Manage Payments" };
    if (pathname.startsWith("/admin/reports")) return { crumb: "Dashboard / Reports", title: "Reports & Inquiries" };
    if (pathname.startsWith("/admin/users")) return { crumb: "Dashboard / Users", title: "Users" };
    return { crumb: "Home / Dashboard", title: "Dashboard" };
}

function getInitials(name?: string): string {
    if (!name) return "EX";
    return name
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? "")
        .join("");
}

export function AppLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);

    const isStaff = user?.role === "ADMIN" || user?.role === "ORGANIZER";
    const meta = useMemo(() => getHeaderMeta(location.pathname), [location.pathname]);

    const navItemClass = ({ isActive }: { isActive: boolean }) =>
        `group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-semibold transition-all duration-200 ${
            isActive
                ? "bg-white/90 text-[#EA47C8] shadow-[0_4px_14px_rgba(234,71,200,0.09)]"
                : "text-[#4D5275] hover:translate-x-0.5 hover:bg-white/65 hover:text-[#1C214C]"
        }`;

    const roleLabel =
        user?.role === "ADMIN" ? "Admin" : user?.role === "ORGANIZER" ? "Organizer" : "Attendee";

    const sidebarContent = (
        <div className="flex h-full flex-col justify-between bg-[#F3F2FB] px-4 py-6">
            <div>
                {/* Brand Logo */}
                <Link
                    to={isStaff ? "/admin" : "/dashboard"}
                    onClick={() => setMobileOpen(false)}
                    className="mb-7 flex items-center gap-2.5 px-2"
                >
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#EA47C8] to-[#9333EA] text-white shadow-md shadow-pink-500/25">
                        <Sparkles className="h-5 w-5" />
                    </div>
                    <div className="text-xl font-extrabold tracking-tight text-[#1C214C]">
                        Event<span className="text-[#EA47C8]">X</span>press
                    </div>
                </Link>

                {/* Primary Navigation */}
                <nav className="space-y-1">
                    <NavLink to="/dashboard" onClick={() => setMobileOpen(false)} className={navItemClass}>
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                )}
                                <LayoutDashboard className="h-[18px] w-[18px]" />
                                <span>Dashboard</span>
                            </>
                        )}
                    </NavLink>

                    <NavLink to="/events" onClick={() => setMobileOpen(false)} className={navItemClass}>
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                )}
                                <Ticket className="h-[18px] w-[18px]" />
                                <span>Events</span>
                            </>
                        )}
                    </NavLink>

                    <NavLink to="/bookings" onClick={() => setMobileOpen(false)} className={navItemClass}>
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                )}
                                <ClipboardCheck className="h-[18px] w-[18px]" />
                                <span>Bookings</span>
                            </>
                        )}
                    </NavLink>

                    <NavLink to="/tickets" onClick={() => setMobileOpen(false)} className={navItemClass}>
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                )}
                                <QrCode className="h-[18px] w-[18px]" />
                                <span>My Tickets</span>
                            </>
                        )}
                    </NavLink>

                    <NavLink to="/payments" onClick={() => setMobileOpen(false)} className={navItemClass}>
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                )}
                                <CreditCard className="h-[18px] w-[18px]" />
                                <span>Payments</span>
                            </>
                        )}
                    </NavLink>

                    <NavLink to="/reviews" onClick={() => setMobileOpen(false)} className={navItemClass}>
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                )}
                                <Star className="h-[18px] w-[18px]" />
                                <span>Reviews</span>
                            </>
                        )}
                    </NavLink>

                    <NavLink to="/notifications" onClick={() => setMobileOpen(false)} className={navItemClass}>
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                )}
                                <Mail className="h-[18px] w-[18px]" />
                                <span>Inbox</span>
                            </>
                        )}
                    </NavLink>

                    <NavLink to="/profile" onClick={() => setMobileOpen(false)} className={navItemClass}>
                        {({ isActive }) => (
                            <>
                                {isActive && (
                                    <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                )}
                                <User className="h-[18px] w-[18px]" />
                                <span>Profile</span>
                            </>
                        )}
                    </NavLink>

                    {isStaff && (
                        <>
                            <div className="px-3.5 pt-5 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-[#9A9DB8]">
                                Organizer Console
                            </div>

                            <NavLink to="/admin" end onClick={() => setMobileOpen(false)} className={navItemClass}>
                                {({ isActive }) => (
                                    <>
                                        {isActive && (
                                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                        )}
                                        <BarChart3 className="h-[18px] w-[18px]" />
                                        <span>Analytics</span>
                                    </>
                                )}
                            </NavLink>

                            <NavLink to="/admin/events" onClick={() => setMobileOpen(false)} className={navItemClass}>
                                {({ isActive }) => (
                                    <>
                                        {isActive && (
                                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                        )}
                                        <Wrench className="h-[18px] w-[18px]" />
                                        <span>Manage Events</span>
                                    </>
                                )}
                            </NavLink>

                            <NavLink to="/admin/categories" onClick={() => setMobileOpen(false)} className={navItemClass}>
                                {({ isActive }) => (
                                    <>
                                        {isActive && (
                                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                        )}
                                        <Tag className="h-[18px] w-[18px]" />
                                        <span>Categories</span>
                                    </>
                                )}
                            </NavLink>

                            <NavLink to="/admin/bookings" onClick={() => setMobileOpen(false)} className={navItemClass}>
                                {({ isActive }) => (
                                    <>
                                        {isActive && (
                                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                        )}
                                        <CalendarDays className="h-[18px] w-[18px]" />
                                        <span>Check-In</span>
                                    </>
                                )}
                            </NavLink>

                            <NavLink to="/admin/payments" onClick={() => setMobileOpen(false)} className={navItemClass}>
                                {({ isActive }) => (
                                    <>
                                        {isActive && (
                                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                        )}
                                        <CreditCard className="h-[18px] w-[18px]" />
                                        <span>Payments</span>
                                    </>
                                )}
                            </NavLink>

                            <NavLink to="/admin/reports" onClick={() => setMobileOpen(false)} className={navItemClass}>
                                {({ isActive }) => (
                                    <>
                                        {isActive && (
                                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                        )}
                                        <FileBarChart2 className="h-[18px] w-[18px]" />
                                        <span>Reports</span>
                                    </>
                                )}
                            </NavLink>

                            <NavLink to="/admin/users" onClick={() => setMobileOpen(false)} className={navItemClass}>
                                {({ isActive }) => (
                                    <>
                                        {isActive && (
                                            <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-[#EA47C8]" />
                                        )}
                                        <Users className="h-[18px] w-[18px]" />
                                        <span>Users</span>
                                    </>
                                )}
                            </NavLink>
                        </>
                    )}

                    <div className="pt-3">
                        <NavLink to="/" onClick={() => setMobileOpen(false)} className={navItemClass}>
                            <Globe className="h-[18px] w-[18px]" />
                            <span>Public Website</span>
                        </NavLink>
                    </div>
                </nav>
            </div>

            {/* Bottom Promo Card + Sign Out (matching Ventixe screenshot) */}
            <div className="mt-6 space-y-3">
                <div className="rounded-2xl bg-white p-4 text-center shadow-[0_8px_24px_rgba(37,43,97,0.05)]">
                    <div className="vx-float mx-auto mb-2.5 flex h-16 w-20 items-center justify-center rounded-xl bg-gradient-to-br from-[#FDF2F8] to-[#EDE9FE]">
                        <svg viewBox="0 0 80 64" className="h-14 w-16" aria-hidden="true">
                            <rect x="20" y="8" width="40" height="48" rx="8" fill="#1C214C" />
                            <rect x="23" y="12" width="34" height="40" rx="5" fill="#F472B6" opacity="0.9" />
                            <rect x="27" y="18" width="18" height="4" rx="2" fill="#FFFFFF" />
                            <rect x="27" y="26" width="26" height="4" rx="2" fill="#FDF2F8" opacity="0.8" />
                            <rect x="27" y="36" width="22" height="10" rx="5" fill="#FFFFFF" />
                            <circle cx="58" cy="18" r="6" fill="#A855F7" />
                        </svg>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#6E7292]">
                        Experience seamless passes, squad discounts &amp; live venue updates.
                    </p>
                    <Link
                        to={isStaff ? "/admin/events" : "/events"}
                        onClick={() => setMobileOpen(false)}
                        className="mt-3 block w-full rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] px-4 py-2 text-xs font-bold text-white shadow-sm shadow-pink-500/25 transition hover:opacity-95"
                    >
                        {isStaff ? "Create Event" : "Explore Events"}
                    </Link>
                </div>

                <button
                    onClick={() => {
                        logout();
                        navigate("/login");
                    }}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#E8E6F5] px-4 py-2.5 text-xs font-bold text-[#3B3F6B] transition hover:bg-[#DDD9F0] hover:text-[#1C214C]"
                >
                    <LogOut className="h-4 w-4" />
                    <span>Sign Out</span>
                </button>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-[#F3F1FA] p-0 sm:p-3 lg:p-4">
            <div className="mx-auto flex min-h-screen max-w-[1460px] overflow-hidden bg-white shadow-[0_20px_60px_rgba(37,43,97,0.07)] sm:min-h-[calc(100vh-1.5rem)] sm:rounded-[28px] lg:min-h-[calc(100vh-2rem)]">
                {/* Desktop Sidebar */}
                <aside className="hidden w-[235px] shrink-0 border-r border-[#EAE8F5] md:block">
                    {sidebarContent}
                </aside>

                {/* Mobile Drawer */}
                {mobileOpen && (
                    <div className="fixed inset-0 z-50 flex md:hidden">
                        <div className="fixed inset-0 bg-[#1C214C]/40 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
                        <div className="relative z-10 w-72 max-w-[85vw] shadow-2xl">
                            <button
                                onClick={() => setMobileOpen(false)}
                                className="absolute right-3 top-4 rounded-full bg-white p-1.5 text-[#1C214C] shadow"
                                aria-label="Close navigation"
                            >
                                <X className="h-4 w-4" />
                            </button>
                            {sidebarContent}
                        </div>
                    </div>
                )}

                {/* Main Workspace Area */}
                <div className="flex min-w-0 flex-1 flex-col bg-[#FFFFFF]">
                    {/* Top Header Bar */}
                    <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F2F1FA] px-5 py-4 sm:px-7">
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setMobileOpen(true)}
                                className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3F2FB] text-[#1C214C] md:hidden"
                                aria-label="Open menu"
                            >
                                <Menu className="h-5 w-5" />
                            </button>
                            <div>
                                <div className="text-[11px] font-semibold tracking-wide text-[#B274B8]">
                                    {meta.crumb}
                                </div>
                                <h1 className="text-xl font-extrabold tracking-tight text-[#1C214C] sm:text-2xl">
                                    {meta.title}
                                </h1>
                            </div>
                        </div>

                        {/* Right Header Actions: Navy Icon Circles + User Profile */}
                        <div className="flex items-center gap-3">
                            <Link
                                to="/notifications"
                                title="Inbox & Notifications"
                                className="relative flex h-10 w-10 items-center justify-center rounded-full bg-[#252B61] text-white transition duration-200 hover:-translate-y-0.5 hover:bg-[#1C214C]"
                            >
                                <Bell className="h-4 w-4" />
                                <span className="vx-dot-pulse absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-[#EA47C8] ring-2 ring-[#252B61]" />
                            </Link>

                            <Link
                                to="/profile"
                                title="Profile & Settings"
                                className="hidden h-10 w-10 items-center justify-center rounded-full bg-[#252B61] text-white transition hover:bg-[#1C214C] sm:flex"
                            >
                                <Settings className="h-4 w-4" />
                            </Link>

                            <Link
                                to="/profile"
                                className="flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2 transition hover:bg-[#F5F4FB]"
                            >
                                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-[#252B61] to-[#6D28D9] text-xs font-bold text-white shadow-sm">
                                    {getInitials(user?.fullName)}
                                </div>
                                <div className="hidden text-left sm:block">
                                    <div className="text-xs font-bold leading-tight text-[#1C214C]">
                                        {user?.fullName}
                                    </div>
                                    <div className="text-[11px] font-medium text-[#8B8FA8]">
                                        {roleLabel}
                                    </div>
                                </div>
                            </Link>
                        </div>
                    </header>

                    {/* Page Content */}
                    <main className="flex-1 bg-[#FCFCFF] px-5 py-6 sm:px-7">
                        <div key={location.pathname} className="vx-page-enter">
                            <Outlet />
                        </div>
                    </main>

                    {/* Clean Ventixe-style Footer */}
                    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F2F1FA] bg-white px-5 py-3.5 text-xs text-[#8B8FA8] sm:px-7">
                        <div className="flex flex-wrap items-center gap-4">
                            <span className="font-semibold text-[#5B5E7D]">Copyright © 2026 EventXpress</span>
                            <Link to="/events" className="hover:text-[#EA47C8]">Browse Events</Link>
                            <Link to="/bookings" className="hover:text-[#EA47C8]">My Passes</Link>
                            <a href="http://localhost:8080/portal/login" target="_blank" rel="noreferrer" className="hover:text-[#EA47C8]">
                                Servlet Portal
                            </a>
                        </div>
                        <div className="text-[11px] text-[#A4A7BF]">
                            Java 17 • Spring Boot • React
                        </div>
                    </footer>
                </div>
            </div>
        </div>
    );
}
