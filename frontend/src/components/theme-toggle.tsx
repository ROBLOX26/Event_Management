import { Check, ChevronDown, Moon, Palette, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { THEME_PRESETS, type ThemePresetId, useTheme } from "@/providers/theme-provider";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
    const { isDark, preset, presetMeta, setPreset, toggleTheme } = useTheme();
    const [open, setOpen] = useState(false);
    const wrapRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const onClickOutside = (e: MouseEvent) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
                setOpen(false);
            }
        };
        document.addEventListener("mousedown", onClickOutside);
        return () => document.removeEventListener("mousedown", onClickOutside);
    }, []);

    return (
        <div ref={wrapRef} className="relative flex items-center gap-1.5">
            {/* Theme Studio Palette Dropdown */}
            <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-expanded={open}
                title="Choose Color Theme Preset"
                className={`ex-preserve inline-flex items-center gap-2 rounded-full border px-3 py-2 text-xs font-bold transition duration-200 hover:-translate-y-0.5 ${
                    isDark
                        ? "border-slate-700/80 bg-slate-900/90 text-slate-100 hover:border-cyan-400/50"
                        : "border-slate-200 bg-slate-100 text-slate-800 hover:border-sky-400/60 hover:bg-white"
                }`}
            >
                <span className={`h-3.5 w-3.5 rounded-full bg-gradient-to-tr ${presetMeta.swatch} shadow-sm`} />
                {!compact && <span className="hidden sm:inline">{presetMeta.label}</span>}
                {compact && <Palette className="h-3.5 w-3.5" />}
                <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? "rotate-180" : ""}`} />
            </button>

            {/* Quick Dark / Light Flip Button */}
            {!compact && (
                <button
                    type="button"
                    onClick={toggleTheme}
                    aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
                    title={isDark ? "Quick Switch: Light Mode" : "Quick Switch: Dark Mode"}
                    className={`ex-preserve flex h-9 w-9 items-center justify-center rounded-full border transition duration-200 hover:-translate-y-0.5 ${
                        isDark
                            ? "border-slate-700/80 bg-slate-900/90 text-amber-300 hover:border-amber-400/50"
                            : "border-slate-200 bg-white text-slate-800 hover:border-slate-400"
                    }`}
                >
                    {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
                </button>
            )}

            {/* Theme Studio Popover */}
            {open && (
                <div
                    className={`ex-preserve vx-scale-in absolute right-0 top-12 z-50 w-64 rounded-2xl border p-2.5 shadow-2xl backdrop-blur-xl ${
                        isDark ? "border-slate-700/90 bg-slate-900/95 text-slate-100" : "border-slate-200 bg-white/95 text-slate-900"
                    }`}
                >
                    <div className={`px-2 py-1.5 text-[10px] font-extrabold uppercase tracking-wider ${isDark ? "text-slate-400" : "text-slate-500"}`}>
                        Theme Studio (6 Presets)
                    </div>
                    <div className="mt-1 space-y-1">
                        {(Object.keys(THEME_PRESETS) as ThemePresetId[]).map((id) => {
                            const item = THEME_PRESETS[id];
                            const selected = preset === id;
                            return (
                                <button
                                    key={id}
                                    type="button"
                                    onClick={() => {
                                        setPreset(id);
                                        setOpen(false);
                                    }}
                                    className={`ex-preserve flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-left text-xs font-bold transition ${
                                        selected
                                            ? isDark
                                                ? "bg-slate-800 text-white ring-1 ring-white/20"
                                                : "bg-slate-100 text-slate-900 ring-1 ring-slate-300"
                                            : isDark
                                              ? "text-slate-300 hover:bg-slate-800/70"
                                              : "text-slate-700 hover:bg-slate-50"
                                    }`}
                                >
                                    <span className="flex items-center gap-2.5">
                                        <span className={`h-4 w-4 rounded-full bg-gradient-to-tr ${item.swatch} shadow-sm`} />
                                        <span>{item.label}</span>
                                    </span>
                                    <span className="flex items-center gap-1.5">
                                        <span
                                            className={`rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase ${
                                                item.mode === "dark"
                                                    ? "bg-slate-950/60 text-slate-300"
                                                    : "bg-amber-100 text-amber-800"
                                            }`}
                                        >
                                            {item.mode}
                                        </span>
                                        {selected && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}
        </div>
    );
}
