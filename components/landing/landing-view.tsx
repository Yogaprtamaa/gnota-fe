"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import { ClosingFooter } from "@/components/landing/closing-footer";
import { DonationJourney3D } from "@/components/landing/donation-journey-3d";
import LineWaves from "@/components/LineWaves";
import { LandingExtras } from "@/components/landing/landing-extras";
import { OrbitHero } from "@/components/landing/orbit-hero";
import { ProgramOrbitShowcase } from "@/components/landing/program-orbit-showcase";

const DonationNotebookCta = dynamic(
  () =>
    import("@/components/landing/donation-notebook-cta").then(
      (mod) => mod.DonationNotebookCta,
    ),
  { ssr: false },
);
const ProgramFanDeck = dynamic(
  () =>
    import("@/components/landing/program-fan-deck").then(
      (mod) => mod.ProgramFanDeck,
    ),
  { ssr: false },
);
const TentangEditorial = dynamic(
  () =>
    import("@/components/landing/tentang-editorial").then(
      (mod) => mod.TentangEditorial,
    ),
  { ssr: false },
);
import { useOrg } from "@/components/layout/org-context";
import { formatRupiahCompact } from "@/lib/format";
import { ringkasanDana } from "@/lib/keuangan";
import { listDonasi } from "@/mocks/donasi-store";
import { listDonatur } from "@/mocks/donatur-store";
import { listProyek } from "@/mocks/proyek-store";

gsap.registerPlugin(ScrollTrigger);

export function LandingView() {
  const { org } = useOrg();

  const allProjects = listProyek();
  const donations = listDonasi();
  const donors = listDonatur();
  const summaryDana = ringkasanDana();

  const totalTerkumpul = donations
    .filter((item) => item.status !== "dikembalikan")
    .reduce((sum, item) => sum + item.nominal, 0);
  const totalTersalurkan =
    summaryDana.terikat.keluar +
    summaryDana.tidak_terikat.keluar +
    summaryDana.dana_abadi.keluar;

  const rootRef = useRef<HTMLDivElement | null>(null);
  const dampakRef = useRef<HTMLElement | null>(null);
  const [animatedTotal, setAnimatedTotal] = useState(totalTerkumpul);

  // Unified GSAP + ScrollTrigger scroll choreography for Giant Impact Counter
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      if (dampakRef.current) {
        const counter = { value: 0 };
        gsap.to(counter, {
          value: totalTerkumpul,
          duration: 1.35,
          ease: "power3.out",
          onUpdate: () => setAnimatedTotal(Math.round(counter.value)),
          scrollTrigger: {
            trigger: dampakRef.current,
            start: "top 78%",
            once: true,
          },
        });

        const leftPhoto = dampakRef.current.querySelector(
          "[data-impact-photo='left']",
        );
        const rightPhoto = dampakRef.current.querySelector(
          "[data-impact-photo='right']",
        );

        if (leftPhoto && rightPhoto) {
          gsap.fromTo(
            [leftPhoto, rightPhoto],
            { opacity: 0, scale: 0.82, y: 24 },
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: 0.8,
              stagger: 0.14,
              ease: "back.out(1.5)",
              scrollTrigger: {
                trigger: dampakRef.current,
                start: "top 78%",
                once: true,
              },
            },
          );

          gsap.to(leftPhoto, {
            y: -18,
            rotation: -10,
            ease: "none",
            scrollTrigger: {
              trigger: dampakRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2,
            },
          });

          gsap.to(rightPhoto, {
            y: 18,
            rotation: 10,
            ease: "none",
            scrollTrigger: {
              trigger: dampakRef.current,
              start: "top bottom",
              end: "bottom top",
              scrub: 1.2,
            },
          });
        }
      }
    }, root);

    return () => ctx.revert();
  }, [totalTerkumpul]);

  return (
    <div
      ref={rootRef}
      className="relative min-h-dvh w-full overflow-x-clip bg-neutral-0 text-neutral-800"
    >
      {/* Full-page GN-OTA LineWaves canvas flowing behind the landing sections */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0">
        <LineWaves
          color1="#286caf"
          color2="#5fb2e4"
          color3="#184c84"
          colorCycleSpeed={0.6}
          speed={0.18}
          lineCount={62}
          lineWidth={1.2}
          glow={0.5}
          brightness={0.9}
          highlight={1}
          highlightWidth={1.1}
          warpIntensity={1}
          warpScale={1.2}
          rotation={-24}
          edgeFade={0.28}
          enableMouseInteraction
          mouseInfluence={1.2}
          clickRipple={false}
          intro
          lightMode
          opacity={0.55}
          maxDevicePixelRatio={1.75}
          style={{ width: "100%", height: "100%" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-neutral-0/72 via-neutral-0/52 to-neutral-0/76" />
      </div>

      <div className="relative z-10">
      {/* 1. INTERACTIVE 3D ORBIT HERO */}
      <OrbitHero totalTerkumpul={totalTerkumpul} donorCount={donors.length} />

      <div>
        {/* 2 & 3. ARCHITECTURAL PARTNER MARQUEE + EDITORIAL TENTANG KAMI */}
        <TentangEditorial
          orgName={org.nama}
          totalTersalurkan={totalTersalurkan}
          programCount={allProjects.length}
        />

        {/* 4. IMMERSIVE THREE.JS SCROLL STORYTELLING — ALUR DONASI */}
        <DonationJourney3D
          totalTerkumpul={totalTerkumpul}
          totalTersalurkan={totalTersalurkan}
          donorCount={donors.length}
          programCount={allProjects.length}
        />

        {/* 5. GIANT CENTERED IMPACT COUNTER WITH TILTED PHOTO CARDS */}
        <section
          id="dampak"
          ref={dampakRef}
          className="bg-transparent py-18 sm:py-24"
        >
          <div className="mx-auto max-w-[1040px] px-4 text-center sm:px-6">
            <h2 className="mx-auto max-w-[22ch] font-heading text-3xl font-semibold leading-[1.15] tracking-[-0.015em] text-balance text-primary-900 sm:text-4xl">
              Bersama, Kita Angkat Harapan &amp; Nyalakan Perubahan.
            </h2>
            <p className="mx-auto mt-3 max-w-[46ch] text-base leading-[1.6] text-pretty text-neutral-600">
              Ketika kita bergerak bersama, sekecil apa pun kontribusi dapat
              membuka jalan pendidikan dan masa depan yang lebih baik.
            </p>

            {/* Giant Metric Flanked by Tilted Photo Thumbnails */}
            <div className="mt-10 flex items-center justify-center gap-6 sm:gap-10">
              <div
                data-impact-photo="left"
                className="hidden h-24 w-36 shrink-0 -rotate-6 overflow-hidden rounded-2xl border-4 border-neutral-0 shadow-md will-change-transform md:block"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/program-community.jpg"
                  alt="Aktivitas program komunitas"
                  className="size-full object-cover"
                />
              </div>

              <p className="font-heading text-5xl font-semibold leading-[1.05] tracking-[-0.03em] tabular-nums text-primary-900 sm:text-7xl lg:text-[5rem]">
                {formatRupiahCompact(animatedTotal)}+
              </p>

              <div
                data-impact-photo="right"
                className="hidden h-24 w-36 shrink-0 rotate-6 overflow-hidden rounded-2xl border-4 border-neutral-0 shadow-md will-change-transform md:block"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/program-skills.jpg"
                  alt="Pelatihan keterampilan pemuda"
                  className="size-full object-cover"
                />
              </div>
            </div>

            <div className="mt-8 flex flex-col items-center gap-2.5">
              <Link
                href="/salurkan"
                className="inline-flex min-h-[46px] items-center gap-3 whitespace-nowrap rounded-full bg-primary-900 pl-5 pr-1.5 text-sm font-semibold text-neutral-0 transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                Bergabung Berdonasi
                <span className="flex size-8 items-center justify-center rounded-full bg-neutral-0 text-primary-900">
                  <ArrowRight className="size-4" aria-hidden />
                </span>
              </Link>
              <p className="text-xs font-medium tabular-nums text-neutral-600">
                {donors.length} donatur &amp; mitra telah bergabung · 100%
                tercatat audit
              </p>
            </div>
          </div>
        </section>

        {/* 6. GSAP ORBIT SHOWCASE — SOROTAN PROGRAM PRIORITAS */}
        <ProgramOrbitShowcase />

        {/* 7. INTERACTIVE FANNED PROGRAM CARD DECK */}
        <ProgramFanDeck projects={allProjects} />

        {/* 8. SPIRAL NOTEBOOK DONATION PASS (GSAP 3D UNFOLD + WINGED STICKER) */}
        <DonationNotebookCta />

        {/* 9. HELP CENTER FAQ */}
        <LandingExtras />
      </div>

      {/* 7. CLOSING CALL TO ACTION & FOOTER (Knock) */}
      <ClosingFooter />
      </div>
    </div>
  );
}
