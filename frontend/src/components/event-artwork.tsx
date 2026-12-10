import type { EventCategory } from "@/lib/types";

interface EventArtworkProps {
    category: EventCategory;
    seed?: number;
    className?: string;
}

/**
 * Renders vibrant multi-color SVG cover artwork tailored per event category.
 */
export function EventArtwork({ category, seed = 1, className = "h-full w-full" }: EventArtworkProps) {
    const uid = `${category}-${seed}`;

    if (category === "CONCERT") {
        // Coral / Rose / Sunset Magenta stage lightshow
        return (
            <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                    <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#881337" />
                        <stop offset="50%" stopColor="#E11D48" />
                        <stop offset="100%" stopColor="#FB7185" />
                    </linearGradient>
                    <radialGradient id={`glow-${uid}`} cx="50%" cy="42%" r="55%">
                        <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.9" />
                        <stop offset="50%" stopColor="#F43F5E" stopOpacity="0.35" />
                        <stop offset="100%" stopColor="#881337" stopOpacity="0" />
                    </radialGradient>
                </defs>
                <rect width="400" height="240" fill={`url(#bg-${uid})`} />
                <circle cx="200" cy="105" r="115" fill={`url(#glow-${uid})`} />
                <polygon points="105,240 185,35 215,35 295,240" fill="#FDE68A" opacity="0.22" />
                <polygon points="30,240 160,15 190,15 140,240" fill="#FDA4AF" opacity="0.2" />
                <polygon points="260,240 210,15 240,15 370,240" fill="#FDBA74" opacity="0.2" />
                <circle cx="65" cy="48" r="2" fill="#FFF" opacity="0.85" />
                <circle cx="285" cy="42" r="2.2" fill="#FFF" opacity="0.85" />
                <circle cx="95" cy="82" r="1.5" fill="#FDE68A" opacity="0.9" />
                <path d="M0,192 Q60,174 120,188 T240,185 T360,188 L400,192 L400,240 L0,240 Z" fill="#4C0519" opacity="0.9" />
                <circle cx="200" cy="150" r="11" fill="#FEF3C7" opacity="0.95" />
            </svg>
        );
    }

    if (category === "WORKSHOP") {
        // Fresh Emerald / Mint / Teal studio card
        return (
            <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                    <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#ECFDF5" />
                        <stop offset="50%" stopColor="#CCFBF1" />
                        <stop offset="100%" stopColor="#D1FAE5" />
                    </linearGradient>
                    <linearGradient id={`ribbon-${uid}`} x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#10B981" />
                        <stop offset="100%" stopColor="#0EA5E9" />
                    </linearGradient>
                </defs>
                <rect width="400" height="240" fill={`url(#bg-${uid})`} />
                <path d="M-20,240 C40,70 150,40 230,130 C295,200 360,110 420,40 L420,240 Z" fill="#99F6E4" opacity="0.55" />
                <path d="M-20,240 C70,110 180,90 270,170 C330,220 375,165 420,115 L420,240 Z" fill="#6EE7B7" opacity="0.45" />
                <circle cx="295" cy="78" r="46" fill="#FFFFFF" opacity="0.75" />
                <rect x="115" y="58" width="170" height="114" rx="16" fill="#FFFFFF" opacity="0.96" />
                <rect x="131" y="76" width="84" height="10" rx="5" fill={`url(#ribbon-${uid})`} />
                <rect x="131" y="96" width="136" height="8" rx="4" fill="#E2E8F0" />
                <rect x="131" y="112" width="112" height="8" rx="4" fill="#E2E8F0" />
                <rect x="131" y="134" width="56" height="22" rx="11" fill={`url(#ribbon-${uid})`} />
                <circle cx="255" cy="144" r="14" fill="#D1FAE5" />
                <circle cx="255" cy="144" r="6" fill="#059669" />
            </svg>
        );
    }

    if (category === "HACKATHON") {
        // Warm Sunset Amber / Orange / Gold futuristic energy
        return (
            <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                    <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#7C2D12" />
                        <stop offset="55%" stopColor="#EA580C" />
                        <stop offset="100%" stopColor="#FBBF24" />
                    </linearGradient>
                    <linearGradient id={`prism-${uid}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#FEF3C7" stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#F59E0B" stopOpacity="0.35" />
                    </linearGradient>
                </defs>
                <rect width="400" height="240" fill={`url(#bg-${uid})`} />
                <polygon points="45,240 65,45 102,30 120,240" fill={`url(#prism-${uid})`} opacity="0.55" />
                <polygon points="125,240 142,20 185,48 178,240" fill={`url(#prism-${uid})`} opacity="0.7" />
                <polygon points="235,240 250,35 292,25 305,240" fill={`url(#prism-${uid})`} opacity="0.65" />
                <polygon points="312,240 330,55 372,72 385,240" fill={`url(#prism-${uid})`} opacity="0.5" />
                <ellipse cx="200" cy="212" rx="95" ry="18" fill="#FDE68A" opacity="0.45" />
                <rect x="193" y="138" width="14" height="44" rx="7" fill="#431407" />
                <circle cx="200" cy="126" r="8" fill="#431407" />
                <circle cx="95" cy="95" r="2.5" fill="#FFFBEB" opacity="0.9" />
                <circle cx="215" cy="68" r="2" fill="#FFFBEB" opacity="0.85" />
                <circle cx="315" cy="105" r="2.5" fill="#FDE68A" opacity="0.9" />
            </svg>
        );
    }

    // CONFERENCE — Crisp Sky Blue / Cyan / Indigo
    return (
        <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
                <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#E0F2FE" />
                    <stop offset="50%" stopColor="#BAE6FD" />
                    <stop offset="100%" stopColor="#C7D2FE" />
                </linearGradient>
                <linearGradient id={`orb-${uid}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#0284C7" />
                    <stop offset="100%" stopColor="#4F46E5" />
                </linearGradient>
            </defs>
            <rect width="400" height="240" fill={`url(#bg-${uid})`} />
            <circle cx="200" cy="115" r="78" fill={`url(#orb-${uid})`} opacity="0.18" />
            <circle cx="200" cy="115" r="52" fill="#FFFFFF" opacity="0.7" />
            <circle cx="200" cy="115" r="34" fill={`url(#orb-${uid})`} opacity="0.9" />
            <path d="M90,190 Q200,130 310,190" stroke="#0369A1" strokeWidth="3" fill="none" opacity="0.35" />
            <circle cx="95" cy="72" r="18" fill="#FFFFFF" opacity="0.75" />
            <circle cx="315" cy="162" r="22" fill="#38BDF8" opacity="0.35" />
        </svg>
    );
}
