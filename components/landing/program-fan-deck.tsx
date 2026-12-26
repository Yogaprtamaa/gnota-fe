"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  MapPin,
  Pause,
  Play,
} from "lucide-react";
import { formatRupiahCompact } from "@/lib/format";
import { projectStatusMeta } from "@/lib/status";
import { cn } from "@/lib/utils";
import type { Proyek } from "@/types/domain";

export interface ProgramCardTheme {
  image: string;
  tag: string;
  surface: string;
  sunburstBg: string;
  sunburstRay: string;
  ambient: string;
  pillBg: string;
}

export const PROGRAM_CARD_THEMES: Record<string, ProgramCardTheme> = {
  "prj-01": {
    image: "/images/impact-students.jpg",
    tag: "Beasiswa Pendidikan",
    surface: "#184c84",
    sunburstBg: "#e9f5fd",
    sunburstRay: "#d1eafa",
    ambient: "rgba(95, 178, 228, 0.24)",
    pillBg: "rgba(255, 255, 255, 0.18)",
  },
  "prj-02": {
    image: "/images/impact-community.jpg",
    tag: "Fasilitas Belajar",
    surface: "#286caf",
    sunburstBg: "#fef7e3",
    sunburstRay: "#fae7b2",
    ambient: "rgba(248, 192, 64, 0.24)",
    pillBg: "rgba(255, 255, 255, 0.2)",
  },
  "prj-03": {
    image: "/images/program-community.jpg",
    tag: "Kesehatan Desa",
    surface: "#1e7e4a",
    sunburstBg: "#e7f6ee",
    sunburstRay: "#c9ebd8",
    ambient: "rgba(30, 126, 74, 0.2)",
    pillBg: "rgba(255, 255, 255, 0.18)",
  },
  "prj-04": {
    image: "/images/program-skills.jpg",
    tag: "Vokasi Pemuda",
    surface: "#104470",
    sunburstBg: "#e6f0fa",
    sunburstRay: "#c9def5",
    ambient: "rgba(40, 108, 175, 0.22)",
    pillBg: "rgba(255, 255, 255, 0.18)",
  },
  "prj-05": {
    image: "/images/hero-hands.jpg",
    tag: "Tanggap Darurat",
    surface: "#2c689c",
    sunburstBg: "#ebf6fc",
    sunburstRay: "#d0e9f7",
    ambient: "rgba(95, 178, 228, 0.22)",
    pillBg: "rgba(255, 255, 255, 0.2)",
  },
};

const DEFAULT_THEME: ProgramCardTheme = {
  image: "/images/impact-community.jpg",
  tag: "Program Yayasan",
  surface: "#184c84",
  sunburstBg: "#eaf5fd",
  sunburstRay: "#d4ebfa",
  ambient: "rgba(95, 178, 228, 0.22)",
  pillBg: "rgba(255, 255, 255, 0.18)",
};

const REST_SUNBURST = {
  bg: "#eff7fc",
  ray: "#dff0fa",
};

/** 12 soft curved pinwheel wedges radiating from center (echoes reference sunburst) */
const SUNBURST_PATHS: string[] = Array.from({ length: 12 }, (_, k) => {
  const R = 950;
  const a0 = ((k * 30) * Math.PI) / 180;
  const a1 = ((k * 30 + 15) * Math.PI) / 180;
  const bend = (14 * Math.PI) / 180;

  const cx0 = (Math.cos(a0 + bend) * R * 0.52).toFixed(1);
  const cy0 = (Math.sin(a0 + bend) * R * 0.52).toFixed(1);
  const x0 = (Math.cos(a0) * R).toFixed(1);
  const y0 = (Math.sin(a0) * R).toFixed(1);

  const x1 = (Math.cos(a1) * R).toFixed(1);
  const y1 = (Math.sin(a1) * R).toFixed(1);
  const cx1 = (Math.cos(a1 + bend) * R * 0.52).toFixed(1);
  const cy1 = (Math.sin(a1 + bend) * R * 0.52).toFixed(1);

  return `M 0 0 Q ${cx0} ${cy0} ${x0} ${y0} A ${R} ${R} 0 0 1 ${x1} ${y1} Q ${cx1} ${cy1} 0 0 Z`;
});

export interface ProgramFanDeckProps {
  projects: Proyek[];
}

export function ProgramFanDeck({ projects }: ProgramFanDeckProps) {
  const [filter, setFilter] = useState<
    "semua" | "berjalan" | "siap" | "selesai"
  >("semua");
  /** null = symmetric resting hand with rounded stage visible; number = Velin 3D spotlight mode */
  const [spotlightIndex, setSpotlightIndex] = useState<number | null>(null);
  const [isCompact, setIsCompact] = useState(false);
  const [inView, setInView] = useState(false);
  const [autoPlay, setAutoPlay] = useState(true);
  const [pointerInsideDeck, setPointerInsideDeck] = useState(false);
  const [pointerOnHeader, setPointerOnHeader] = useState(false);

  const sectionRef = useRef<HTMLElement | null>(null);
  const stageFrameRef = useRef<HTMLDivElement | null>(null);
  const headerRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const veilRefs = useRef<(HTMLDivElement | null)[]>([]);
  const swipeStartX = useRef<number | null>(null);
  const autoStepRef = useRef(0);

  const filtered = useMemo(() => {
    if (filter === "semua") return projects;
    if (filter === "berjalan") {
      return projects.filter((p) => p.status === "berjalan");
    }
    if (filter === "siap") {
      return projects.filter((p) =>
        ["disetujui", "dalam_verifikasi", "diajukan"].includes(p.status),
      );
    }
    return projects.filter((p) => p.status === "selesai");
  }, [filter, projects]);

  const safeSpotlight =
    spotlightIndex !== null && filtered.length > 0
      ? Math.min(spotlightIndex, filtered.length - 1)
      : null;

  const centerIdx = Math.floor((filtered.length - 1) / 2);

  // Responsive fan spacing check
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => setIsCompact(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Observe when section enters viewport so entrance + gentle showcase only play when visible
  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        setInView(Boolean(entries[0]?.isIntersecting));
      },
      { threshold: 0.32 },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Gentle auto-showcase echoing the 8s reference loop (rest -> left -> right -> rest)
  // Immediately pauses whenever user hovers cards/header or toggles pause
  useEffect(() => {
    if (
      !inView ||
      !autoPlay ||
      pointerInsideDeck ||
      pointerOnHeader ||
      filtered.length < 2
    ) {
      return;
    }
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const leftIdx = filtered.length >= 3 ? Math.max(0, centerIdx - 1) : 0;
    const rightIdx =
      filtered.length >= 3
        ? Math.min(filtered.length - 1, centerIdx + 1)
        : filtered.length - 1;
    const sequence: Array<number | null> = [
      leftIdx,
      rightIdx,
      centerIdx,
      null,
    ];

    const delay = spotlightIndex === null ? 1500 : 2500;
    const id = window.setTimeout(() => {
      const next = sequence[autoStepRef.current % sequence.length];
      autoStepRef.current += 1;
      setSpotlightIndex(next);
    }, delay);

    return () => window.clearTimeout(id);
  }, [
    inView,
    autoPlay,
    pointerInsideDeck,
    pointerOnHeader,
    filtered.length,
    centerIdx,
    spotlightIndex,
  ]);

  // Core GSAP 3D Spotlight + Resting Fan Choreography
  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dur = reduced ? 0 : 0.72;
    const isSpotlight = safeSpotlight !== null;

    // 1. Animate the full-bleed white veil & header (dissolves cleanly to reveal full-page pinwheel rays!)
    if (stageFrameRef.current) {
      gsap.to(stageFrameRef.current, {
        opacity: isSpotlight ? 0 : 0.86,
        duration: reduced ? 0 : 0.55,
        ease: "power3.out",
        overwrite: "auto",
      });
    }

    if (headerRef.current) {
      gsap.to(headerRef.current, {
        opacity: isSpotlight ? 0.08 : 1,
        y: isSpotlight ? -18 : 0,
        scale: isSpotlight ? 0.97 : 1,
        duration: reduced ? 0 : 0.45,
        ease: "power3.out",
        overwrite: "auto",
      });
    }

    // 2. Animate every card in 3D perspective
    const n = filtered.length;
    const mid = (n - 1) / 2;

    filtered.forEach((_, idx) => {
      const card = cardRefs.current[idx];
      const veil = veilRefs.current[idx];
      if (!card) return;

      let x = 0;
      let y = 0;
      let rotation = 0;
      let rotationY = 0;
      let scale = 1;
      let opacity = 1;
      let zIndex = 20;
      let veilOpacity = 0;

      if (!isSpotlight) {
        // Resting symmetric fanned card hand (tight overlap like 00:00.000)
        const rel = idx - centerIdx;
        const abs = Math.abs(rel);
        const sign = Math.sign(rel);

        if (abs === 0) {
          x = 0;
          y = -6;
          rotation = 0;
          rotationY = 0;
          scale = 1.02;
          zIndex = 34;
          veilOpacity = 0;
        } else if (abs === 1) {
          x = sign * (isCompact ? 112 : 246);
          y = 14;
          rotation = sign * 5;
          rotationY = -sign * 4;
          scale = 0.93;
          zIndex = 24;
          veilOpacity = 0.06;
        } else {
          x = sign * (isCompact ? 185 : 448 + (abs - 2) * 84);
          y = 38;
          rotation = sign * 9;
          rotationY = -sign * 7;
          scale = 0.84;
          opacity = isCompact ? 0 : 0.92;
          zIndex = 14 - abs;
          veilOpacity = 0.14;
        }
      } else {
        // Balanced 3D Spotlight Cascade (all cards stay in viewport, generous spacing, zero clipping)
        const s = safeSpotlight;
        const sideSign = n > 1 ? Math.sign(s - mid) : 0;
        const activeX = sideSign * (isCompact ? 10 : 28);

        if (idx === s) {
          x = activeX;
          y = isCompact ? -6 : -10;
          rotation = sideSign * 3;
          rotationY = -sideSign * 6;
          scale = isCompact ? 1.02 : 1.05;
          zIndex = 50;
          opacity = 1;
          veilOpacity = 0;
        } else {
          const offset = idx - s;
          const abs = Math.abs(offset);
          const sign = Math.sign(offset);
          const step1 = isCompact ? 124 : 254;
          const step2 = isCompact ? 200 : 444;

          x =
            activeX +
            sign *
              (abs === 1 ? step1 : step2 + (abs - 2) * (isCompact ? 54 : 112));
          y = (isCompact ? 8 : 12) + abs * 14;
          rotation = sign * Math.min(9, 2.2 + abs * 2.3);
          rotationY = -sign * Math.min(11, 3 + abs * 3);
          scale = Math.max(0.76, 0.92 - (abs - 1) * 0.08);
          zIndex = 42 - abs * 8;
          opacity = isCompact && abs > 1 ? 0 : abs > 2 ? 0.82 : 1;
          veilOpacity = Math.min(0.28, 0.12 + (abs - 1) * 0.08);
        }
      }

      card.style.zIndex = String(zIndex);

      gsap.to(card, {
        x,
        y,
        rotation,
        rotationY,
        scale,
        opacity,
        duration: dur,
        ease: isSpotlight && idx === safeSpotlight ? "back.out(1.32)" : "power3.out",
        overwrite: "auto",
      });

      if (veil) {
        gsap.to(veil, {
          opacity: veilOpacity,
          duration: reduced ? 0 : 0.45,
          ease: "power2.out",
          overwrite: "auto",
        });
      }
    });
  }, [filtered, safeSpotlight, centerIdx, isCompact]);

  const handleFilterChange = (
    next: "semua" | "berjalan" | "siap" | "selesai",
  ) => {
    setFilter(next);
    setSpotlightIndex(null);
    autoStepRef.current = 0;
  };

  const stepSpotlight = useCallback(
    (delta: number) => {
      if (filtered.length <= 1) return;
      setAutoPlay(false);
      setSpotlightIndex((prev) => {
        const base = prev === null ? centerIdx : Math.min(prev, filtered.length - 1);
        return (base + delta + filtered.length) % filtered.length;
      });
    },
    [filtered.length, centerIdx],
  );

  const activeProject =
    safeSpotlight !== null ? filtered[safeSpotlight] : filtered[centerIdx];
  const activeTheme = activeProject
    ? (PROGRAM_CARD_THEMES[activeProject.id] ?? DEFAULT_THEME)
    : DEFAULT_THEME;

  const sunburstBg =
    safeSpotlight !== null ? activeTheme.sunburstBg : REST_SUNBURST.bg;
  const sunburstRay =
    safeSpotlight !== null ? activeTheme.sunburstRay : REST_SUNBURST.ray;

  return (
    <section
      id="program"
      ref={sectionRef}
      className="relative flex min-h-[100svh] w-full flex-col justify-center overflow-hidden py-14 transition-colors duration-700 sm:py-16"
      style={{ backgroundColor: sunburstBg }}
    >
      {/* Full-Bleed Rotating Curved Sunburst Pinwheel Rays (matches reference video) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <svg
          viewBox="-950 -950 1900 1900"
          className="gnota-sunburst-spin absolute left-1/2 top-1/2 h-[220vmax] w-[220vmax] max-w-none transition-colors duration-700"
          style={{ color: sunburstRay }}
        >
          {SUNBURST_PATHS.map((d, i) => (
            <path key={i} d={d} fill="currentColor" />
          ))}
        </svg>
      </div>

      {/* Full-Page Soft White Curtain (dissolves cleanly in spotlight mode so sunburst fills 100% screen!) */}
      <div
        ref={stageFrameRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] bg-neutral-0 opacity-[0.86]"
      />

      {/* Full-Width Content Wrapper (no boxed inner card frame) */}
      <div className="relative z-10 flex w-full flex-col items-center px-4 sm:px-8">
        <div className="relative w-full max-w-[1360px]">
          {/* Centered Editorial Header + Filter Pills */}
          <div
            ref={headerRef}
            onMouseEnter={() => {
              setPointerOnHeader(true);
              setSpotlightIndex(null);
            }}
            onMouseLeave={() => setPointerOnHeader(false)}
            className="relative z-20 mx-auto max-w-2xl text-center"
          >
            <h2 className="font-heading text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-balance text-primary-900 sm:text-[2.65rem]">
              Bantuan Anda Dibutuhkan Hari Ini
            </h2>
            <p className="mx-auto mt-3 max-w-[48ch] text-sm leading-[1.6] text-pretty text-neutral-600 sm:text-base">
              Arahkan kursor atau pilih kartu program untuk menyorot detailnya,
              lalu buka rincian RAB lengkap atau salurkan dukungan langsung.
            </p>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
              <div
                role="tablist"
                aria-label="Filter status program"
                className="inline-flex flex-wrap items-center justify-center gap-1.5"
              >
                {(
                  [
                    { key: "semua", label: "Semua" },
                    { key: "berjalan", label: "Berjalan" },
                    { key: "siap", label: "Siap Didukung" },
                    { key: "selesai", label: "Selesai" },
                  ] as const
                ).map((tab) => (
                  <button
                    key={tab.key}
                    type="button"
                    role="tab"
                    aria-selected={filter === tab.key}
                    onClick={() => handleFilterChange(tab.key)}
                    className={cn(
                      "min-h-[38px] whitespace-nowrap rounded-full px-4 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                      filter === tab.key
                        ? "bg-primary-900 text-neutral-0"
                        : "bg-sky-50 text-primary-900/80 hover:bg-sky-100 hover:text-primary-900",
                    )}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              <Link
                href="/salurkan"
                className="inline-flex min-h-[38px] items-center gap-1.5 whitespace-nowrap rounded-full bg-accent-400 px-4 text-xs font-semibold text-primary-900 transition-colors hover:bg-[#f4c958] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                Salurkan Dana Umum
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </div>

          {/* 3D Interactive Fanned Card Deck Stage */}
          <div
            className="relative z-30 mx-auto mt-6 flex h-[476px] w-full items-center justify-center sm:mt-8 sm:h-[510px]"
            style={{ perspective: "1300px" }}
            onMouseEnter={() => setPointerInsideDeck(true)}
            onMouseLeave={() => {
              setPointerInsideDeck(false);
              setSpotlightIndex(null);
            }}
            onPointerDown={(e) => {
              swipeStartX.current = e.clientX;
            }}
            onPointerUp={(e) => {
              if (swipeStartX.current === null) return;
              const dx = e.clientX - swipeStartX.current;
              swipeStartX.current = null;
              if (Math.abs(dx) > 48) {
                stepSpotlight(dx < 0 ? 1 : -1);
              }
            }}
          >
            {filtered.map((proyek, idx) => {
              const isFocused =
                safeSpotlight !== null
                  ? idx === safeSpotlight
                  : idx === centerIdx;
              const isSpotlightCard = safeSpotlight === idx;
              const theme = PROGRAM_CARD_THEMES[proyek.id] ?? DEFAULT_THEME;
              const statusMeta = projectStatusMeta[proyek.status];
              const isCompleted = proyek.status === "selesai";
              const progress = proyek.progress ?? 0;
              const estimasiTercapai = Math.round(
                (proyek.anggaran * progress) / 100,
              );

              return (
                <div
                  key={proyek.id}
                  ref={(el) => {
                    cardRefs.current[idx] = el;
                  }}
                  onMouseEnter={() => {
                    setPointerInsideDeck(true);
                    setSpotlightIndex(idx);
                  }}
                  onClick={() => {
                    if (safeSpotlight !== idx) {
                      setAutoPlay(false);
                      setSpotlightIndex(idx);
                    }
                  }}
                  role="group"
                  aria-label={proyek.judul}
                  style={{
                    transformStyle: "preserve-3d",
                    willChange: "transform, opacity",
                  }}
                  className={cn(
                    "absolute h-[446px] w-[282px] select-none sm:h-[468px] sm:w-[308px]",
                    isFocused ? "cursor-default" : "cursor-pointer",
                  )}
                >
                  <div
                    style={{ backgroundColor: theme.surface }}
                    className={cn(
                      "relative flex size-full flex-col overflow-hidden rounded-[28px] p-5 text-neutral-0 sm:p-5.5",
                      isSpotlightCard
                        ? "gnota-card-float shadow-[0_36px_72px_-20px_rgba(16,68,112,0.52)] ring-2 ring-white/35"
                        : "shadow-[0_24px_52px_-24px_rgba(16,68,112,0.38)] ring-1 ring-white/15",
                    )}
                  >
                    {/* Soft pastel veil for receding background cards during spotlight */}
                    <div
                      ref={(el) => {
                        veilRefs.current[idx] = el;
                      }}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20 rounded-[28px] bg-white opacity-0"
                    />

                    {/* Top Card Typography (fixed compact rhythm so photo + buttons always fit!) */}
                    <div className="relative z-10 shrink-0">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className="inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold text-neutral-0"
                          style={{ backgroundColor: theme.pillBg }}
                        >
                          {theme.tag}
                        </span>
                        <span className="inline-flex items-center gap-1 truncate text-[11px] font-medium text-sky-100/90">
                          <MapPin className="size-3 shrink-0" aria-hidden />
                          {proyek.lokasi}
                        </span>
                      </div>

                      <h3 className="mt-3 line-clamp-2 font-heading text-xl font-semibold leading-[1.18] tracking-[-0.015em] text-neutral-0 sm:text-[1.42rem]">
                        {proyek.judul}
                      </h3>

                      <p className="mt-1.5 line-clamp-2 text-xs leading-[1.5] text-pretty text-sky-100/90">
                        {proyek.deskripsi ?? proyek.tujuan}
                      </p>

                      {/* Progress Bar */}
                      <div className="mt-3 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] tabular-nums text-sky-100/90">
                          <span>
                            <strong className="font-semibold text-neutral-0">
                              {formatRupiahCompact(estimasiTercapai)}
                            </strong>{" "}
                            / {formatRupiahCompact(proyek.anggaran)}
                          </span>
                          <span className="font-semibold text-accent-400">
                            {isCompleted ? "Tuntas 100%" : `${progress}%`}
                          </span>
                        </div>
                        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/18">
                          <div
                            className="h-full rounded-full bg-accent-400"
                            style={{ width: `${Math.max(progress, 8)}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Flexible Middle Photo (auto-fits remaining height — buttons NEVER clip!) */}
                    <div className="relative z-10 my-3.5 min-h-[120px] flex-1 overflow-hidden rounded-[18px] bg-primary-900/30">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={theme.image}
                        alt={proyek.judul}
                        draggable={false}
                        className={cn(
                          "size-full object-cover transition-transform duration-500",
                          isSpotlightCard ? "scale-[1.04]" : "scale-100",
                        )}
                      />
                      {isCompleted ? (
                        <span className="absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-success px-2.5 py-0.5 text-[11px] font-semibold text-neutral-0">
                          <CheckCircle2 className="size-3" aria-hidden />
                          {statusMeta.label}
                        </span>
                      ) : null}
                    </div>

                    {/* Bottom Dual Actions (shrink-0, guaranteed 100% visible on every card!) */}
                    <div
                      className={cn(
                        "relative z-10 flex shrink-0 items-center gap-2 transition-opacity duration-300",
                        isFocused
                          ? "pointer-events-auto opacity-100"
                          : "pointer-events-none opacity-80",
                      )}
                    >
                        <Link
                          href={`/program/${proyek.id}`}
                          tabIndex={isFocused ? 0 : -1}
                          onClick={(e) => e.stopPropagation()}
                          className="inline-flex min-h-[38px] flex-1 items-center justify-center rounded-full bg-white/18 px-3.5 text-xs font-semibold text-neutral-0 backdrop-blur-xs transition-colors hover:bg-white/28 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
                        >
                          Lihat Detail
                        </Link>

                        {isCompleted ? (
                          <Link
                            href={`/program/${proyek.id}`}
                            tabIndex={isFocused ? 0 : -1}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-full bg-accent-400 px-3.5 text-xs font-semibold text-primary-900 transition-colors hover:bg-[#f4c958]"
                          >
                            Laporan Tuntas
                            <ArrowRight className="size-3.5" aria-hidden />
                          </Link>
                        ) : (
                          <Link
                            href={`/salurkan?proyek=${proyek.id}`}
                            tabIndex={isFocused ? 0 : -1}
                            onClick={(e) => e.stopPropagation()}
                            className="inline-flex min-h-[38px] flex-1 items-center justify-center gap-1 rounded-full bg-accent-400 px-3.5 text-xs font-semibold text-primary-900 transition-colors hover:bg-[#f4c958] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                          >
                            Dukung
                            <ArrowRight className="size-3.5" aria-hidden />
                          </Link>
                        )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Deck Controls (Prev, Dots, Next, Auto-Showcase toggle) */}
          {filtered.length > 1 ? (
            <div className="relative z-30 mt-5 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => stepSpotlight(-1)}
                aria-label="Program sebelumnya"
                className="flex size-10 items-center justify-center rounded-full bg-neutral-0/90 text-primary-900 shadow-xs transition-colors hover:bg-neutral-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <ArrowLeft className="size-4" aria-hidden />
              </button>

              <div className="flex items-center gap-1.5 rounded-full bg-neutral-0/85 px-3 py-2 shadow-xs backdrop-blur-xs">
                {filtered.map((proyek, idx) => {
                  const on =
                    safeSpotlight !== null
                      ? idx === safeSpotlight
                      : idx === centerIdx;
                  return (
                    <button
                      key={proyek.id}
                      type="button"
                      onClick={() => {
                        setAutoPlay(false);
                        setSpotlightIndex(idx);
                      }}
                      aria-label={`Sorot ${proyek.judul}`}
                      aria-current={on ? "true" : undefined}
                      className={cn(
                        "h-2 rounded-full transition-[width,background-color] duration-300",
                        on
                          ? "w-7 bg-primary-900"
                          : "w-2 bg-primary-100 hover:bg-sky-400",
                      )}
                    />
                  );
                })}
              </div>

              <button
                type="button"
                onClick={() => stepSpotlight(1)}
                aria-label="Program berikutnya"
                className="flex size-10 items-center justify-center rounded-full bg-neutral-0/90 text-primary-900 shadow-xs transition-colors hover:bg-neutral-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <ArrowRight className="size-4" aria-hidden />
              </button>

              <button
                type="button"
                onClick={() => {
                  setAutoPlay((prev) => {
                    const next = !prev;
                    if (!next) setSpotlightIndex(null);
                    return next;
                  });
                }}
                aria-label={
                  autoPlay ? "Jeda animasi sorotan" : "Putar animasi sorotan"
                }
                title={autoPlay ? "Jeda animasi otomatis" : "Putar animasi otomatis"}
                className="flex size-10 items-center justify-center rounded-full bg-neutral-0/90 text-primary-900 shadow-xs transition-colors hover:bg-neutral-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                {autoPlay ? (
                  <Pause className="size-3.5" aria-hidden />
                ) : (
                  <Play className="size-3.5" aria-hidden />
                )}
              </button>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
