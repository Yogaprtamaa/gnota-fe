"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ChevronRight, Search, X } from "lucide-react";
import { useOrg } from "@/components/layout/org-context";
import { cn } from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

const FAQ_ITEMS = [
  {
    q: "Bagaimana saya tahu donasi saya benar-benar sampai ke anak asuh?",
    a: "Setiap donasi dicocokkan langsung dengan bukti mutasi bank resmi, dipetakan ke pos Rencana Anggaran Biaya (RAB) dengan persetujuan Pengurus, dan setiap penyaluran di lapangan wajib melampirkan nota belanja serta dokumentasi foto.",
  },
  {
    q: "Apakah ada nominal minimal untuk mulai berdonasi?",
    a: "Anda dapat mulai berbagi dari Rp10.000 melalui halaman formulir donasi. Setiap nominal menampilkan estimasi dampak nyata—mulai dari paket alat tulis dan buku hingga dukungan beasiswa bulanan.",
  },
  {
    q: "Apakah saya harus membuat akun untuk menyalurkan donasi?",
    a: "Tidak perlu. Anda dapat langsung mengisi nominal, memilih program tujuan atau Dana Umum Yayasan, dan menyelesaikan proses checkout dalam hitungan menit tanpa login.",
  },
  {
    q: "Metode pembayaran apa saja yang tersedia?",
    a: "Kami menerima transfer bank resmi yayasan (BSI, Bank Mandiri, dan BCA), QRIS Nasional (GoPay, OVO, Dana, ShopeePay, dan Mobile Banking), serta setor tunai langsung di sekretariat.",
  },
  {
    q: "Bisakah saya berdonasi secara anonim sebagai Hamba Allah?",
    a: "Bisa. Aktifkan opsi Hamba Allah pada formulir donasi agar nama Anda disembunyikan dari daftar aktivitas publik, sementara tanda terima dan laporan tetap tercatat rapi secara internal.",
  },
  {
    q: "Bagaimana cara perusahaan atau komunitas bermitra melalui program CSR?",
    a: "Pilih mode Lembaga / CSR di halaman /salurkan atau hubungi email resmi yayasan. Tim kami menyiapkan proposal program, rincian RAB per wilayah, serta laporan dampak lengkap yang siap diaudit.",
  },
];

export function LandingExtras() {
  const { org } = useOrg();
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const sectionRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);

  const filteredItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return FAQ_ITEMS;
    return FAQ_ITEMS.filter(
      (item) =>
        item.q.toLowerCase().includes(q) || item.a.toLowerCase().includes(q),
    );
  }, [query]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  // GSAP ScrollTrigger reveal for FAQ banner & 2-column split
  useEffect(() => {
    const root = sectionRef.current;
    if (!root) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        root.querySelectorAll("[data-faq-hero]"),
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.72,
          stagger: 0.09,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root,
            start: "top 80%",
            once: true,
          },
        },
      );

      gsap.fromTo(
        root.querySelectorAll("[data-faq-col]"),
        { opacity: 0, y: 24 },
        {
          opacity: 1,
          y: 0,
          duration: 0.7,
          stagger: 0.12,
          ease: "power3.out",
          scrollTrigger: {
            trigger: root.querySelector("[data-faq-grid]"),
            start: "top 84%",
            once: true,
          },
        },
      );
    }, root);

    return () => ctx.revert();
  }, []);

  return (
    <section id="faq" ref={sectionRef} className="w-full bg-transparent">
      {/* Full-Bleed Scenic Painterly Watercolor Hills Banner (no duplicate navbar) */}
      <div className="relative overflow-hidden px-4 py-16 sm:px-6 sm:py-24">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/faq-hills-banner.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 size-full object-cover object-bottom select-none"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#eff7fc]/55 via-transparent to-transparent"
        />

        {/* Centered Help Heading + Live Search Input */}
        <div className="relative z-10 mx-auto max-w-xl text-center">
          <h2
            data-faq-hero
            className="font-heading text-3xl font-semibold leading-[1.12] tracking-[-0.02em] text-balance text-primary-900 sm:text-[2.5rem]"
          >
            Ada yang bisa kami bantu?
          </h2>
          <p
            data-faq-hero
            className="mx-auto mt-3 max-w-[50ch] text-sm leading-[1.6] text-pretty text-primary-900/80 sm:text-base"
          >
            Selamat datang di Pusat Bantuan {org.singkatan}. Temukan jawaban
            cepat seputar penyaluran donasi, verifikasi RAB, dan transparansi
            program kami.
          </p>

          <div data-faq-hero className="mx-auto mt-7 max-w-[420px]">
            <label className="relative flex h-12 items-center rounded-xl bg-neutral-0 px-3.5 shadow-[0_12px_28px_-14px_rgba(16,68,112,0.24)] ring-1 ring-primary-100/80 focus-within:ring-2 focus-within:ring-sky-400">
              <Search
                className="size-4 shrink-0 text-neutral-500"
                aria-hidden
              />
              <input
                ref={searchInputRef}
                type="search"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setOpenFaq(0);
                }}
                placeholder="Cari pertanyaan…"
                aria-label="Cari pertanyaan FAQ"
                className="h-full w-full bg-transparent px-2.5 text-base text-primary-900 placeholder:text-neutral-500 focus:outline-none sm:text-sm"
              />
              {query ? (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Hapus pencarian"
                  className="flex size-6 shrink-0 items-center justify-center rounded-full text-neutral-500 transition-colors hover:bg-primary-50 hover:text-primary-900"
                >
                  <X className="size-3.5" aria-hidden />
                </button>
              ) : (
                <kbd className="hidden shrink-0 items-center gap-0.5 font-mono text-[11px] font-medium text-neutral-500 sm:inline-flex">
                  ⌘K
                </kbd>
              )}
            </label>
          </div>
        </div>
      </div>

      {/* Full-Width Clean Two-Column FAQ Split */}
      <div
        data-faq-grid
        className="mx-auto grid max-w-[1140px] grid-cols-1 gap-10 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-12 lg:gap-14"
      >
            {/* Left Support Intro */}
            <div data-faq-col className="lg:col-span-4">
              <p className="text-xs font-medium text-neutral-600">Bantuan</p>
              <h3 className="mt-1.5 font-heading text-3xl font-semibold tracking-[-0.02em] text-primary-900">
                FAQS
              </h3>
              <p className="mt-3 max-w-[30ch] text-sm leading-[1.65] text-pretty text-neutral-600">
                Punya pertanyaan? Kami punya jawabannya. Telusuri pertanyaan
                yang paling sering ditanyakan oleh donatur dan mitra kami di
                sini.
              </p>
            </div>

            {/* Right Minimal Hairline Accordion List */}
            <div data-faq-col className="lg:col-span-8">
              {filteredItems.length === 0 ? (
                <div className="py-8 text-center sm:text-left">
                  <p className="text-sm font-medium text-primary-900">
                    Tidak ada pertanyaan yang cocok dengan “{query}”.
                  </p>
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="mt-2 text-xs font-semibold text-primary-500 hover:text-primary-900 hover:underline"
                  >
                    Tampilkan semua pertanyaan
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-primary-100 border-b border-primary-100">
                  {filteredItems.map((item, idx) => {
                    const isOpen = openFaq === idx;
                    return (
                      <div key={item.q}>
                        <button
                          type="button"
                          aria-expanded={isOpen}
                          onClick={() => setOpenFaq(isOpen ? null : idx)}
                          className="group flex min-h-[64px] w-full items-center justify-between gap-4 py-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                        >
                          <span className="text-[15px] font-medium leading-[1.45] text-primary-900 transition-colors group-hover:text-primary-500 sm:text-base">
                            {item.q}
                          </span>
                          <ChevronRight
                            aria-hidden="true"
                            className={cn(
                              "size-4 shrink-0 text-primary-900/70 transition-transform duration-200",
                              isOpen ? "rotate-90 text-primary-500" : "",
                            )}
                          />
                        </button>
                        {isOpen ? (
                          <p className="max-w-[60ch] pb-5 pr-8 text-sm leading-[1.68] text-pretty text-neutral-600">
                            {item.a}
                          </p>
                        ) : null}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
      </div>
    </section>
  );
}
