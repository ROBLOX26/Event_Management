import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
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
        <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <div className="mb-6">
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-sky-600 font-bold text-white">EX</div>
                    <h1 className="mt-3 text-2xl font-bold text-slate-900">Sign in to EventXpress</h1>
                    <p className="mt-1 text-sm text-slate-500">Manage events, book tickets, and access your passes.</p>
                </div>

                {error && <div className="mb-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">{error}</div>}

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Email address</label>
                        <input
                            type="email"
                            required
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1 block text-sm font-medium text-slate-700">Password</label>
                        <input
                            type="password"
                            required
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-sky-500 focus:outline-none"
                        />
                    </div>
                    <button
                        disabled={submitting}
                        className="w-full rounded-lg bg-sky-600 py-2.5 text-sm font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
                    >
                        {submitting ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <div className="mt-5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                    <div className="mb-1.5 font-semibold text-slate-700">Quick demo accounts:</div>
                    <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => fillDemo("aarav.s@example.com", "Attendee@123")} className="rounded bg-white px-2 py-1 border border-slate-200 hover:bg-slate-100">
                            Attendee
                        </button>
                        <button type="button" onClick={() => fillDemo("organizer@eventxpress.com", "Organizer@123")} className="rounded bg-white px-2 py-1 border border-slate-200 hover:bg-slate-100">
                            Organizer
                        </button>
                        <button type="button" onClick={() => fillDemo("admin@eventxpress.com", "Admin@123")} className="rounded bg-white px-2 py-1 border border-slate-200 hover:bg-slate-100">
                            Admin
                        </button>
                    </div>
                </div>

                <p className="mt-5 text-center text-sm text-slate-600">
                    New to EventXpress?{" "}
                    <Link to="/register" className="font-semibold text-sky-600 hover:underline">
                        Create an account
                    </Link>
                </p>
            </div>
        </div>
    );
}
