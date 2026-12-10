import { Menu, Sparkles, X } from "lucide-react";
import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/providers/auth-provider";

export function PublicLayout() {
    const { user } = useAuth();
    const location = useLocation();
    const [open, setOpen] = useState(false);

    const linkClass = ({ isActive }: { isActive: boolean }) =>
        `rounded-full px-3.5 py-2 text-xs font-bold transition ${
            isActive ? "bg-[#FBE9FD] text-[#E255F2]" : "text-[#4E5273] hover:bg-[#F3F2FA] hover:text-[#1B1B3A]"
        }`;

    return (
        <div className="min-h-screen bg-[#F4F0FF] text-[#1B1B3A]">
            <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6">
                <div className="overflow-hidden rounded-[24px] bg-white shadow-[0_20px_60px_rgba(38,43,92,0.08)]">
                    {/* Public Top Navbar */}
                    <header className="flex items-center justify-between gap-4 border-b border-[#F2F1FA] px-5 py-4 sm:px-8">
                        <Link to="/" className="flex items-center gap-2.5">
                            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#EA47C8] to-[#9333EA] text-white shadow-md shadow-pink-500/20">
                                <Sparkles className="h-5 w-5" />
                            </div>
                            <div>
                                <div className="text-lg font-extrabold tracking-tight text-[#1B1B3A]">
                                    Event<span className="text-[#E255F2]">X</span>press
                                </div>
                                <div className="text-[10px] font-semibold tracking-wide text-[#8A8FA8]">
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
                            {user ? (
                                <Link
                                    to={user.role === "ADMIN" || user.role === "ORGANIZER" ? "/admin" : "/dashboard"}
                                    className="rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] px-5 py-2.5 text-xs font-bold text-white shadow-md shadow-pink-500/20 transition hover:opacity-95"
                                >
                                    Open Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        to="/login"
                                        className="rounded-full bg-[#F3F2FA] px-4 py-2 text-xs font-bold text-[#262B5C] transition hover:bg-[#E8E5F5]"
                                    >
                                        Sign In
                                    </Link>
                                    <Link
                                        to="/register"
                                        className="rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] px-5 py-2 text-xs font-bold text-white shadow-md shadow-pink-500/20 transition hover:opacity-95"
                                    >
                                        Get Started
                                    </Link>
                                </>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={() => setOpen((o) => !o)}
                            className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F3F2FA] text-[#1B1B3A] md:hidden"
                            aria-label="Toggle menu"
                        >
                            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
                        </button>
                    </header>

                    {open && (
                        <div className="flex flex-col gap-2 border-b border-[#F2F1FA] bg-[#FBFBFF] px-5 py-4 md:hidden">
                            <NavLink to="/" end onClick={() => setOpen(false)} className={linkClass}>Home</NavLink>
                            <NavLink to="/explore" onClick={() => setOpen(false)} className={linkClass}>Events</NavLink>
                            <NavLink to="/about" onClick={() => setOpen(false)} className={linkClass}>About Us</NavLink>
                            <NavLink to="/contact" onClick={() => setOpen(false)} className={linkClass}>Contact Us</NavLink>
                            <div className="mt-2 flex gap-2">
                                <Link to="/login" onClick={() => setOpen(false)} className="flex-1 rounded-full bg-[#F3F2FA] py-2 text-center text-xs font-bold text-[#262B5C]">Sign In</Link>
                                <Link to="/register" onClick={() => setOpen(false)} className="flex-1 rounded-full bg-[#E255F2] py-2 text-center text-xs font-bold text-white">Register</Link>
                            </div>
                        </div>
                    )}

                    <main className="bg-[#FCFCFF] px-5 py-7 sm:px-8">
                        <div key={location.pathname} className="vx-page-enter">
                            <Outlet />
                        </div>
                    </main>

                    <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#F2F1FA] bg-white px-5 py-4 text-xs text-[#8A8FA8] sm:px-8">
                        <div className="flex flex-wrap items-center gap-4">
                            <span className="font-bold text-[#4E5273]">Copyright © 2026 EventXpress</span>
                            <Link to="/about" className="hover:text-[#E255F2]">About</Link>
                            <Link to="/explore" className="hover:text-[#E255F2]">Events</Link>
                            <Link to="/contact" className="hover:text-[#E255F2]">Contact</Link>
                            <a href="http://localhost:8080/portal/login" target="_blank" rel="noreferrer" className="hover:text-[#E255F2]">
                                Java Servlet Portal
                            </a>
                        </div>
                        <span className="text-[11px] font-semibold text-[#A4A7BF]">Plan. Manage. Celebrate.</span>
                    </footer>
                </div>
            </div>
        </div>
    );
}
