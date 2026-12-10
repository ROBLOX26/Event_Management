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
    PanelLeftClose,
    PanelLeftOpen,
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
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";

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
    return { crumb: "Workspace / Command", title: "Dashboard" };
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
    const { isDark, presetMeta } = useTheme();
    const navigate = useNavigate();
    const location = useLocation();
    const [mobileOpen, setMobileOpen] = useState(false);
    const [collapsed, setCollapsed] = useState(false);

    const isStaff = user?.role === "ADMIN" || user?.role === "ORGANIZER";
    const meta = useMemo(() => getHeaderMeta(location.pathname), [location.pathname]);

    const navItemClass = ({ isActive }: { isActive: boolean }) =>
        `ex-preserve group relative flex items-center ${collapsed ? "justify-center px-2.5" : "gap-3 px-3.5"} rounded-xl py-2.5 text-[13.5px] font-semibold transition-all duration-200 ${
            isActive
                ? isDark
                    ? "border border-white/15 bg-slate-800/90 text-white shadow-[0_6px_18px_rgba(0,0,0,0.28)]"
                    : "border border-slate-200 bg-white text-slate-900 shadow-[0_6px_16px_rgba(15,23,42,0.06)]"
                : isDark
                  ? "text-slate-400 hover:bg-slate-800/55 hover:text-slate-100"
                  : "text-slate-600 hover:bg-white/80 hover:text-slate-900"
        }`;

    const roleLabel =
        user?.role === "ADMIN" ? "Admin" : user?.role === "ORGANIZER" ? "Organizer" : "Attendee";

    const renderNavLink = (to: string, label: string, icon: React.ReactNode, end = false) => (
        <NavLink to={to} end={end} title={collapsed ? label : undefined} onClick={() => setMobileOpen(false)} className={navItemClass}>
            {({ isActive }) => (
                <>
                    {isActive && (
                        <span
                            className={`absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b ${presetMeta.ctaGradient}`}
                        />
                    )}
                    <span style={isActive ? { color: presetMeta.accentHex } : undefined}>{icon}</span>
                    {!collapsed && <span>{label}</span>}
                </>
            )}
        </NavLink>
    );

    const sidebarContent = (isDrawer = false) => {
        const compact = collapsed && !isDrawer;
        return (
            <div
                className={`ex-preserve flex h-full flex-col justify-between ${compact ? "px-2.5" : "px-4"} py-6 transition-all duration-200 ${
                    isDark ? "bg-[#0D1528]/95 text-slate-200" : "bg-[#F6F8FE] text-slate-800"
                }`}
            >
                <div>
                    <div className={`mb-7 flex items-center ${compact ? "justify-center" : "justify-between px-2"}`}>
                        <Link
                            to={isStaff ? "/admin" : "/dashboard"}
                            onClick={() => setMobileOpen(false)}
                            className="flex items-center gap-2.5"
                        >
                            <div
                                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${presetMeta.ctaGradient} text-slate-950 shadow-lg`}
                            >
                                <Sparkles className="h-5 w-5" />
                            </div>
                            {!compact && (
                                <div className={`text-xl font-extrabold tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
                                    Event<span style={{ color: presetMeta.accentHex }}>X</span>press
                                </div>
                            )}
                        </Link>
                    </div>

                    <nav className="space-y-1">
                        {renderNavLink("/dashboard", "Dashboard", <LayoutDashboard className="h-[18px] w-[18px]" />)}
                        {renderNavLink("/events", "Events", <Ticket className="h-[18px] w-[18px]" />)}
                        {renderNavLink("/bookings", "Bookings", <ClipboardCheck className="h-[18px] w-[18px]" />)}
                        {renderNavLink("/tickets", "My Tickets", <QrCode className="h-[18px] w-[18px]" />)}
                        {renderNavLink("/payments", "Payments", <CreditCard className="h-[18px] w-[18px]" />)}
                        {renderNavLink("/reviews", "Reviews", <Star className="h-[18px] w-[18px]" />)}
                        {renderNavLink("/notifications", "Inbox", <Mail className="h-[18px] w-[18px]" />)}
                        {renderNavLink("/profile", "Profile", <User className="h-[18px] w-[18px]" />)}

                        {isStaff && (
                            <>
                                {!compact && (
                                    <div
                                        className={`px-3.5 pt-5 pb-1.5 text-[11px] font-bold uppercase tracking-wider ${
                                            isDark ? "text-slate-500" : "text-slate-400"
                                        }`}
                                    >
                                        Organizer Console
                                    </div>
                                )}
                                {renderNavLink("/admin", "Analytics", <BarChart3 className="h-[18px] w-[18px]" />, true)}
                                {renderNavLink("/admin/events", "Manage Events", <Wrench className="h-[18px] w-[18px]" />)}
                                {renderNavLink("/admin/categories", "Categories", <Tag className="h-[18px] w-[18px]" />)}
                                {renderNavLink("/admin/bookings", "Check-In", <CalendarDays className="h-[18px] w-[18px]" />)}
                                {renderNavLink("/admin/payments", "Payments", <CreditCard className="h-[18px] w-[18px]" />)}
                                {renderNavLink("/admin/reports", "Reports", <FileBarChart2 className="h-[18px] w-[18px]" />)}
                                {renderNavLink("/admin/users", "Users", <Users className="h-[18px] w-[18px]" />)}
                            </>
                        )}

                        <div className="pt-3">{renderNavLink("/", "Public Website", <Globe className="h-[18px] w-[18px]" />)}</div>
                    </nav>
                </div>

                <div className="mt-6 space-y-3">
                    {!compact && (
                        <div
                            className={`ex-preserve rounded-2xl border p-4 text-center ${
                                isDark
                                    ? "border-slate-800 bg-slate-900/90 shadow-[0_12px_30px_rgba(0,0,0,0.45)]"
                                    : "border-slate-200 bg-white shadow-[0_8px_24px_rgba(15,23,42,0.06)]"
                            }`}
                        >
                            <div
                                className="vx-float mx-auto mb-2.5 flex h-11 w-11 items-center justify-center rounded-2xl"
                                style={{
                                    backgroundColor: isDark ? "rgba(255,255,255,0.07)" : "rgba(15,23,42,0.05)",
                                    color: presetMeta.accentHex,
                                }}
                            >
                                <QrCode className="h-5 w-5" />
                            </div>
                            <p className={`text-[11px] leading-relaxed ${isDark ? "text-slate-400" : "text-slate-600"}`}>
                                Instant QR passes, live capacity pulses &amp; squad savings.
                            </p>
                            <Link
                                to={isStaff ? "/admin/events" : "/events"}
                                onClick={() => setMobileOpen(false)}
                                className={`ex-preserve mt-3 block w-full rounded-full bg-gradient-to-r ${presetMeta.ctaGradient} px-4 py-2 text-xs font-extrabold text-slate-950 shadow-md transition hover:opacity-95`}
                            >
                                {isStaff ? "Create Event" : "Explore Events"}
                            </Link>
                        </div>
                    )}

                    <button
                        onClick={() => {
                            logout();
                            navigate("/login");
                        }}
                        title="Sign Out"
                        className={`ex-preserve flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-bold transition ${
                            isDark
                                ? "bg-slate-800/80 text-slate-300 hover:bg-rose-500/15 hover:text-rose-300"
                                : "bg-slate-200/75 text-slate-700 hover:bg-rose-50 hover:text-rose-600"
                        }`}
                    >
                        <LogOut className="h-4 w-4" />
                        {!compact && <span>Sign Out</span>}
                    </button>
                </div>
            </div>
        );
    };

    return (
        <div className="ex-canvas-mesh min-h-screen p-0 sm:p-3 lg:p-4">
            <div
                className={`ex-preserve mx-auto flex min-h-screen max-w-[1520px] overflow-hidden sm:min-h-[calc(100vh-1.5rem)] sm:rounded-[28px] lg:min-h-[calc(100vh-2rem)] ${
                    isDark
                        ? "border border-slate-800/90 bg-[#0B1120]/95 shadow-[0_28px_80px_rgba(0,0,0,0.65)] backdrop-blur-xl"
                        : "border border-slate-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]"
                }`}
            >
                <aside
                    className={`hidden shrink-0 transition-all duration-200 md:block ${collapsed ? "w-[78px]" : "w-[235px]"} ${
                        isDark ? "border-r border-slate-800/90" : "border-r border-slate-200/80"
                    }`}
                >
                    {sidebarContent(false)}
                </aside>

                {mobileOpen && (
                    <div className="fixed inset-0 z-50 flex md:hidden">
                        <div className="fixed inset-0 bg-slate-950/65 backdrop-blur-xs" onClick={() => setMobileOpen(false)} />
                        <div className="relative z-10 w-72 max-w-[85vw] shadow-2xl">
                            <button
                                onClick={() => setMobileOpen(false)}
                                className={`ex-preserve absolute right-3 top-4 rounded-full p-1.5 shadow ${
                                    isDark ? "bg-slate-800 text-slate-100" : "bg-white text-slate-900"
                                }`}
                                aria-label="Close navigation"
                            >
                                <X className="h-4 w-4" />
                            </button>
                            {sidebarContent(true)}
                        </div>
                    </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col">
                    <header
                        className={`ex-preserve flex flex-wrap items-center justify-between gap-4 border-b px-5 py-4 sm:px-7 ${
                            isDark ? "border-slate-800/80 bg-[#0B1120]/80" : "border-slate-100 bg-white"
                        }`}
                    >
                        <div className="flex items-center gap-3">
                            <button
                                onClick={() => setMobileOpen(true)}
                                className={`ex-preserve flex h-10 w-10 items-center justify-center rounded-xl md:hidden ${
                                    isDark ? "bg-slate-800 text-slate-100" : "bg-slate-100 text-slate-800"
                                }`}
                                aria-label="Open menu"
                            >
                                <Menu className="h-5 w-5" />
                            </button>
                            <button
                                type="button"
                                onClick={() => setCollapsed((c) => !c)}
                                title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
                                className={`ex-preserve hidden h-9 w-9 items-center justify-center rounded-xl border transition md:flex ${
                                    isDark
                                        ? "border-slate-800 bg-slate-900/80 text-slate-300 hover:text-white"
                                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                                }`}
                            >
                                {collapsed ? <PanelLeftOpen className="h-4 w-4" /> : <PanelLeftClose className="h-4 w-4" />}
                            </button>
                            <div>
                                <div className="text-[11px] font-bold tracking-wide" style={{ color: presetMeta.accentHex }}>
                                    {meta.crumb}
                                </div>
                                <h1 className={`text-xl font-extrabold tracking-tight sm:text-2xl ${isDark ? "text-white" : "text-slate-900"}`}>
                                    {meta.title}
                                </h1>
                            </div>
                        </div>

                        <div className="flex items-center gap-2 sm:gap-2.5">
                            <ThemeToggle />

                            <Link
                                to="/notifications"
                                title="Inbox & Notifications"
                                className={`ex-preserve relative flex h-10 w-10 items-center justify-center rounded-full border transition duration-200 hover:-translate-y-0.5 ${
                                    isDark
                                        ? "border-slate-700/80 bg-slate-800/90 text-slate-100 hover:border-white/40"
                                        : "border-slate-200 bg-slate-900 text-white hover:bg-slate-800"
                                }`}
                            >
                                <Bell className="h-4 w-4" />
                                <span
                                    className={`vx-dot-pulse absolute right-2.5 top-2.5 h-2 w-2 rounded-full ring-2 ${
                                        isDark ? "ring-slate-800" : "ring-slate-900"
                                    }`}
                                    style={{ backgroundColor: presetMeta.accentHex }}
                                />
                            </Link>

                            <Link
                                to="/profile"
                                title="Profile & Settings"
                                className={`ex-preserve hidden h-10 w-10 items-center justify-center rounded-full border transition sm:flex ${
                                    isDark
                                        ? "border-slate-700/80 bg-slate-800/90 text-slate-100 hover:border-white/40"
                                        : "border-slate-200 bg-slate-900 text-white hover:bg-slate-800"
                                }`}
                            >
                                <Settings className="h-4 w-4" />
                            </Link>

                            <Link
                                to="/profile"
                                className={`ex-preserve flex items-center gap-2.5 rounded-full py-1 pl-1 pr-2.5 transition ${
                                    isDark ? "hover:bg-slate-800/70" : "hover:bg-slate-100"
                                }`}
                            >
                                <div
                                    className={`flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br ${presetMeta.ctaGradient} text-xs font-extrabold text-slate-950 shadow-sm`}
                                >
                                    {getInitials(user?.fullName)}
                                </div>
                                <div className="hidden text-left sm:block">
                                    <div className={`text-xs font-bold leading-tight ${isDark ? "text-slate-100" : "text-slate-900"}`}>
                                        {user?.fullName}
                                    </div>
                                    <div className={`text-[11px] font-medium ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                                        {roleLabel}
                                    </div>
                                </div>
                            </Link>
                        </div>
                    </header>

                    <main className={`ex-preserve flex-1 px-5 py-6 sm:px-7 ${isDark ? "bg-[#090E1B]" : "bg-[#F8FAFC]"}`}>
                        <div key={location.pathname} className="vx-page-enter">
                            <Outlet />
                        </div>
                    </main>

                    <footer
                        className={`ex-preserve flex flex-wrap items-center justify-between gap-3 border-t px-5 py-3.5 text-xs sm:px-7 ${
                            isDark ? "border-slate-800/80 bg-[#0B1120] text-slate-400" : "border-slate-100 bg-white text-slate-500"
                        }`}
                    >
                        <div className="flex flex-wrap items-center gap-4">
                            <span className={`font-semibold ${isDark ? "text-slate-300" : "text-slate-700"}`}>
                                Copyright © 2026 EventXpress
                            </span>
                            <Link to="/events" className="hover:opacity-80">Browse Events</Link>
                            <Link to="/bookings" className="hover:opacity-80">My Passes</Link>
                            <a href="http://localhost:8080/portal/login" target="_blank" rel="noreferrer" className="hover:opacity-80">
                                Servlet Portal
                            </a>
                        </div>
                        <div className={`text-[11px] ${isDark ? "text-slate-500" : "text-slate-400"}`}>
                            {presetMeta.label} • Java 17 • Spring Boot • React
                        </div>
                    </footer>
                </div>
            </div>
        </div>
    );
}
