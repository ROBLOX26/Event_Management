import { Bell, CalendarDays, LayoutDashboard, LogOut, ShieldCheck, Ticket, User, Users, Wrench } from "lucide-react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "@/providers/auth-provider";

export function AppLayout() {
    const { user, logout } = useAuth();
    const navigate = useNavigate();

    const isStaff = user?.role === "ADMIN" || user?.role === "ORGANIZER";

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        `flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium transition ${
            isActive ? "bg-sky-50 text-sky-700" : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`;

    return (
        <div className="flex min-h-screen bg-slate-50">
            <aside className="hidden w-64 flex-col border-r border-slate-200 bg-white p-4 md:flex">
                <div className="mb-6 flex items-center gap-2 px-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sky-600 text-white font-bold">EX</div>
                    <div>
                        <div className="font-bold text-slate-900">EventXpress</div>
                        <div className="text-xs text-slate-500">Online Event Platform</div>
                    </div>
                </div>

                <nav className="flex-1 space-y-1">
                    <NavLink to="/dashboard" className={linkClass}>
                        <LayoutDashboard className="h-4 w-4" /> Dashboard
                    </NavLink>
                    <NavLink to="/events" className={linkClass}>
                        <CalendarDays className="h-4 w-4" /> Browse Events
                    </NavLink>
                    <NavLink to="/bookings" className={linkClass}>
                        <Ticket className="h-4 w-4" /> My Bookings
                    </NavLink>
                    <NavLink to="/notifications" className={linkClass}>
                        <Bell className="h-4 w-4" /> Notifications
                    </NavLink>
                    <NavLink to="/profile" className={linkClass}>
                        <User className="h-4 w-4" /> Profile
                    </NavLink>

                    {isStaff && (
                        <>
                            <div className="pt-4 pb-1 px-3 text-xs font-semibold uppercase tracking-wider text-slate-400">
                                Organizer &amp; Admin
                            </div>
                            <NavLink to="/admin" end className={linkClass}>
                                <ShieldCheck className="h-4 w-4" /> Admin Overview
                            </NavLink>
                            <NavLink to="/admin/events" className={linkClass}>
                                <Wrench className="h-4 w-4" /> Manage Events
                            </NavLink>
                            <NavLink to="/admin/bookings" className={linkClass}>
                                <Ticket className="h-4 w-4" /> Check-In &amp; Orders
                            </NavLink>
                            <NavLink to="/admin/users" className={linkClass}>
                                <Users className="h-4 w-4" /> Users
                            </NavLink>
                        </>
                    )}
                </nav>

                <div className="border-t border-slate-200 pt-4">
                    <div className="mb-2 px-2">
                        <div className="text-sm font-semibold text-slate-900">{user?.fullName}</div>
                        <div className="text-xs text-slate-500">{user?.role} • {user?.email}</div>
                    </div>
                    <button
                        onClick={() => {
                            logout();
                            navigate("/login");
                        }}
                        className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-rose-600 hover:bg-rose-50"
                    >
                        <LogOut className="h-4 w-4" /> Sign out
                    </button>
                </div>
            </aside>

            <div className="flex flex-1 flex-col">
                <header className="flex items-center justify-between border-b border-slate-200 bg-white px-6 py-3 md:hidden">
                    <span className="font-bold text-sky-700">EventXpress</span>
                    <div className="flex items-center gap-3 text-sm">
                        <NavLink to="/events" className="text-slate-600">Events</NavLink>
                        <NavLink to="/bookings" className="text-slate-600">Bookings</NavLink>
                        <button onClick={logout} className="text-rose-600">Sign out</button>
                    </div>
                </header>
                <main className="mx-auto w-full max-w-6xl flex-1 p-6">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
