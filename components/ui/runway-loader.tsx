"use client";

/**
 * Displays an airplane loader moving along a runway timeline.
 * Progress advances through staged labels before the sequence restarts.
 * Styled with the GN-OTA navy/sky/gold palette.
 */

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

function Airplane({ isDark }: { isDark: boolean }) {
  const bodyTop = isDark ? "#f2f8fd" : "#e6f2fb";
  const bodyMid = isDark ? "#ffffff" : "#ffffff";
  const bodyBot = isDark ? "#c8dff2" : "#b8d7f0";
  const wingLight = isDark ? "#eaf4fc" : "#d8ebf9";
  const wingDark = isDark ? "#7db7e4" : "#5fb2e4";
  const tail = isDark ? "#5fb2e4" : "#286caf";
  const nose = isDark ? "#ffffff" : "#eff7fc";

  return (
    <svg
      className="h-auto w-[52px] sm:w-[72px]"
      viewBox="0 0 72 46"
      fill="none"
      aria-hidden="true"
      style={{
        filter: isDark
          ? "drop-shadow(0 4px 12px rgba(16,68,112,0.75)) drop-shadow(0 2px 4px rgba(0,0,0,0.45))"
          : "drop-shadow(0 3px 8px rgba(24,76,132,0.32)) drop-shadow(0 1px 3px rgba(16,68,112,0.2))",
      }}
    >
      <defs>
        <linearGradient id="rl-body" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={bodyTop} />
          <stop offset="40%" stopColor={bodyMid} />
          <stop offset="100%" stopColor={bodyBot} />
        </linearGradient>
        <linearGradient id="rl-wing-t" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor={wingLight} />
          <stop offset="100%" stopColor={wingDark} />
        </linearGradient>
        <linearGradient id="rl-wing-b" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={wingLight} />
          <stop offset="100%" stopColor={wingDark} />
        </linearGradient>
      </defs>

      <path d="M44,21 L28,21 L8,2 L18,0 Z" fill="url(#rl-wing-t)" />
      <path d="M44,25 L28,25 L8,44 L18,46 Z" fill="url(#rl-wing-b)" />

      <path d="M8,21 L2,14 L6,14 L12,21 Z" fill={tail} />
      <path d="M8,25 L2,32 L6,32 L12,25 Z" fill={tail} />

      <ellipse cx="34" cy="23" rx="29" ry="7" fill="url(#rl-body)" />

      <path
        d="M61,19.5 C66,21.5 67.5,23 67,23 C67.5,23 66,24.5 61,26.5 L58,23 Z"
        fill={nose}
      />

      <ellipse cx="57" cy="23" rx="4" ry="3" fill="#286caf" opacity="0.92" />
    </svg>
  );
}

type Phase = "taxiing" | "takeoff" | "resetting";

export function RunwayLoader({
  label = "Menyiapkan halaman",
  takeoffLabel = "Meluncur!",
  className = "min-h-dvh",
}: {
  label?: string;
  takeoffLabel?: string;
  className?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isDark, setIsDark] = useState(() =>
    typeof window !== "undefined"
      ? document.documentElement.classList.contains("dark")
      : false,
  );

  useIsomorphicLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const check = () => {
      const card = el.closest("[data-card-theme]");
      setIsDark(
        card
          ? card.classList.contains("dark")
          : document.documentElement.classList.contains("dark"),
      );
    };
    check();
    const observer = new MutationObserver(check);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    const cardWrapper = el.closest("[data-card-theme]");
    if (cardWrapper) {
      observer.observe(cardWrapper, {
        attributes: true,
        attributeFilter: ["class"],
      });
    }
    return () => observer.disconnect();
  }, []);

  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<Phase>("taxiing");
  const [cycle, setCycle] = useState(0);

  const rafRef = useRef<number>(0);
  const startRef = useRef<number | undefined>(undefined);
  const aliveRef = useRef(true);
  const disappearedRef = useRef(false);

  const WALL_PCT = 91;

  useEffect(() => {
    aliveRef.current = true;
    disappearedRef.current = false;
    const TAXI_MS = 5500;

    function tick(ts: number) {
      if (!aliveRef.current) return;
      if (!startRef.current) startRef.current = ts;
      const t = Math.min((ts - startRef.current) / TAXI_MS, 1);

      const eased =
        t <= 0.75
          ? (t / 0.75) * 82
          : 82 + (1 - Math.pow(1 - (t - 0.75) / 0.25, 2)) * 18;
      const p = Math.min(eased, 100);
      setProgress(p);

      if (p >= WALL_PCT && !disappearedRef.current) {
        disappearedRef.current = true;
        setPhase("takeoff");
      }

      if (p < 100) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        setTimeout(() => {
          if (!aliveRef.current) return;
          setPhase("resetting");
          setTimeout(() => {
            if (!aliveRef.current) return;
            disappearedRef.current = false;
            startRef.current = undefined;
            setProgress(0);
            setPhase("taxiing");
            setCycle((c) => c + 1);
            rafRef.current = requestAnimationFrame(tick);
          }, 400);
        }, 600);
      }
    }

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      aliveRef.current = false;
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const planePct = Math.min(progress, WALL_PCT);

  const trackBg = isDark
    ? "linear-gradient(to bottom, #184c84, #104470)"
    : "linear-gradient(to bottom, #d4e6f5, #bdd7ee)";
  const trackShadow = isDark
    ? "inset 0 4px 12px rgba(0,0,0,0.65), inset 0 -1px 3px rgba(255,255,255,0.06), 0 2px 8px rgba(0,0,0,0.4)"
    : "inset 0 3px 8px rgba(16,68,112,0.18), inset 0 -1px 3px rgba(255,255,255,0.6), 0 2px 6px rgba(24,76,132,0.1)";
  const dashColor = isDark
    ? "rgba(255,255,255,0.24)"
    : "rgba(255,255,255,0.72)";

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      aria-label={label}
      className={`flex w-full items-center justify-center ${className}`}
      style={{ background: isDark ? "#0d253f" : "#eff7fc" }}
    >
      <div className="flex w-full max-w-[440px] flex-col items-center gap-4 px-4 sm:gap-6 sm:px-6">
        <div
          className="relative h-11 w-full overflow-visible rounded-full sm:h-14"
          style={{ background: trackBg, boxShadow: trackShadow }}
        >
          <div
            className="pointer-events-none absolute top-1/2 -translate-y-px"
            style={{
              left: 18,
              right: 18,
              height: 2,
              backgroundImage: `repeating-linear-gradient(to right, ${dashColor} 0, ${dashColor} 10px, transparent 10px, transparent 24px)`,
            }}
          />

          <div
            className="absolute inset-y-0 left-0 rounded-full"
            style={{
              width: `${progress}%`,
              background:
                "linear-gradient(to right, #104470, #286caf 55%, #5fb2e4)",
              boxShadow: "inset 0 1px 3px rgba(255,255,255,0.2)",
            }}
          />

          {phase === "taxiing" && progress > 30 && (
            <motion.div
              className="pointer-events-none absolute top-1/2 -translate-y-1/2 rounded-full"
              style={{
                right: `calc(${100 - planePct}% + 26px)`,
                width: Math.min(((progress - 30) / 70) * 56, 56),
                height: 22,
                background:
                  "radial-gradient(ellipse at right, rgba(248,192,64,0.45), transparent)",
                filter: "blur(8px)",
              }}
              animate={{ opacity: [0.3, 0.78, 0.2, 0.68, 0.3] }}
              transition={{ duration: 0.2, repeat: Infinity }}
            />
          )}

          <AnimatePresence>
            {phase !== "resetting" && (
              <div
                key={`plane-${cycle}`}
                className="pointer-events-none absolute top-1/2 z-20"
                style={{
                  left: `${planePct}%`,
                  transform: "translateX(-50%) translateY(-50%)",
                }}
              >
                {phase === "taxiing" ? (
                  <Airplane isDark={isDark} />
                ) : (
                  <motion.div
                    initial={{ opacity: 1, x: 0, scale: 1 }}
                    animate={{ opacity: 0, x: 120, scale: 1.8 }}
                    transition={{ duration: 0.7, ease: "easeIn" }}
                  >
                    <Airplane isDark={isDark} />
                  </motion.div>
                )}
              </div>
            )}
          </AnimatePresence>
        </div>

        <div className="flex flex-col items-center gap-1">
          <div className="flex items-baseline gap-1">
            <span
              className="font-heading text-2xl font-bold tabular-nums sm:text-[28px]"
              style={{ color: isDark ? "#eff7fc" : "#104470" }}
            >
              {Math.round(progress)}
            </span>
            <span
              className="text-sm font-semibold sm:text-base"
              style={{ color: isDark ? "#9ecae9" : "#286caf" }}
            >
              %
            </span>
          </div>
          <span
            className="text-[10px] font-semibold uppercase tracking-widest sm:text-[11px]"
            style={{ color: isDark ? "#8fb9db" : "#5a728a" }}
          >
            {phase === "takeoff"
              ? takeoffLabel
              : phase === "resetting"
                ? "..."
                : label}
          </span>
        </div>
      </div>
    </div>
  );
}

export default RunwayLoader;
