import { Menu, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { ThemeToggle } from "@/components/theme-toggle";
import { useAuth } from "@/providers/auth-provider";
import { useTheme } from "@/providers/theme-provider";

export function PublicLayout() {
    const { user } = useAuth();
    const { isDark } = useTheme();
    const location = useLocation();
    const [open, setOpen] = useState(false);

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        `ex-preserve rounded-full px-3.5 py-2 text-xs font-bold transition ${
            isActive
                ? isDark
                    ? "bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/30"
                    : "bg-cyan-50 text-cyan-700 ring-1 ring-cyan-200"
                : isDark
                  ? "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
        }`;

    return (
        <div className={`ex-canvas-mesh min-h-screen ${isDark ? "text-slate-100" : "text-slate-900"}`}>
            <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6">
                <div
                    className={`ex-preserve overflow-hidden rounded-[24px] ${
                        isDark
                            ? "border border-slate-800/90 bg-[#0B1120]/95 shadow-[0_24px_70px_rgba(0,0,0,0.6)] backdrop-blur-xl"
                            : "border border-slate-200/80 bg-white shadow-[0_20px_60px_rgba(15,23,42,0.08)]"
                    }`}
                >
                    <header
                        className={`ex-preserve flex items-center justify-between gap-4 border-b px-5 py-4 sm:px-8 ${
                            isDark ? "border-slate-800/80" : "border-slate-100"
                        }`}
                    >
                        <Link to="/" className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400 via-teal-400 to-violet-500 text-slate-950 shadow-md shadow-cyan-500/20">
                                <Sparkles className="h-5 w-5" />
                            </div>
                            <div>
                                <div className={`text-lg font-extrabold tracking-tight ${isDark ? "text-white" : "text-slate-900"}`}>
                                    Event<span className="text-cyan-400">X</span>press
                                </div>
                                <div className={`text-[10px] font-semibold tracking-wide ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                                    Plan. Manage. Celebrate.
                                </div>
                            </div>
                        </Link>

                        <nav className="hidden items-center gap-1 md:flex">
                            <NavLink to="/" end className={linkClass}>Home</NavLink>
                            <NavLink to="/explore" className={linkClass}>Events</NavLink>
                            <NavLink to="/about" className={linkClass}>About Us</NavLink>
                            <NavLink to="/contact" className={linkClass}>Contact Us</NavLink>
                        </nav>

                        <div className="hidden items-center gap-2.5 md:flex">
                            <ThemeToggle />
                            {user ? (
                                <Link
                                    to={user.role === "ADMIN" || user.role === "ORGANIZER" ? "/admin" : "/dashboard"}
                                    className="ex-preserve rounded-full bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 px-5 py-2.5 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 transition hover:opacity-95"
                                >
                                    Open Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        to="/login"
                                        className={`ex-preserve rounded-full px-4 py-2 text-xs font-bold transition ${
                                            isDark
                                                ? "bg-slate-800 text-slate-200 hover:bg-slate-700"
                                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        }`}
                                    >
                                        Sign In
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="ex-preserve rounded-full bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 px-5 py-2 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/20 transition hover:opacity-95"
                                    >
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </div>

                        <div className="flex items-center gap-2 md:hidden">
                            <ThemeToggle compact />
                            <button
                                type="button"
                                onClick={() => setOpen((o) => !o)}
                                className={`ex-preserve flex h-10 w-10 items-center justify-center rounded-xl ${
                                    isDark ? "bg-slate-800 text-slate-100" : "bg-slate-100 text-slate-900"
                                }`}
                                aria-label="Toggle menu"
                            >
                                {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                            </button>
                        </div>
                    </header>

                    {open && (
                        <div
                            className={`ex-preserve flex flex-col gap-2 border-b px-5 py-4 md:hidden ${
                                isDark ? "border-slate-800 bg-slate-900/95" : "border-slate-100 bg-slate-50"
                            }`}
                        >
                            <NavLink to="/" end onClick={() => setOpen(false)} className={linkClass}>Home</NavLink>
                            <NavLink to="/explore" onClick={() => setOpen(false)} className={linkClass}>Events</NavLink>
                            <NavLink to="/about" onClick={() => setOpen(false)} className={linkClass}>About Us</NavLink>
                            <NavLink to="/contact" onClick={() => setOpen(false)} className={linkClass}>Contact Us</NavLink>
                            <div className="mt-2 flex gap-2">
                                <Link
                                    to="/login"
                                    onClick={() => setOpen(false)}
                                    className={`ex-preserve flex-1 rounded-full py-2 text-center text-xs font-bold ${
                                        isDark ? "bg-slate-800 text-slate-100" : "bg-slate-200 text-slate-800"
                                    }`}
                                >
                                    Sign In
                                </Link>
                                <Link
                                    to="/register"
                                    onClick={() => setOpen(false)}
                                    className="ex-preserve flex-1 rounded-full bg-gradient-to-r from-cyan-500 to-emerald-500 py-2 text-center text-xs font-bold text-slate-950"
                                >
                                    Register
                                </Link>
                            </div>
                        </div>
                    )}

                    <main className={`ex-preserve px-5 py-7 sm:px-8 ${isDark ? "bg-[#090E1B]" : "bg-[#F8FAFC]"}`}>
                        <div key={location.pathname} className="vx-page-enter">
                            <Outlet />
                        </div>
                    </main>

                    <footer
                        className={`ex-preserve flex flex-wrap items-center justify-between gap-3 border-t px-5 py-4 text-xs sm:px-8 ${
                            isDark ? "border-slate-800 bg-[#0B1120] text-slate-400" : "border-slate-100 bg-white text-slate-500"
                        }`}
                    >
                        <div className="flex flex-wrap items-center gap-4">
                            <span className={`font-bold ${isDark ? "text-slate-200" : "text-slate-700"}`}>Copyright © 2026 EventXpress</span>
                            <Link to="/about" className="hover:text-cyan-400">About</Link>
                            <Link to="/explore" className="hover:text-cyan-400">Events</Link>
                            <Link to="/contact" className="hover:text-cyan-400">Contact</Link>
                            <a href="http://localhost:8080/portal/login" target="_blank" rel="noreferrer" className="hover:text-cyan-400">
                                Java Servlet Portal
                            </a>
                        </div>
                        <span className={`text-[11px] font-semibold ${isDark ? "text-slate-500" : "text-slate-400"}`}>Plan. Manage. Celebrate.</span>
                    </footer>
                </div>
            </div>
        </div>
    );
}
