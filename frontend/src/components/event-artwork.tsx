import type { EventCategory } from "@/lib/types";

interface EventArtworkProps {
    category: EventCategory;
    seed?: number;
    className?: string;
}

/**
 * Renders atmospheric neon architectural & stage mesh artwork per event category.
 */
export function EventArtwork({ category, seed = 1, className = "h-full w-full" }: EventArtworkProps) {
    const uid = `${category}-${seed}`;
    const shift = ((seed % 5) - 2) * 14;

    if (category === "CONCERT") {
        return (
            <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                    <linearGradient id={`c-bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#090617" />
                        <stop offset="50%" stopColor="#2E1065" />
                        <stop offset="100%" stopColor="#701A75" />
                    </linearGradient>
                    <radialGradient id={`c-spot-${uid}`} cx="50%" cy="35%" r="60%">
                        <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.65" />
                        <stop offset="45%" stopColor="#D946EF" stopOpacity="0.32" />
                        <stop offset="100%" stopColor="#090617" stopOpacity="0" />
                    </radialGradient>
                </defs>
                <rect width="400" height="240" fill={`url(#c-bg-${uid})`} />
                <circle cx={200 + shift} cy="85" r="130" fill={`url(#c-spot-${uid})`} />
                <polygon points={`${110 + shift},240 190,10 212,10 ${285 + shift},240`} fill="#22D3EE" opacity="0.16" />
                <polygon points={`20,240 155,0 178,0 ${135 + shift},240`} fill="#E879F9" opacity="0.14" />
                <polygon points={`${265 + shift},240 225,0 248,0 385,240`} fill="#A78BFA" opacity="0.16" />
                {/* Soundwave equalizer bars */}
                {[70, 92, 114, 136, 158, 180, 202, 224, 246, 268, 290, 312, 334].map((x, idx) => {
                    const h = 24 + ((idx * 19 + seed * 11) % 68);
                    return (
                        <rect
                            key={x}
                            x={x}
                            y={220 - h}
                            width="11"
                            height={h}
                            rx="5.5"
                            fill={idx % 2 === 0 ? "#22D3EE" : "#E879F9"}
                            opacity={0.45 + (idx % 3) * 0.16}
                        />
                    );
                })}
                <circle cx="80" cy="48" r="2.2" fill="#E0F2FE" opacity="0.85" />
                <circle cx="318" cy="60" r="2.5" fill="#F5D0FE" opacity="0.9" />
                <circle cx="205" cy="44" r="1.8" fill="#FFFFFF" opacity="0.85" />
            </svg>
        );
    }

    if (category === "WORKSHOP") {
        return (
            <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                    <linearGradient id={`w-bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#041517" />
                        <stop offset="55%" stopColor="#082F2C" />
                        <stop offset="100%" stopColor="#0F4C46" />
                    </linearGradient>
                    <linearGradient id={`w-code-${uid}`} x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#34D399" />
                        <stop offset="100%" stopColor="#22D3EE" />
                    </linearGradient>
                </defs>
                <rect width="400" height="240" fill={`url(#w-bg-${uid})`} />
                {/* Circuit traces */}
                <path d={`M0,62 H95 L125,92 H265`} stroke="#10B981" strokeWidth="1.5" fill="none" opacity="0.35" />
                <path d={`M400,178 H300 L268,144 H140`} stroke="#22D3EE" strokeWidth="1.5" fill="none" opacity="0.35" />
                <circle cx="265" cy="92" r="4" fill="#34D399" opacity="0.7" />
                <circle cx="140" cy="144" r="4" fill="#22D3EE" opacity="0.7" />
                <circle cx={305 + shift} cy="62" r="58" fill="#10B981" opacity="0.16" />
                {/* Glowing dark terminal frame */}
                <rect x="78" y="46" width="244" height="148" rx="16" fill="#0B1922" stroke="#14B8A6" strokeOpacity="0.4" strokeWidth="1.5" />
                <circle cx="98" cy="64" r="4" fill="#FB7185" />
                <circle cx="112" cy="64" r="4" fill="#FBBF24" />
                <circle cx="126" cy="64" r="4" fill="#34D399" />
                <rect x="98" y="84" width="112" height="9" rx="4.5" fill={`url(#w-code-${uid})`} />
                <rect x="98" y="104" width="186" height="7" rx="3.5" fill="#1E3A44" />
                <rect x="116" y="121" width="142" height="7" rx="3.5" fill="#22D3EE" opacity="0.45" />
                <rect x="116" y="138" width="166" height="7" rx="3.5" fill="#1E3A44" />
                <rect x="98" y="158" width="68" height="16" rx="8" fill={`url(#w-code-${uid})`} opacity="0.9" />
            </svg>
        );
    }

    if (category === "HACKATHON") {
        return (
            <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                    <linearGradient id={`h-bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#140905" />
                        <stop offset="55%" stopColor="#3B1506" />
                        <stop offset="100%" stopColor="#7C2D12" />
                    </linearGradient>
                    <linearGradient id={`h-beam-${uid}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FDE047" stopOpacity="0.9" />
                        <stop offset="100%" stopColor="#F97316" stopOpacity="0.18" />
                    </linearGradient>
                </defs>
                <rect width="400" height="240" fill={`url(#h-bg-${uid})`} />
                {/* Perspective cyber floor */}
                <path d="M0,192 L400,192 M40,240 L150,152 M125,240 L185,152 M275,240 L215,152 M360,240 L250,152" stroke="#FB923C" strokeOpacity="0.28" strokeWidth="1.2" />
                {/* Glowing monolith blades */}
                <polygon points={`${65 + shift},210 88,36 118,52 108,210`} fill={`url(#h-beam-${uid})`} opacity="0.55" />
                <polygon points={`${140 + shift},210 162,22 204,44 192,210`} fill={`url(#h-beam-${uid})`} opacity="0.72" />
                <polygon points={`${235 + shift},210 256,30 298,42 288,210`} fill={`url(#h-beam-${uid})`} opacity="0.6" />
                <circle cx={200 + shift} cy="116" r="56" fill="#F59E0B" opacity="0.18" />
                <polygon points={`${200 + shift},66 232,100 200,134 168,100`} fill="none" stroke="#FDE68A" strokeWidth="2.5" opacity="0.88" />
                <circle cx={200 + shift} cy="100" r="8" fill="#FEF08A" />
            </svg>
        );
    }

    // CONFERENCE — Deep Midnight Orbital Architecture
    return (
        <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
                <linearGradient id={`cf-bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#071024" />
                    <stop offset="55%" stopColor="#0E2247" />
                    <stop offset="100%" stopColor="#1E1B4B" />
                </linearGradient>
                <linearGradient id={`cf-orb-${uid}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#22D3EE" />
                    <stop offset="100%" stopColor="#818CF8" />
                </linearGradient>
            </defs>
            <rect width="400" height="240" fill={`url(#cf-bg-${uid})`} />
            {/* Architectural grid */}
            {[48, 96, 144, 192].map((y) => (
                <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="#38BDF8" strokeOpacity="0.1" strokeWidth="1" />
            ))}
            {[80, 160, 240, 320].map((x) => (
                <line key={x} x1={x} y1="0" x2={x} y2="240" stroke="#38BDF8" strokeOpacity="0.1" strokeWidth="1" />
            ))}
            <circle cx={200 + shift} cy="118" r="86" fill="none" stroke="#22D3EE" strokeOpacity="0.28" strokeWidth="1.5" strokeDasharray="6 6" />
            <circle cx={200 + shift} cy="118" r="58" fill="none" stroke="#818CF8" strokeOpacity="0.45" strokeWidth="2" />
            <circle cx={200 + shift} cy="118" r="34" fill={`url(#cf-orb-${uid})`} opacity="0.88" />
            <path d={`M40,188 Q200,${112 + shift} 360,188`} stroke="#22D3EE" strokeWidth="2" fill="none" opacity="0.55" />
            <circle cx={96} cy="64" r="5" fill="#22D3EE" opacity="0.85" />
            <circle cx={308} cy="154" r="6" fill="#A78BFA" opacity="0.85" />
        </svg>
    );
}
