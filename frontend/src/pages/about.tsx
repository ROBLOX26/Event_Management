import { CheckCircle2, Lock, QrCode, Server, Smartphone } from "lucide-react";
import { Link } from "react-router-dom";

export function AboutPage() {
    return (
        <div className="space-y-8">
            <section className="vx-scale-in rounded-3xl border border-[#ECEAF6] bg-gradient-to-r from-[#F7F1FE] via-white to-[#F3F2FC] p-7 sm:p-10">
                <span className="vx-float inline-block rounded-full bg-[#FBE9FD] px-3.5 py-1 text-xs font-bold text-[#E255F2]">
                    About EventXpress
                </span>
                <h1 className="mt-3 text-3xl font-extrabold text-[#1B1B3A]">Plan. Manage. Celebrate.</h1>
                <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#4E5273]">
                    EventXpress is a unified full-stack Event Management &amp; Ticketing platform engineered with
                    Java 17, Spring Boot, MySQL, a responsive web portal, and a native Android staff &amp; attendee
                    companion app. Every reservation, payment, and gate check-in stays synchronized in real time.
                </p>
            </section>

            <section className="vx-stagger grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                <FeatureCard
                    icon={<Lock className="h-5 w-5 text-[#E255F2]" />}
                    title="ACID Seat Locking"
                    body="Pessimistic database locks guarantee zero double-booking even during flash ticket drops."
                />
                <FeatureCard
                    icon={<QrCode className="h-5 w-5 text-[#262B5C]" />}
                    title="Unique QR Passes"
                    body="Every confirmed reservation issues a cryptographically unique ticket code & QR payload."
                />
                <FeatureCard
                    icon={<Server className="h-5 w-5 text-[#8B5CF6]" />}
                    title="Unified Java Backend"
                    body="Spring Boot REST APIs, JDBC DAOs, and Jakarta Servlets share one relational MySQL schema."
                />
                <FeatureCard
                    icon={<Smartphone className="h-5 w-5 text-[#E255F2]" />}
                    title="Cross-Platform Ready"
                    body="Seamless experience across desktop browsers, mobile web, and native Android devices."
                />
            </section>

            <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#ECEAF6] bg-white p-6">
                <div className="space-y-1">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#1B1B3A]">
                        <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                        Ready to host or attend your next event?
                    </div>
                    <p className="text-xs text-[#8A8FA8]">Explore upcoming events or contact our team for custom venue partnerships.</p>
                </div>
                <div className="flex gap-3">
                    <Link to="/explore" className="rounded-full bg-[#F3F2FA] px-5 py-2.5 text-xs font-bold text-[#262B5C]">
                        Explore Events
                    </Link>
                    <Link to="/contact" className="rounded-full bg-gradient-to-r from-[#EA47C8] to-[#D946EF] px-5 py-2.5 text-xs font-bold text-white">
                        Contact Us
                    </Link>
                </div>
            </section>
        </div>
    );
}

function FeatureCard({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
    return (
        <div className="rounded-2xl border border-[#ECEAF6] bg-white p-5 shadow-[0_4px_18px_rgba(38,43,92,0.04)] transition duration-300 hover:-translate-y-1.5 hover:border-[#E255F2]/40 hover:shadow-[0_14px_30px_rgba(226,85,242,0.12)]">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#F4F0FF]">{icon}</div>
            <h2 className="mt-3 text-base font-bold text-[#1B1B3A]">{title}</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#4E5273]">{body}</p>
        </div>
    );
}
