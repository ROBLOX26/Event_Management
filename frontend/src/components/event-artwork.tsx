import type { EventCategory } from "@/lib/types";

interface EventArtworkProps {
    category: EventCategory;
    seed?: number;
    className?: string;
}

/**
 * Renders vibrant, atmospheric SVG cover artwork for event cards
 * so every event looks crisp and cohesive offline or online.
 */
export function EventArtwork({ category, seed = 1, className = "h-full w-full" }: EventArtworkProps) {
    const uid = `${category}-${seed}`;

    if (category === "CONCERT") {
        return (
            <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                    <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#1E1B5E" />
                        <stop offset="50%" stopColor="#4338CA" />
                        <stop offset="100%" stopColor="#EC4899" />
                    </linearGradient>
                    <radialGradient id={`glow-${uid}`} cx="50%" cy="42%" r="55%">
                        <stop offset="0%" stopColor="#E0F2FE" stopOpacity="0.95" />
                        <stop offset="45%" stopColor="#818CF8" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#1E1B5E" stopOpacity="0" />
                    </radialGradient>
                </defs>
                <rect width="400" height="240" fill={`url(#bg-${uid})`} />
                <circle cx="200" cy="105" r="115" fill={`url(#glow-${uid})`} />
                {/* Stage light beams */}
                <polygon points="105,240 185,35 215,35 295,240" fill="#F0ABFC" opacity="0.16" />
                <polygon points="30,240 160,15 190,15 140,240" fill="#93C5FD" opacity="0.18" />
                <polygon points="260,240 210,15 240,15 370,240" fill="#C4B5FD" opacity="0.18" />
                {/* Stars */}
                <circle cx="65" cy="48" r="2" fill="#FFF" opacity="0.8" />
                <circle cx="130" cy="30" r="1.5" fill="#FFF" opacity="0.7" />
                <circle cx="285" cy="42" r="2.2" fill="#FFF" opacity="0.85" />
                <circle cx="340" cy="70" r="1.5" fill="#FFF" opacity="0.65" />
                <circle cx="95" cy="82" r="1.5" fill="#FDE68A" opacity="0.8" />
                {/* Horizon & crowd silhouette */}
                <ellipse cx="200" cy="182" rx="165" ry="26" fill="#E0E7FF" opacity="0.22" />
                <path
                    d="M0,192 Q60,174 120,188 T240,185 T360,188 L400,192 L400,240 L0,240 Z"
                    fill="#14133B"
                    opacity="0.92"
                />
                <circle cx="200" cy="150" r="11" fill="#F8FAFC" opacity="0.9" />
                <path d="M188,186 C188,165 212,165 212,186 Z" fill="#1E1B4B" />
            </svg>
        );
    }

    if (category === "WORKSHOP") {
        return (
            <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                    <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#FDF2F8" />
                        <stop offset="50%" stopColor="#FCE7F3" />
                        <stop offset="100%" stopColor="#E0E7FF" />
                    </linearGradient>
                    <linearGradient id={`ribbon-${uid}`} x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="#EC4899" />
                        <stop offset="100%" stopColor="#8B5CF6" />
                    </linearGradient>
                </defs>
                <rect width="400" height="240" fill={`url(#bg-${uid})`} />
                {/* Architectural arches like Runway / Studio */}
                <path d="M-20,240 C40,70 150,40 230,130 C295,200 360,110 420,40 L420,240 Z" fill="#FBCFE8" opacity="0.55" />
                <path d="M-20,240 C70,110 180,90 270,170 C330,220 375,165 420,115 L420,240 Z" fill="#DDD6FE" opacity="0.5" />
                <circle cx="295" cy="78" r="46" fill="#FFFFFF" opacity="0.7" />
                {/* Studio card / screen */}
                <rect x="115" y="58" width="170" height="114" rx="16" fill="#FFFFFF" opacity="0.94" />
                <rect x="131" y="76" width="84" height="10" rx="5" fill={`url(#ribbon-${uid})`} />
                <rect x="131" y="96" width="136" height="8" rx="4" fill="#E2E8F0" />
                <rect x="131" y="112" width="112" height="8" rx="4" fill="#E2E8F0" />
                <rect x="131" y="134" width="56" height="22" rx="11" fill={`url(#ribbon-${uid})`} />
                <circle cx="255" cy="144" r="14" fill="#F3E8FF" />
                <circle cx="255" cy="144" r="6" fill="#EC4899" />
            </svg>
        );
    }

    if (category === "HACKATHON") {
        return (
            <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                    <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#311068" />
                        <stop offset="55%" stopColor="#7E22CE" />
                        <stop offset="100%" stopColor="#F472B6" />
                    </linearGradient>
                    <linearGradient id={`prism-${uid}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#F5D0FE" stopOpacity="0.95" />
                        <stop offset="100%" stopColor="#9333EA" stopOpacity="0.35" />
                    </linearGradient>
                </defs>
                <rect width="400" height="240" fill={`url(#bg-${uid})`} />
                {/* Glowing futuristic crystal pillars */}
                <polygon points="45,240 65,45 102,30 120,240" fill={`url(#prism-${uid})`} opacity="0.55" />
                <polygon points="125,240 142,20 185,48 178,240" fill={`url(#prism-${uid})`} opacity="0.7" />
                <polygon points="235,240 250,35 292,25 305,240" fill={`url(#prism-${uid})`} opacity="0.65" />
                <polygon points="312,240 330,55 372,72 385,240" fill={`url(#prism-${uid})`} opacity="0.5" />
                {/* Center glowing portal */}
                <ellipse cx="200" cy="212" rx="95" ry="18" fill="#F0ABFC" opacity="0.45" />
                <rect x="193" y="138" width="14" height="44" rx="7" fill="#1E1B4B" />
                <circle cx="200" cy="126" r="8" fill="#1E1B4B" />
                {/* Spark particles */}
                <circle cx="95" cy="95" r="2.5" fill="#FDF4FF" opacity="0.9" />
                <circle cx="215" cy="68" r="2" fill="#FDF4FF" opacity="0.85" />
                <circle cx="315" cy="105" r="2.5" fill="#F9A8D4" opacity="0.9" />
            </svg>
        );
    }

    // CONFERENCE (alternates between sleek sky/cloud gallery and bold futuristic summit)
    const alt = seed % 2 === 0;
    if (alt) {
        return (
            <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
                <defs>
                    <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#DBEAFE" />
                        <stop offset="55%" stopColor="#E0E7FF" />
                        <stop offset="100%" stopColor="#FAE8FF" />
                    </linearGradient>
                </defs>
                <rect width="400" height="240" fill={`url(#bg-${uid})`} />
                <circle cx="115" cy="110" r="68" fill="#FFFFFF" opacity="0.75" />
                <circle cx="185" cy="95" r="54" fill="#FFFFFF" opacity="0.85" />
                <circle cx="255" cy="118" r="62" fill="#F5F3FF" opacity="0.8" />
                <circle cx="325" cy="92" r="46" fill="#FFFFFF" opacity="0.7" />
                <rect x="0" y="178" width="400" height="62" fill="#EEF2FF" opacity="0.95" />
                <circle cx="145" cy="148" r="10" fill="#1E293B" />
                <rect x="137" y="160" width="16" height="32" rx="6" fill="#334155" />
                <circle cx="262" cy="150" r="9.5" fill="#1E293B" />
                <rect x="255" y="161" width="15" height="31" rx="6" fill="#475569" />
            </svg>
        );
    }

    return (
        <svg viewBox="0 0 400 240" className={className} preserveAspectRatio="xMidYMid slice" aria-hidden="true">
            <defs>
                <linearGradient id={`bg-${uid}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#EDE9FE" />
                    <stop offset="50%" stopColor="#E9D5FF" />
                    <stop offset="100%" stopColor="#FCE7F3" />
                </linearGradient>
                <linearGradient id={`orb-${uid}`} x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#C084FC" />
                    <stop offset="100%" stopColor="#EC4899" />
                </linearGradient>
            </defs>
            <rect width="400" height="240" fill={`url(#bg-${uid})`} />
            <circle cx="200" cy="115" r="76" fill={`url(#orb-${uid})`} opacity="0.22" />
            <circle cx="200" cy="115" r="52" fill="#FFFFFF" opacity="0.6" />
            <circle cx="200" cy="115" r="34" fill={`url(#orb-${uid})`} opacity="0.85" />
            <path d="M90,190 Q200,130 310,190" stroke="#7C3AED" strokeWidth="3" fill="none" opacity="0.35" />
            <circle cx="95" cy="72" r="16" fill="#FFFFFF" opacity="0.7" />
            <circle cx="315" cy="162" r="22" fill="#F9A8D4" opacity="0.45" />
        </svg>
    );
}
