import { useEffect, useState } from "react";

interface AnimatedNumberProps {
    value: number;
    durationMs?: number;
    formatter?: (n: number) => string;
}

/**
 * Smoothly eases a numeric KPI from 0 to target value on mount or value change.
 */
export function AnimatedNumber({ value, durationMs = 700, formatter }: AnimatedNumberProps) {
    const [display, setDisplay] = useState(0);

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
            setDisplay(value);
            return;
        }
        let rafId = 0;
        const start = performance.now();
        const from = 0;

        const tick = (now: number) => {
            const elapsed = now - start;
            const t = Math.min(1, elapsed / durationMs);
            // easeOutCubic
            const eased = 1 - Math.pow(1 - t, 3);
            setDisplay(from + (value - from) * eased);
            if (t < 1) {
                rafId = requestAnimationFrame(tick);
            } else {
                setDisplay(value);
            }
        };

        rafId = requestAnimationFrame(tick);
        return () => cancelAnimationFrame(rafId);
    }, [value, durationMs]);

    return <>{formatter ? formatter(display) : Math.round(display)}</>;
}
