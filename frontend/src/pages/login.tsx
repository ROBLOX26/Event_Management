import { Sparkles } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ThemeToggle } from "@/components/theme-toggle";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/providers/toast-provider";

export function LoginPage() {
    const { login } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const [email, setEmail] = useState("aarav.s@example.com");
    const [password, setPassword] = useState("Attendee@123");
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            const user = await login(email, password);
            showToast(`Welcome back, ${user.fullName}`);
            navigate(user.role === "ADMIN" || user.role === "ORGANIZER" ? "/admin" : "/dashboard");
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Could not sign in.");
        } finally {
            setSubmitting(false);
        }
    };

    const fillDemo = (demoEmail: string, demoPassword: string) => {
        setEmail(demoEmail);
        setPassword(demoPassword);
    };

    return (
        <div className="ex-canvas-mesh relative flex min-h-screen items-center justify-center px-4 py-8">
            <div className="absolute right-5 top-5">
                <ThemeToggle />
            </div>
            <div className="vx-scale-in ex-glass w-full max-w-md rounded-3xl p-8 shadow-[0_24px_70px_rgba(0,0,0,0.35)]">
                <div className="mb-6">
                    <div className="vx-float inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-teal-400 to-violet-500 text-slate-950 shadow-md shadow-cyan-500/25">
                        <Sparkles className="h-5 w-5" />
                    </div>
                    <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#1C214C]">
                        Sign in to Event<span className="text-cyan-400">X</span>press
                    </h1>
                    <p className="mt-1 text-xs font-medium text-[#8B8FA8]">
                        Manage events, reserve passes, and track live check-ins.
                    </p>
                </div>

                {error && (
                    <div className="mb-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Email address</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#3B3F6B]">Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>
                    <button
                        disabled={submitting}
                        className="ex-preserve w-full rounded-full bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 py-3 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/25 transition hover:opacity-95 disabled:opacity-50"
                    >
                        {submitting ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <div className="mt-5 rounded-2xl bg-[#F6F5FB] p-3.5 text-xs text-[#5B5E7D]">
                    <div className="mb-2 font-bold text-[#1C214C]">Quick demo accounts:</div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => fillDemo("aarav.s@example.com", "Attendee@123")}
                            className="rounded-full border border-[#EAE8F5] bg-white px-3 py-1 font-semibold text-[#252B61] transition hover:border-[#EA47C8] hover:text-[#EA47C8]"
                        >
                            Attendee
                        </button>
                        <button
                            type="button"
                            onClick={() => fillDemo("organizer@eventxpress.com", "Organizer@123")}
                            className="rounded-full border border-[#EAE8F5] bg-white px-3 py-1 font-semibold text-[#252B61] transition hover:border-[#EA47C8] hover:text-[#EA47C8]"
                        >
                            Organizer
                        </button>
                        <button
                            type="button"
                            onClick={() => fillDemo("admin@eventxpress.com", "Admin@123")}
                            className="rounded-full border border-[#EAE8F5] bg-white px-3 py-1 font-semibold text-[#252B61] transition hover:border-[#EA47C8] hover:text-[#EA47C8]"
                        >
                            Admin
                        </button>
                    </div>
                </div>

                <p className="mt-5 text-center text-xs font-medium text-[#6E7292]">
                    New to EventXpress?{" "}
                    <Link to="/register" className="font-bold text-cyan-400 hover:underline">
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
}
