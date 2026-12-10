import { Mail, MapPin, Phone, Send } from "lucide-react";
import { useState } from "react";
import { ApiError, api } from "@/lib/api";
import { useToast } from "@/providers/toast-provider";

export function ContactPage() {
    const { showToast } = useToast();
    const [form, setForm] = useState({ fullName: "", email: "", subject: "", message: "" });
    const [submitting, setSubmitting] = useState(false);
    const [sent, setSent] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);
        try {
            await api.submitContact(form);
            setSent(true);
            setForm({ fullName: "", email: "", subject: "", message: "" });
            showToast("Message sent! Our EventXpress team will respond shortly.");
        } catch (err) {
            showToast(err instanceof ApiError ? err.message : "Could not send message", "error");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="vx-stagger grid gap-6 lg:grid-cols-5">
            <div className="space-y-4 rounded-2xl border border-[#ECEAF6] bg-gradient-to-br from-[#F7F1FE] to-white p-6 transition duration-300 hover:-translate-y-0.5 lg:col-span-2">
                <span className="inline-block rounded-full bg-[#FBE9FD] px-3 py-1 text-[11px] font-bold text-[#E255F2]">
                    Contact Support
                </span>
                <h1 className="text-2xl font-extrabold text-[#1B1B3A]">Get in touch with EventXpress</h1>
                <p className="text-xs leading-relaxed text-[#4E5273]">
                    Have questions about group passes, hosting an event, or venue check-ins? Send us a note and our
                    organizers will review it directly in the admin console.
                </p>

                <div className="space-y-3 pt-2 text-xs text-[#4E5273]">
                    <div className="flex items-center gap-2.5">
                        <Mail className="h-4 w-4 text-[#E255F2]" />
                        <span>support@eventxpress.com</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                        <Phone className="h-4 w-4 text-[#E255F2]" />
                        <span>+91-98765-09901</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                        <MapPin className="h-4 w-4 text-[#E255F2]" />
                        <span>Tech Innovation Hub, Sector 126, Noida</span>
                    </div>
                </div>
            </div>

            <form
                onSubmit={handleSubmit}
                className="space-y-4 rounded-2xl border border-[#ECEAF6] bg-white p-6 shadow-[0_6px_22px_rgba(38,43,92,0.04)] lg:col-span-3"
            >
                <h2 className="text-lg font-extrabold text-[#1B1B3A]">Send a Message</h2>

                {sent && (
                    <div className="rounded-xl bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-700">
                        Thank you! Your inquiry has been saved to our database.
                    </div>
                )}

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#4E5273]">Full Name</label>
                        <input
                            required
                            minLength={2}
                            value={form.fullName}
                            onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                            className="w-full rounded-xl border border-[#ECEAF6] bg-[#F6F5FB] px-3.5 py-2.5 text-sm focus:border-[#E255F2] focus:bg-white focus:outline-none"
                        />
                    </div>
                    <div>
                        <label className="mb-1.5 block text-xs font-bold text-[#4E5273]">Email</label>
                        <input
                            type="email"
                            required
                            value={form.email}
                            onChange={(e) => setForm({ ...form, email: e.target.value })}
                            className="w-full rounded-xl border border-[#ECEAF6] bg-[#F6F5FB] px-3.5 py-2.5 text-sm focus:border-[#E255F2] focus:bg-white focus:outline-none"
                        />
                    </div>
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#4E5273]">Subject</label>
                    <input
                        required
                        minLength={3}
                        value={form.subject}
                        onChange={(e) => setForm({ ...form, subject: e.target.value })}
                        placeholder="Event partnership, ticket inquiry, feedback..."
                        className="w-full rounded-xl border border-[#ECEAF6] bg-[#F6F5FB] px-3.5 py-2.5 text-sm focus:border-[#E255F2] focus:bg-white focus:outline-none"
                    />
                </div>

                <div>
                    <label className="mb-1.5 block text-xs font-bold text-[#4E5273]">Message</label>
                    <textarea
                        required
                        minLength={10}
                        rows={4}
                        value={form.message}
                        onChange={(e) => setForm({ ...form, message: e.target.value })}
                        className="w-full rounded-xl border border-[#ECEAF6] bg-[#F6F5FB] px-3.5 py-2.5 text-sm focus:border-[#E255F2] focus:bg-white focus:outline-none"
                    />
                </div>

                <button
                    disabled={submitting}
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] px-6 py-3 text-xs font-bold text-white shadow-md shadow-pink-500/20 disabled:opacity-50"
                >
                    <Send className="h-3.5 w-3.5" />
                    <span>{submitting ? "Sending..." : "Send Message"}</span>
                </button>
            </form>
        </div>
    );
}
