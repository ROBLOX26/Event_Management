import { Sparkles } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ThemeToggle } from "@/components/theme-toggle";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/providers/auth-provider";
import { useToast } from "@/providers/toast-provider";

export function RegisterPage() {
    const { register } = useAuth();
    const { showToast } = useToast();
    const navigate = useNavigate();
    const [form, setForm] = useState({ fullName: "", email: "", phone: "", organization: "", password: "" });
    const [error, setError] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setSubmitting(true);
        try {
            await register(form);
            showToast("Account created!");
            navigate("/events");
        } catch (err) {
            setError(err instanceof ApiError ? err.message : "Could not create account.");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="ex-canvas-mesh relative flex min-h-screen items-center justify-center px-4 py-8">
            <div className="absolute right-5 top-5">
                <ThemeToggle />
            </div>
            <div className="vx-scale-in ex-glass w-full max-w-md rounded-3xl p-8 shadow-[0_24px_70px_rgba(0,0,0,0.35)]">
                <div className="mb-5">
                    <div className="vx-float inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-cyan-400 via-teal-400 to-violet-500 text-slate-950 shadow-md shadow-cyan-500/25">
                        <Sparkles className="h-5 w-5" />
                    </div>
                    <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#1C214C]">
                        Create your account
                    </h1>
                    <p className="mt-1 text-xs font-medium text-[#8B8FA8]">
                        Join upcoming conferences, workshops, concerts, and hackathons.
                    </p>
                </div>

                {error && (
                    <div className="mb-4 rounded-xl bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-700">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-3.5">
                    <div>
                        <label className="mb-1 block text-xs font-bold text-[#3B3F6B]">Full Name</label>
                        <input
                            required
                            value={form.fullName}
                            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-bold text-[#3B3F6B]">Email</label>
                        <input
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-bold text-[#3B3F6B]">Phone</label>
                        <input
                            required
                            value={form.phone}
                            onChange={(e) => setForm({ ...form, phone: e.target.value })}
                            placeholder="+91-9876543210"
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-bold text-[#3B3F6B]">Organization / University</label>
                        <input
                            value={form.organization}
                            onChange={(e) => setForm({ ...form, organization: e.target.value })}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-bold text-[#3B3F6B]">Password</label>
                        <input
                            type="password"
                            required
                            minLength={6}
                            value={form.password}
                            onChange={(e) => setForm({ ...form, password: e.target.value })}
                            className="w-full rounded-xl border border-[#EAE8F5] bg-[#F8F7FC] px-3.5 py-2.5 text-sm text-[#1C214C] focus:border-[#EA47C8] focus:bg-white focus:outline-none"
                        />
                    </div>
                    <button
                        disabled={submitting}
                        className="ex-preserve w-full rounded-full bg-gradient-to-r from-cyan-500 via-teal-500 to-emerald-500 py-3 text-xs font-bold text-slate-950 shadow-md shadow-cyan-500/25 transition hover:opacity-95 disabled:opacity-50"
                    >
                        {submitting ? "Creating account..." : "Sign up"}
                    </button>
                </form>

                <p className="mt-5 text-center text-xs font-medium text-[#6E7292]">
                    Already registered?{" "}
                    <Link to="/login" className="font-bold text-cyan-400 hover:underline">
                        Sign in
                    </Link>
                </p>
            </div>
        </div>
    );
}
