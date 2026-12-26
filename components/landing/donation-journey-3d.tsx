"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { animate, stagger } from "animejs";
import { ArrowRight } from "lucide-react";
import { INDONESIA_REGIONS } from "@/components/landing/indonesia-regions";
import { useOrg } from "@/components/layout/org-context";
import { formatRupiahCompact } from "@/lib/format";
import { cn } from "@/lib/utils";

const DonationJourneyCanvas = dynamic(
  () => import("@/components/landing/donation-journey-canvas"),
  {
    ssr: false,
    loading: () => <div className="h-full w-full bg-[#f7fbff]" />,
  },
);

export interface DonationJourney3DProps {
  totalTerkumpul: number;
  totalTersalurkan: number;
  donorCount: number;
  programCount: number;
}

const TOTAL_CHILDREN_HELPED = INDONESIA_REGIONS.reduce(
  (sum, region) => sum + region.childrenCount,
  0,
);

export function DonationJourney3D({
  totalTerkumpul,
  totalTersalurkan,
  donorCount,
  programCount,
}: DonationJourney3DProps) {
  const { org } = useOrg();
  const sectionRef = useRef<HTMLElement | null>(null);
  const copyRef = useRef<HTMLDivElement | null>(null);
  const progressRef = useRef(0);
  const [activeChapter, setActiveChapter] = useState(0);
  const [uiProgress, setUiProgress] = useState(0);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const chapters = useMemo(
    () => [
      {
        num: "01",
        stepLabel: "Himpun",
        title: "Dari satu niat baik, menjangkau anak di seluruh Indonesia.",
        description:
          "Setiap kontribusi—mulai Rp25.000 maupun kemitraan CSR—dihimpun terpusat untuk mendukung pendidikan anak asuh dari Sumatra hingga Papua.",
        metric: `${formatRupiahCompact(totalTerkumpul)} terhimpun`,
      },
      {
        num: "02",
        stepLabel: "Verifikasi",
        title: "Setiap transfer dicocokkan langsung dengan mutasi bank.",
        description:
          "Sebelum disalurkan ke daerah, seluruh dana masuk diverifikasi di pusat dan dicatat sesuai status dana terikat atau tidak terikat.",
        metric: "100% terverifikasi mutasi resmi",
      },
      {
        num: "03",
        stepLabel: "Pemetaan RAB",
        title: "Kebutuhan tiap daerah dipetakan sesuai pos RAB.",
        description:
          "Setiap wilayah memiliki rincian anggaran beasiswa, seragam, buku, dan fasilitas belajar yang wajib disetujui Pengurus yayasan.",
        metric: `${programCount} program · 8 wilayah aktif`,
      },
      {
        num: "04",
        stepLabel: "Penyaluran",
        title: "Dana mengalir ke anak-anak dari Aceh hingga Papua.",
        description:
          "Relawan dan tim pelaksana menyalurkan bantuan langsung di 8 wilayah Indonesia disertai nota belanja dan dokumentasi lapangan.",
        metric: `${TOTAL_CHILDREN_HELPED.toLocaleString("id-ID")}+ anak · ${formatRupiahCompact(totalTersalurkan)} terealisasi`,
      },
      {
        num: "05",
        stepLabel: "Audit",
        title: "Semua penyaluran terekam permanen dan siap diaudit.",
        description: `Arus kas, nota belanja, dan capaian tiap wilayah di ${org.singkatan} tercatat utuh dalam jejak audit dan laporan dampak donatur.`,
        metric: `${donorCount} donatur & mitra tercatat`,
      },
    ],
    [donorCount, org.singkatan, programCount, totalTerkumpul, totalTersalurkan],
  );

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    let rafPending = false;
    let lastBucket = -1;

    const updateScroll = () => {
      rafPending = false;
      const rect = el.getBoundingClientRect();
      const scrollable = Math.max(rect.height - window.innerHeight, 1);
      const raw = Math.min(Math.max(-rect.top / scrollable, 0), 1);
      progressRef.current = raw;

      const bucket = Math.round(raw * 100);
      if (bucket !== lastBucket) {
        lastBucket = bucket;
        setUiProgress(raw);
      }

      const chapterIdx = Math.min(
        chapters.length - 1,
        Math.max(0, Math.round(raw * (chapters.length - 1))),
      );
      setActiveChapter((prev) => (prev === chapterIdx ? prev : chapterIdx));
    };

    const onScroll = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(updateScroll);
      }
    };

    updateScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [chapters.length]);

  const scrollToChapter = useCallback(
    (index: number) => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const sectionTop = rect.top + window.scrollY;
      const scrollable = Math.max(rect.height - window.innerHeight, 1);
      const targetProgress =
        chapters.length > 1 ? index / (chapters.length - 1) : 0;
      window.scrollTo({
        top: sectionTop + scrollable * targetProgress,
        behavior: "smooth",
      });
    },
    [chapters.length],
  );

  const handleFallback = useCallback(() => {
    setWebglUnavailable(true);
  }, []);

  useEffect(() => {
    const container = copyRef.current;
    if (!container) return;
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      return;
    }

    const items = container.querySelectorAll<HTMLElement>("[data-story-beat]");
    const anim = animate(items, {
      opacity: [0, 1],
      translateY: [10, 0],
      duration: 420,
      delay: stagger(40),
      ease: "outExpo",
    });

    return () => {
      anim.cancel();
    };
  }, [activeChapter]);

  const current = chapters[activeChapter] ?? chapters[0];

  return (
    <section
      id="alur-donasi"
      ref={sectionRef}
      aria-label="Peta sebaran donasi Nusantara"
      className="relative h-[400vh] bg-gradient-to-b from-neutral-0/72 via-[#f6fafe]/52 to-neutral-0/72 text-neutral-800 sm:h-[430vh]"
    >
      {/* Full-bleed sticky viewport stage */}
      <div className="sticky top-0 h-[100dvh] w-full overflow-hidden">
        {/* Full-bleed Organic 3D Stipple Indonesia Archipelago Map */}
        <div className="absolute inset-0">
          {webglUnavailable ? (
            <div className="flex h-full w-full items-center justify-center p-8 text-center">
              <p className="font-heading text-2xl font-semibold text-primary-900">
                Sebaran 8 Wilayah Anak Asuh · Aceh hingga Papua
              </p>
            </div>
          ) : (
            <DonationJourneyCanvas
              progressRef={progressRef}
              onWebGLFallback={handleFallback}
            />
          )}
        </div>

        {/* Soft top-left paper veil so typography floats cleanly over the open sea */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-64 bg-gradient-to-b from-[#ffffff]/90 via-[#f8fbfe]/55 to-transparent"
        />

        {/* Minimalist Editorial Framing Layer */}
        <div className="pointer-events-none relative z-10 mx-auto flex h-full max-w-[1180px] flex-col justify-between px-4 py-7 sm:px-6 sm:py-10">
          {/* Top Row: Calm Editorial Narrative + Clean Skip Link */}
          <div className="flex items-start justify-between gap-6">
            <div ref={copyRef} className="pointer-events-auto max-w-[490px]">
              <p
                data-story-beat
                className="text-xs font-medium tabular-nums tracking-[0.08em] uppercase text-primary-500"
              >
                {current.num} / 0{chapters.length} · {current.stepLabel}
              </p>
              <h2
                data-story-beat
                className="mt-2 font-heading text-2xl font-semibold leading-[1.15] tracking-[-0.02em] text-balance text-primary-900 sm:text-[2.125rem]"
              >
                {current.title}
              </h2>
              <p
                data-story-beat
                className="mt-2.5 max-w-[44ch] text-sm leading-[1.6] text-pretty text-neutral-600 sm:text-base"
              >
                {current.description}
              </p>
            </div>

            <a
              href="#dampak"
              className="pointer-events-auto hidden shrink-0 text-xs font-medium text-neutral-600 transition-colors hover:text-primary-900 sm:inline-block"
            >
              Lewati ↓
            </a>
          </div>

          {/* Bottom Bar: Spacious Uncolliding Step Dots + Metric + Single Pill CTA */}
          <div className="pointer-events-auto flex flex-wrap items-center justify-between gap-4 border-t border-primary-100/90 bg-neutral-0/80 pt-4 pb-1 backdrop-blur-xs sm:bg-transparent sm:backdrop-blur-none">
            {/* Spacious step dots — only active step displays its label so text never collides */}
            <nav
              aria-label="Tahapan alur penyaluran"
              className="flex items-center gap-2"
            >
              {chapters.map((chapter, idx) => {
                const isActive = idx === activeChapter;
                const isPassed = idx < activeChapter;
                return (
                  <button
                    key={chapter.num}
                    type="button"
                    onClick={() => scrollToChapter(idx)}
                    aria-current={isActive ? "step" : undefined}
                    aria-label={`Tahap ${chapter.num}: ${chapter.stepLabel}`}
                    className={cn(
                      "inline-flex min-h-[34px] items-center gap-2 whitespace-nowrap rounded-full px-3 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                      isActive
                        ? "bg-primary-900 text-neutral-0"
                        : isPassed
                          ? "bg-sky-100 text-primary-900 hover:bg-sky-200/80"
                          : "bg-primary-50/90 text-neutral-600 hover:bg-primary-100 hover:text-primary-900",
                    )}
                  >
                    <span className="tabular-nums">{chapter.num}</span>
                    {isActive ? <span>{chapter.stepLabel}</span> : null}
                  </button>
                );
              })}

              {/* Subtle slim overall scroll indicator */}
              <span
                aria-hidden="true"
                className="ml-2 hidden h-[3px] w-16 overflow-hidden rounded-full bg-primary-100 md:inline-block"
              >
                <span
                  className="block h-full rounded-full bg-primary-500 transition-[width] duration-150"
                  style={{ width: `${Math.max(uiProgress * 100, 6)}%` }}
                />
              </span>
            </nav>

            <div className="flex items-center gap-4">
              <p className="hidden text-xs font-medium tabular-nums text-primary-900 md:block">
                {current.metric}
              </p>
              <Link
                href="/salurkan"
                className="inline-flex min-h-[38px] items-center gap-2 whitespace-nowrap rounded-full bg-primary-900 px-4 text-xs font-semibold text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                Salurkan Donasi
                <ArrowRight className="size-3.5" aria-hidden />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
