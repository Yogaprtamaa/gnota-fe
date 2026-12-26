"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import {
  ArrowRight,
  BookOpen,
  Check,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import { getImpactMessage } from "@/components/landing/impact-copy";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const INCLUDED_ITEMS = [
  "Biaya Sekolah & SPP",
  "Seragam & Buku Paket",
  "Pendampingan Belajar",
  "Kwitansi & Bukti Resmi",
  "Pantau Realisasi RAB",
  "100% Tanpa Potongan",
];

const TIERS = [
  { id: "paket-buku", label: "Paket Belajar", nominal: 100_000, unit: "paket" },
  { id: "anak-asuh", label: "Anak Asuh", nominal: 250_000, unit: "bulan" },
  { id: "beasiswa-penuh", label: "2 Anak Asuh", nominal: 500_000, unit: "bulan" },
] as const;

const SPIRAL_RINGS = [0, 1, 2, 3, 4];

export function DonationNotebookCta() {
  const [isOpen, setIsOpen] = useState(false);
  const [tierIndex, setTierIndex] = useState(1);
  const tier = TIERS[tierIndex] ?? TIERS[1];
  const [shownThousands, setShownThousands] = useState(tier.nominal / 1000);

  const sectionRef = useRef<HTMLElement | null>(null);
  const bookAssemblyRef = useRef<HTMLDivElement | null>(null);
  const flipLeafRef = useRef<HTMLDivElement | null>(null);
  const pageTurnSheetRef = useRef<HTMLDivElement | null>(null);
  const mascotRef = useRef<HTMLDivElement | null>(null);
  const leftWingRef = useRef<SVGGElement | null>(null);
  const rightWingRef = useRef<SVGGElement | null>(null);
  const mobileSpreadRef = useRef<HTMLDivElement | null>(null);
  const priceCounterRef = useRef({ val: tier.nominal / 1000 });

  // Initial scroll reveal + continuous GSAP winged banknote animation
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        root.querySelectorAll("[data-notebook-intro]"),
        { opacity: 0, y: 26 },
        {
          opacity: 1,
          y: 0,
          duration: 0.78,
          stagger: 0.1,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root,
            start: "top 80%",
            once: true,
          },
        },
      );

      if (mascotRef.current) {
        gsap.to(mascotRef.current, {
          y: -10,
          rotate: 4,
          duration: 2.1,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      if (leftWingRef.current) {
        gsap.to(leftWingRef.current, {
          rotation: -20,
          transformOrigin: "100% 75%",
          duration: 0.42,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }

      if (rightWingRef.current) {
        gsap.to(rightWingRef.current, {
          rotation: 20,
          transformOrigin: "0% 50%",
          duration: 0.42,
          repeat: -1,
          yoyo: true,
          ease: "sine.inOut",
        });
      }
    }, root);

    return () => ctx.revert();
  }, []);

  // GSAP 3D Book Open / Close Choreography (desktop 180-deg hinge + mobile smooth unfold)
  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const dur = reduced ? 0 : 1.02;

    if (bookAssemblyRef.current && flipLeafRef.current) {
      gsap.to(bookAssemblyRef.current, {
        x: isOpen ? 0 : -235,
        duration: dur,
        ease: "power3.inOut",
        overwrite: "auto",
      });

      gsap.to(flipLeafRef.current, {
        rotateY: isOpen ? -180 : 0,
        duration: dur,
        ease: "power3.inOut",
        overwrite: "auto",
      });
    }

    if (isOpen && sectionRef.current && !reduced) {
      gsap.fromTo(
        sectionRef.current.querySelectorAll("[data-check-item]"),
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.42,
          stagger: 0.05,
          delay: 0.48,
          ease: "power2.out",
          overwrite: "auto",
        },
      );
    }

    if (mobileSpreadRef.current && isOpen && !reduced) {
      gsap.fromTo(
        mobileSpreadRef.current,
        { opacity: 0, y: 20, scale: 0.97 },
        {
          opacity: 1,
          y: 0,
          scale: 1,
          duration: 0.58,
          ease: "power3.out",
          overwrite: "auto",
        },
      );
    }
  }, [isOpen]);

  // GSAP number roll-up whenever donor switches nominal tier
  useEffect(() => {
    const target = tier.nominal / 1000;
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const tween = gsap.to(priceCounterRef.current, {
      val: target,
      duration: reduced ? 0 : 0.55,
      ease: "power3.out",
      onUpdate: () => {
        setShownThousands(Math.round(priceCounterRef.current.val));
      },
    });

    return () => {
      tween.kill();
    };
  }, [tier.nominal]);

  const pulseMascot = () => {
    if (!mascotRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      mascotRef.current,
      { scale: 1 },
      {
        scale: 1.12,
        duration: 0.24,
        yoyo: true,
        repeat: 1,
        ease: "back.out(2)",
      },
    );
  };

  const triggerPageFlutter = () => {
    if (!pageTurnSheetRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.fromTo(
      pageTurnSheetRef.current,
      { opacity: 0.92, rotateY: 0 },
      {
        opacity: 0,
        rotateY: -155,
        duration: 0.52,
        ease: "power2.inOut",
        overwrite: "auto",
      },
    );
  };

  const handleCoverHover = (entering: boolean) => {
    if (isOpen || !flipLeafRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    gsap.to(flipLeafRef.current, {
      rotateY: entering ? -14 : 0,
      duration: 0.42,
      ease: "power2.out",
      overwrite: "auto",
    });
  };

  const handleToggleBook = () => {
    setIsOpen((prev) => !prev);
    pulseMascot();
  };

  const handleSelectTier = (idx: number) => {
    if (idx === tierIndex) return;
    setTierIndex(idx);
    triggerPageFlutter();
    pulseMascot();
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Buku Amanah Paket Orang Tua Asuh"
      className="relative overflow-hidden bg-gradient-to-b from-neutral-0/70 via-sky-50/45 to-neutral-0/70 py-20 sm:py-28"
    >
      {/* Subtle light sky ambient halo synced with the rest of the website */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-200/35 blur-3xl"
      />

      <div className="relative z-10 mx-auto max-w-[1060px] px-4 sm:px-6">
        {/* Crisp Section Cue */}
        <div
          data-notebook-intro
          className="mx-auto mb-10 max-w-xl text-center sm:mb-12"
        >
          <span className="inline-flex items-center gap-1.5 rounded-full bg-neutral-0 px-3.5 py-1.5 text-xs font-semibold text-primary-900 shadow-xs ring-1 ring-primary-100">
            <BookOpen className="size-3.5 text-primary-500" aria-hidden />
            Buku Amanah Orang Tua Asuh
          </span>
          <h2 className="mt-3.5 font-heading text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-balance text-primary-900 sm:text-[2.45rem]">
            {isOpen
              ? "Pilih Paket Amanah Pendidikan Anda"
              : "Klik Buku untuk Melihat Rincian Paket Donasi"}
          </h2>
          <p className="mt-2.5 text-sm leading-[1.6] text-pretty text-neutral-600">
            {isOpen
              ? "Seluruh cakupan beasiswa dan nominal tercatat transparan hingga laporan lapangan."
              : "Buka buku panduan singkat ini untuk melihat apa saja yang dicakup oleh setiap kontribusi Anda."}
          </p>
        </div>

        {/* ============================================================
            DESKTOP INTERACTIVE 3D SPIRAL BOOK (lg+)
            ============================================================ */}
        <div
          data-notebook-intro
          className="relative mx-auto hidden h-[520px] w-full items-center justify-center lg:flex"
          style={{ perspective: "1800px" }}
        >
          <div
            ref={bookAssemblyRef}
            style={{
              transformStyle: "preserve-3d",
              transform: "translateX(-235px)",
            }}
            className="relative h-[476px] w-[940px]"
          >
            {/* RIGHT BASE PAGE (sits at 50%..100%; revealed as the front cover opens 180deg!) */}
            <div
              className="absolute bottom-0 left-1/2 top-0 w-[470px] rounded-[30px] border border-primary-100 bg-neutral-0 p-10 pl-12 text-center shadow-[0_28px_60px_-28px_rgba(16,68,112,0.22),8px_8px_0_0_#e6f2fa]"
              style={{ transformStyle: "preserve-3d" }}
            >
              {/* Subtle inner page-crease depth */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-0 left-0 w-10 rounded-l-[30px] bg-gradient-to-r from-primary-900/[0.06] to-transparent"
              />

              {/* Punched binder holes along left spine */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute bottom-10 left-4 top-10 flex flex-col justify-between"
              >
                {SPIRAL_RINGS.map((ring) => (
                  <span
                    key={ring}
                    className="size-4 rounded-full bg-sky-100 shadow-[inset_0_2px_4px_rgba(16,68,112,0.28)] ring-1 ring-primary-100"
                  />
                ))}
              </div>

              {/* Translucent page-flutter sheet when switching nominal tiers */}
              <div
                ref={pageTurnSheetRef}
                aria-hidden="true"
                style={{
                  transformOrigin: "left center",
                  backfaceVisibility: "hidden",
                }}
                className="pointer-events-none absolute inset-0 z-20 rounded-[30px] bg-gradient-to-r from-sky-100/90 via-neutral-0 to-neutral-0 opacity-0 shadow-lg"
              />

              {/* Playful GSAP-Animated Winged Banknote Sticker (top-right corner) */}
              <div
                ref={mascotRef}
                aria-hidden="true"
                className="pointer-events-none absolute -right-7 -top-12 z-30 w-32 select-none"
              >
                <svg
                  viewBox="0 0 150 120"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-auto w-full drop-shadow-[0_12px_18px_rgba(16,68,112,0.22)]"
                >
                  <g ref={leftWingRef}>
                    <path
                      d="M52 44C38 35 28 19 33 11C39 4 49 14 54 21C49 12 52 5 59 7C66 9 67 24 63 36L52 44Z"
                      fill="#ffffff"
                      stroke="#104470"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M41 25C46 27 51 31 54 35"
                      stroke="#90c8ef"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </g>
                  <g ref={rightWingRef}>
                    <path
                      d="M100 72C116 69 136 73 140 83C143 92 128 96 118 93C126 98 124 107 116 107C107 107 98 94 94 82L100 72Z"
                      fill="#ffffff"
                      stroke="#104470"
                      strokeWidth="2.8"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M124 84C116 84 109 82 103 79"
                      stroke="#90c8ef"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                  </g>
                  <g transform="rotate(-22 76 62)">
                    <rect
                      x="36"
                      y="49"
                      width="82"
                      height="46"
                      rx="9"
                      fill="#166339"
                      stroke="#104470"
                      strokeWidth="2.8"
                    />
                    <rect
                      x="36"
                      y="43"
                      width="82"
                      height="46"
                      rx="9"
                      fill="#1e7e4a"
                      stroke="#104470"
                      strokeWidth="2.8"
                    />
                    <rect
                      x="36"
                      y="37"
                      width="82"
                      height="46"
                      rx="9"
                      fill="#49b974"
                      stroke="#104470"
                      strokeWidth="2.8"
                    />
                    <rect
                      x="44"
                      y="44"
                      width="66"
                      height="32"
                      rx="5"
                      fill="#79d99c"
                      stroke="#104470"
                      strokeWidth="2"
                    />
                    <circle
                      cx="77"
                      cy="60"
                      r="10"
                      fill="#f8c040"
                      stroke="#104470"
                      strokeWidth="2.2"
                    />
                    <circle cx="52" cy="60" r="2.6" fill="#104470" />
                    <circle cx="102" cy="60" r="2.6" fill="#104470" />
                  </g>
                </svg>
              </div>

              {/* Right Page Content */}
              <div className="relative z-10 flex h-full flex-col items-center justify-center">
                <div
                  role="tablist"
                  aria-label="Pilih paket nominal cepat"
                  className="inline-flex items-center gap-1 rounded-full bg-sky-50 p-1 ring-1 ring-primary-100/90"
                >
                  {TIERS.map((item, idx) => {
                    const active = idx === tierIndex;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        tabIndex={isOpen ? 0 : -1}
                        onClick={() => handleSelectTier(idx)}
                        className={cn(
                          "min-h-[34px] whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                          active
                            ? "bg-primary-900 text-neutral-0"
                            : "text-primary-900/75 hover:text-primary-900",
                        )}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-7 flex items-baseline justify-center tabular-nums">
                  <span className="font-heading text-[3.6rem] font-bold leading-none tracking-[-0.03em] text-primary-900">
                    Rp{shownThousands}
                  </span>
                  <span className="font-heading text-3xl font-semibold tracking-[-0.02em] text-neutral-500/75">
                    .000
                  </span>
                </div>
                <p className="mt-1.5 text-xs font-medium text-neutral-600">
                  per {tier.unit} · donasi sekali atau rutin
                </p>

                <Link
                  href={`/salurkan?nominal=${tier.nominal}`}
                  tabIndex={isOpen ? 0 : -1}
                  onMouseEnter={pulseMascot}
                  className="mt-7 inline-flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#286caf] to-[#184c84] px-6 text-sm font-semibold text-neutral-0 shadow-[0_14px_28px_-12px_rgba(24,76,132,0.55)] transition-transform duration-200 hover:-translate-y-0.5 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                >
                  Salurkan Sekarang
                  <ArrowRight className="size-4" aria-hidden />
                </Link>

                <p className="mt-4 max-w-[30ch] text-xs leading-[1.55] text-pretty text-neutral-600">
                  {getImpactMessage(tier.nominal)}
                </p>

                <button
                  type="button"
                  tabIndex={isOpen ? 0 : -1}
                  onClick={handleToggleBook}
                  className="mt-6 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-700 transition-colors hover:text-primary-900"
                >
                  <RotateCcw className="size-3.5" aria-hidden />
                  Tutup buku
                </button>
              </div>
            </div>

            {/* FLIPPING LEAF (Front = Closed GN-OTA Hardcover, Back = Left White Page!) */}
            <div
              ref={flipLeafRef}
              style={{
                transformOrigin: "left center",
                transformStyle: "preserve-3d",
              }}
              className="absolute bottom-0 left-1/2 top-0 z-30 w-[470px]"
            >
              {/* FRONT FACE: CLOSED HARDCOVER (0deg) */}
              <button
                type="button"
                onClick={handleToggleBook}
                onMouseEnter={() => handleCoverHover(true)}
                onMouseLeave={() => handleCoverHover(false)}
                aria-label="Buka buku paket donasi"
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "rotateY(0deg) translateZ(1px)",
                }}
                className={cn(
                  "group absolute inset-0 flex flex-col justify-between overflow-hidden rounded-[30px] bg-gradient-to-br from-[#1e5a9e] via-[#184c84] to-[#104470] p-10 pl-14 text-left text-neutral-0 shadow-[0_32px_68px_-24px_rgba(16,68,112,0.48)] ring-1 ring-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                  isOpen ? "pointer-events-none" : "cursor-pointer",
                )}
              >
                {/* Decorative vertical spine crease + subtle diagonal sheen */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 left-10 w-px bg-white/15"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -right-14 -top-14 size-56 rounded-full bg-sky-400/20 blur-2xl transition-transform duration-500 group-hover:scale-110"
                />

                {/* Gold Ribbon Bookmark peeking from top */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute right-10 top-0 h-14 w-7 rounded-b-md bg-accent-400 shadow-sm"
                />

                {/* Punched binder holes along left edge of cover */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-10 left-4 top-10 flex flex-col justify-between"
                >
                  {SPIRAL_RINGS.map((ring) => (
                    <span
                      key={ring}
                      className="size-4 rounded-full bg-[#0c3356] shadow-[inset_0_2px_4px_rgba(0,0,0,0.45)]"
                    />
                  ))}
                </div>

                <div className="relative z-10">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/14 px-3.5 py-1.5 text-xs font-semibold text-sky-100 backdrop-blur-xs">
                    <Sparkles className="size-3.5 text-accent-400" aria-hidden />
                    Edisi Transparansi 2026
                  </span>

                  <h3 className="mt-7 max-w-[13ch] font-heading text-4xl font-semibold leading-[1.08] tracking-[-0.02em] text-neutral-0">
                    Buku Amanah Pendidikan
                  </h3>
                  <p className="mt-4 max-w-[34ch] text-sm leading-[1.6] text-sky-100/88">
                    Lihat bagaimana satu kontribusi rutin atau sekali membantu
                    biaya sekolah, seragam, dan pendampingan anak asuh.
                  </p>
                </div>

                <div className="relative z-10 flex items-center justify-between gap-4 border-t border-white/15 pt-6">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-[0.08em] text-sky-200/85">
                      Mulai dari
                    </p>
                    <p className="mt-0.5 font-heading text-2xl font-semibold tabular-nums text-accent-400">
                      Rp100.000
                    </p>
                  </div>

                  <span className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-accent-400 px-5 text-xs font-semibold text-primary-900 shadow-sm transition-transform duration-300 group-hover:translate-x-1">
                    Klik untuk Buka
                    <ArrowRight className="size-4" aria-hidden />
                  </span>
                </div>
              </button>

              {/* BACK FACE: LEFT WHITE PAGE (pre-rotated 180deg, lands cleanly at 0deg when opened!) */}
              <div
                style={{
                  backfaceVisibility: "hidden",
                  WebkitBackfaceVisibility: "hidden",
                  transform: "rotateY(180deg) translateZ(1px)",
                }}
                className={cn(
                  "absolute inset-0 flex flex-col justify-center rounded-[30px] border border-primary-100 bg-neutral-0 p-10 pr-12 text-left shadow-[0_28px_60px_-28px_rgba(16,68,112,0.22),-8px_8px_0_0_#e6f2fa]",
                  isOpen ? "pointer-events-auto" : "pointer-events-none",
                )}
              >
                {/* Inner right spine depth */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-y-0 right-0 w-10 rounded-r-[30px] bg-gradient-to-l from-primary-900/[0.06] to-transparent"
                />

                {/* Punched binder holes along right inner spine */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute bottom-10 right-4 top-10 flex flex-col justify-between"
                >
                  {SPIRAL_RINGS.map((ring) => (
                    <span
                      key={ring}
                      className="size-4 rounded-full bg-sky-100 shadow-[inset_0_2px_4px_rgba(16,68,112,0.28)] ring-1 ring-primary-100"
                    />
                  ))}
                </div>

                <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-sky-50 px-3.5 py-1.5 text-xs font-semibold text-primary-900 ring-1 ring-primary-100">
                  <Sparkles className="size-3.5 text-primary-500" aria-hidden />
                  Amanah Pendidikan Anak Asuh
                </span>

                <h3 className="mt-4 max-w-[15ch] font-heading text-[2.2rem] font-semibold leading-[1.1] tracking-[-0.025em] text-primary-900">
                  Dampak Terbaik Untuk Amanah Anda
                </h3>

                <p className="mt-3 max-w-[42ch] text-sm leading-[1.6] text-pretty text-neutral-600">
                  Setiap rupiah dipetakan terbuka ke pos RAB sekolah, seragam,
                  dan pendampingan belajar hingga laporan realisasi lapangan.
                </p>

                <h4 className="mt-6 font-heading text-base font-semibold tracking-[-0.01em] text-primary-900">
                  Yang Dicakup Donasi Anda
                </h4>

                <ul className="mt-3.5 grid grid-cols-2 gap-x-4 gap-y-2.5">
                  {INCLUDED_ITEMS.map((item) => (
                    <li
                      key={item}
                      data-check-item
                      className="flex items-center gap-2 text-[13px] font-medium text-neutral-800"
                    >
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-neutral-0">
                        <Check className="size-3 stroke-[2.8]" aria-hidden />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* SPIRAL BINDER RINGS ANCHORED ON THE SPINE (visible both closed & open!) */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-10 left-1/2 top-10 z-40 flex -translate-x-1/2 flex-col justify-between"
            >
              {SPIRAL_RINGS.map((ring) => (
                <div
                  key={ring}
                  className="flex h-4 w-14 items-center justify-center"
                >
                  <span className="h-3 w-full rounded-full bg-gradient-to-b from-[#eaf5fd] via-[#90c8ef] to-[#286caf] shadow-[0_4px_8px_rgba(16,68,112,0.28)] ring-1 ring-white/70" />
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* ============================================================
            MOBILE / TABLET INTERACTIVE BOOK (< lg)
            ============================================================ */}
        <div data-notebook-intro className="mx-auto max-w-lg lg:hidden">
          {!isOpen ? (
            <button
              type="button"
              onClick={handleToggleBook}
              className="relative flex w-full flex-col justify-between overflow-hidden rounded-[28px] bg-gradient-to-br from-[#1e5a9e] via-[#184c84] to-[#104470] p-7 text-left text-neutral-0 shadow-[0_26px_54px_-22px_rgba(16,68,112,0.45)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute right-7 top-0 h-11 w-6 rounded-b-md bg-accent-400"
              />
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold text-sky-100">
                <Sparkles className="size-3.5 text-accent-400" aria-hidden />
                Edisi Transparansi 2026
              </span>
              <h3 className="mt-5 font-heading text-3xl font-semibold leading-[1.1] text-neutral-0">
                Buku Amanah Pendidikan
              </h3>
              <p className="mt-3 text-sm leading-[1.6] text-sky-100/90">
                Ketuk untuk membuka rincian cakupan beasiswa dan memilih paket
                nominal donasi Anda.
              </p>
              <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-5">
                <span className="font-heading text-xl font-semibold tabular-nums text-accent-400">
                  Mulai Rp100.000
                </span>
                <span className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-accent-400 px-4 text-xs font-semibold text-primary-900">
                  Buka Buku
                  <ArrowRight className="size-3.5" aria-hidden />
                </span>
              </div>
            </button>
          ) : (
            <div ref={mobileSpreadRef} className="space-y-4">
              <div className="rounded-[28px] border border-primary-100 bg-neutral-0 p-6 shadow-sm">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-primary-900">
                  <Sparkles className="size-3.5 text-primary-500" aria-hidden />
                  Amanah Pendidikan Anak Asuh
                </span>
                <h3 className="mt-3.5 font-heading text-2xl font-semibold text-primary-900">
                  Dampak Terbaik Untuk Amanah Anda
                </h3>
                <ul className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {INCLUDED_ITEMS.map((item) => (
                    <li
                      key={item}
                      className="flex items-center gap-2 text-sm font-medium text-neutral-800"
                    >
                      <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-success text-neutral-0">
                        <Check className="size-3 stroke-[2.8]" aria-hidden />
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-[28px] border border-primary-100 bg-neutral-0 p-6 text-center shadow-sm">
                <div className="inline-flex items-center gap-1 rounded-full bg-sky-50 p-1">
                  {TIERS.map((item, idx) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => handleSelectTier(idx)}
                      className={cn(
                        "min-h-[34px] rounded-full px-3 text-xs font-semibold transition-colors",
                        idx === tierIndex
                          ? "bg-primary-900 text-neutral-0"
                          : "text-primary-900/75",
                      )}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
                <div className="mt-5 flex items-baseline justify-center tabular-nums">
                  <span className="font-heading text-5xl font-bold text-primary-900">
                    Rp{shownThousands}
                  </span>
                  <span className="font-heading text-2xl font-semibold text-neutral-500">
                    .000
                  </span>
                </div>
                <p className="mt-1 text-xs text-neutral-600">
                  per {tier.unit} · donasi sekali atau rutin
                </p>
                <Link
                  href={`/salurkan?nominal=${tier.nominal}`}
                  className="mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-primary-900 px-5 text-sm font-semibold text-neutral-0"
                >
                  Salurkan Sekarang
                  <ArrowRight className="size-4" aria-hidden />
                </Link>
                <button
                  type="button"
                  onClick={handleToggleBook}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-primary-700"
                >
                  <RotateCcw className="size-3.5" aria-hidden />
                  Tutup buku
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
