import { createContext, useContext, useEffect, useState } from "react";

export type AppTheme = "dark" | "light";
export type ThemePresetId =
    | "midnight-cyber"
    | "obsidian-gold"
    | "crimson-pulse"
    | "aurora-forest"
    | "daylight-frost"
    | "royal-ivory";

export interface ThemePresetMeta {
    id: ThemePresetId;
    label: string;
    mode: AppTheme;
    swatch: string;
    accentHex: string;
    secondaryHex: string;
    tertiaryHex: string;
    ctaGradient: string;
    badgeCls: string;
    ringCls: string;
}

export const THEME_PRESETS: Record<ThemePresetId, ThemePresetMeta> = {
    "midnight-cyber": {
        id: "midnight-cyber",
        label: "Midnight Cyber",
        mode: "dark",
        swatch: "from-cyan-400 via-teal-400 to-violet-500",
        accentHex: "#22D3EE",
        secondaryHex: "#A78BFA",
        tertiaryHex: "#34D399",
        ctaGradient: "from-cyan-400 via-teal-400 to-emerald-400",
        badgeCls: "bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-400/35",
        ringCls: "ring-cyan-400",
    },
    "obsidian-gold": {
        id: "obsidian-gold",
        label: "Obsidian Gold",
        mode: "dark",
        swatch: "from-amber-400 via-yellow-400 to-orange-500",
        accentHex: "#FBBF24",
        secondaryHex: "#FB923C",
        tertiaryHex: "#34D399",
        ctaGradient: "from-amber-400 via-yellow-400 to-orange-400",
        badgeCls: "bg-amber-500/15 text-amber-300 ring-1 ring-amber-400/35",
        ringCls: "ring-amber-400",
    },
    "crimson-pulse": {
        id: "crimson-pulse",
        label: "Crimson Pulse",
        mode: "dark",
        swatch: "from-rose-500 via-pink-500 to-violet-500",
        accentHex: "#FB7185",
        secondaryHex: "#C084FC",
        tertiaryHex: "#38BDF8",
        ctaGradient: "from-rose-400 via-pink-500 to-fuchsia-500",
        badgeCls: "bg-rose-500/15 text-rose-300 ring-1 ring-rose-400/35",
        ringCls: "ring-rose-400",
    },
    "aurora-forest": {
        id: "aurora-forest",
        label: "Aurora Forest",
        mode: "dark",
        swatch: "from-emerald-400 via-teal-400 to-lime-400",
        accentHex: "#34D399",
        secondaryHex: "#2DD4BF",
        tertiaryHex: "#A3E635",
        ctaGradient: "from-emerald-400 via-teal-400 to-lime-400",
        badgeCls: "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-400/35",
        ringCls: "ring-emerald-400",
    },
    "daylight-frost": {
        id: "daylight-frost",
        label: "Daylight Frost",
        mode: "light",
        swatch: "from-sky-500 via-cyan-500 to-emerald-500",
        accentHex: "#0284C7",
        secondaryHex: "#0D9488",
        tertiaryHex: "#6366F1",
        ctaGradient: "from-sky-500 via-cyan-500 to-teal-500",
        badgeCls: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
        ringCls: "ring-sky-500",
    },
    "royal-ivory": {
        id: "royal-ivory",
        label: "Royal Ivory",
        mode: "light",
        swatch: "from-indigo-500 via-violet-500 to-rose-500",
        accentHex: "#4F46E5",
        secondaryHex: "#EC4899",
        tertiaryHex: "#059669",
        ctaGradient: "from-indigo-500 via-violet-500 to-fuchsia-500",
        badgeCls: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
        ringCls: "ring-indigo-500",
    },
};

interface ThemeContextValue {
    theme: AppTheme;
    preset: ThemePresetId;
    presetMeta: ThemePresetMeta;
    isDark: boolean;
    setPreset: (preset: ThemePresetId) => void;
    setTheme: (theme: AppTheme) => void;
    toggleTheme: () => void;
}

const MODE_KEY = "eventxpress.theme";
const PRESET_KEY = "eventxpress.themePreset";

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function getInitialPreset(): ThemePresetId {
    try {
        const saved = localStorage.getItem(PRESET_KEY) as ThemePresetId | null;
        if (saved && saved in THEME_PRESETS) return saved;
        const legacyMode = localStorage.getItem(MODE_KEY);
        if (legacyMode === "light") return "daylight-frost";
    } catch {
        /* ignore */
    }
    return "midnight-cyber";
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
    const [preset, setPresetState] = useState<ThemePresetId>(getInitialPreset);
    const presetMeta = THEME_PRESETS[preset];
    const theme = presetMeta.mode;

    useEffect(() => {
        const root = document.documentElement;
        root.setAttribute("data-theme", theme);
        root.setAttribute("data-theme-preset", preset);
        root.classList.toggle("dark", theme === "dark");
        root.style.colorScheme = theme;
        root.style.setProperty("--ex-accent", presetMeta.accentHex);
        root.style.setProperty("--ex-accent-2", presetMeta.secondaryHex);
        root.style.setProperty("--ex-accent-3", presetMeta.tertiaryHex);
        try {
            localStorage.setItem(MODE_KEY, theme);
            localStorage.setItem(PRESET_KEY, preset);
        } catch {
            /* ignore */
        }
    }, [theme, preset, presetMeta]);

    const setPreset = (next: ThemePresetId) => setPresetState(next);

    const setTheme = (nextMode: AppTheme) => {
        if (nextMode === "light" && presetMeta.mode !== "light") {
            setPresetState("daylight-frost");
        } else if (nextMode === "dark" && presetMeta.mode !== "dark") {
            setPresetState("midnight-cyber");
        }
    };

    const toggleTheme = () => setTheme(theme === "dark" ? "light" : "dark");

    return (
        <ThemeContext.Provider value={{ theme, preset, presetMeta, isDark: theme === "dark", setPreset, setTheme, toggleTheme }}>
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
    return ctx;
}
