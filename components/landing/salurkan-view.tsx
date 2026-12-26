"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  ChevronRight,
  Copy,
  CreditCard,
  EyeOff,
  HeartHandshake,
  Landmark,
  Printer,
  QrCode,
  ShieldCheck,
  Sparkles,
  User2,
  Wallet,
} from "lucide-react";
import {
  getImpactMessage,
  NOMINAL_PRESETS,
} from "@/components/landing/impact-copy";
import { useOrg } from "@/components/layout/org-context";
import {
  CreditShop,
  type CreditPack,
  type SavedCard,
} from "@/components/ui/credit-shop";
import { ReceiptPrinter } from "@/components/ui/receipt-printer";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { demoToday } from "@/lib/demo-date";
import { formatRupiah, formatRupiahCompact, formatTanggal } from "@/lib/format";
import { fundClassMeta } from "@/lib/status";
import { cn } from "@/lib/utils";
import { logAudit } from "@/mocks/audit-store";
import { addDonasi, listDonasi } from "@/mocks/donasi-store";
import { createDonatur, listDonatur } from "@/mocks/donatur-store";
import { listProyek } from "@/mocks/proyek-store";
import type { DonorType, PaymentMethod } from "@/types/domain";

const PROJECT_IMAGES: Record<string, string> = {
  "prj-01": "/images/impact-students.jpg",
  "prj-02": "/images/impact-community.jpg",
  "prj-03": "/images/program-community.jpg",
  "prj-04": "/images/program-skills.jpg",
  "prj-05": "/images/hero-hands.jpg",
};

interface PaymentChannel {
  id: string;
  metode: PaymentMethod;
  tab: "transfer" | "qris" | "tunai";
  brand: string;
  subtitle: string;
  nomor: string;
  display: string;
  last4: string;
  badge: string;
}

const PAYMENT_CHANNELS: PaymentChannel[] = [
  {
    id: "bsi",
    metode: "transfer",
    tab: "transfer",
    brand: "Bank Syariah Indonesia (BSI)",
    subtitle: "Rekening Utama Yayasan",
    nomor: "7120456890",
    display: "7120-456-890",
    last4: "6890",
    badge: "Utama",
  },
  {
    id: "mandiri",
    metode: "transfer",
    tab: "transfer",
    brand: "Bank Mandiri",
    subtitle: "Rekening Program & CSR",
    nomor: "1320089451234",
    display: "132-00-8945123-4",
    last4: "1234",
    badge: "CSR",
  },
  {
    id: "bca",
    metode: "transfer",
    tab: "transfer",
    brand: "Bank Central Asia (BCA)",
    subtitle: "Rekening Beasiswa Anak Asuh",
    nomor: "5420987612",
    display: "542-098-7612",
    last4: "7612",
    badge: "Cepat",
  },
  {
    id: "qris",
    metode: "lainnya",
    tab: "qris",
    brand: "QRIS Nasional GN-OTA",
    subtitle: "GoPay, OVO, Dana, ShopeePay, Mobile Banking",
    nomor: "ID102600049182",
    display: "NMID · ID102600049182",
    last4: "9182",
    badge: "Instan",
  },
  {
    id: "tunai",
    metode: "tunai",
    tab: "tunai",
    brand: "Setor Tunai Sekretariat",
    subtitle: "Kwitansi resmi langsung dari pengurus",
    nomor: "SEKRETARIAT-01",
    display: "Kantor Sekretariat Yayasan",
    last4: "0001",
    badge: "Resmi",
  },
];

export function SalurkanView() {
  const { org } = useOrg();
  const { toast } = useToast();
  const searchParams = useSearchParams();

  const allProjects = listProyek();
  const donatableProjects = useMemo(
    () =>
      allProjects.filter((item) =>
        ["berjalan", "disetujui", "dalam_verifikasi", "diajukan"].includes(
          item.status,
        ),
      ),
    [allProjects],
  );

  const paramProject = searchParams.get("proyek") ?? "";
  const validInitialProject = donatableProjects.some(
    (item) => item.id === paramProject,
  )
    ? paramProject
    : "";
  const paramNominal = searchParams.get("nominal");
  const validInitialNominal =
    paramNominal && Number(paramNominal) >= 10_000 ? paramNominal : "250000";

  const [refreshKey, setRefreshKey] = useState(0);
  const [stage, setStage] = useState<"form" | "checkout" | "receipt">("form");
  const [projectId, setProjectId] = useState(validInitialProject);
  const [nominal, setNominal] = useState(validInitialNominal);
  const [paymentTab, setPaymentTab] = useState<"transfer" | "qris" | "tunai">(
    "transfer",
  );
  const [channelId, setChannelId] = useState("bsi");
  const [detailTab, setDetailTab] = useState<"program" | "live">("program");
  const [tipe, setTipe] = useState<DonorType>("perorangan");
  const [nama, setNama] = useState("");
  const [kontak, setKontak] = useState("");
  const [anonim, setAnonim] = useState(false);
  const [showNote, setShowNote] = useState(false);
  const [catatan, setCatatan] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [deliveredCode, setDeliveredCode] = useState<string | null>(null);
  const [paidSummary, setPaidSummary] = useState<{
    code: string;
    nominal: number;
    channelBrand: string;
    donorName: string;
    programTitle: string;
    dateLabel: string;
  } | null>(null);
  const receiptTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (receiptTimerRef.current) window.clearTimeout(receiptTimerRef.current);
    };
  }, []);

  void refreshKey;
  const donations = listDonasi();
  const donors = listDonatur();
  const donaturMap = new Map(donors.map((item) => [item.id, item]));
  const totalTerkumpul = donations
    .filter((item) => item.status !== "dikembalikan")
    .reduce((sum, item) => sum + item.nominal, 0);

  const recentFeed = donations
    .filter((item) => item.status !== "dikembalikan")
    .slice(0, 5)
    .map((donasi) => {
      const donor = donaturMap.get(donasi.donaturId);
      return {
        donasi,
        name: donor?.anonim ? "Hamba Allah" : (donor?.nama ?? "Donatur"),
      };
    });

  const numericNominal = Number(nominal) || 0;
  const selectedProject = donatableProjects.find(
    (item) => item.id === projectId,
  );
  const selectedChannel =
    PAYMENT_CHANNELS.find((ch) => ch.id === channelId) ?? PAYMENT_CHANNELS[0];
  const visibleChannels = PAYMENT_CHANNELS.filter(
    (ch) => ch.tab === paymentTab,
  );
  const impactMessage = getImpactMessage(numericNominal);
  const heroCover = selectedProject
    ? (PROJECT_IMAGES[selectedProject.id] ?? "/images/impact-students.jpg")
    : "/images/impact-students.jpg";

  const copyRekening = (label: string, nomor: string) => {
    navigator.clipboard?.writeText(nomor);
    toast(`Nomor ${label} berhasil disalin.`, "info");
  };

  const handleSelectTab = (nextTab: "transfer" | "qris" | "tunai") => {
    setPaymentTab(nextTab);
    const first = PAYMENT_CHANNELS.find((ch) => ch.tab === nextTab);
    if (first) setChannelId(first.id);
  };

  const handleProceedCheckout = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};

    if (!Number.isFinite(numericNominal) || numericNominal < 10_000) {
      nextErrors.nominal = "Nominal donasi minimal Rp10.000.";
    }
    if (!nama.trim() && !anonim) {
      nextErrors.nama = "Nama donatur wajib diisi (atau aktifkan Hamba Allah).";
    }
    if (!kontak.trim()) {
      nextErrors.kontak = "WhatsApp atau email wajib diisi untuk tanda terima.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setDeliveredCode(null);
    setStage("checkout");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Build CreditShop checkout packs centered around the donor's exact amount
  const checkoutPacks: CreditPack[] = useMemo(() => {
    const baseName = selectedProject
      ? selectedProject.judul
      : "Dana Umum Yayasan";
    const lower = Math.max(50_000, Math.round(numericNominal / 2 / 10_000) * 10_000);
    const higher = Math.max(numericNominal * 2, 500_000);
    return [
      {
        id: "tier-lower",
        name: "Kontribusi Ringan",
        credits: lower,
        price: lower,
        color: "#5fb2e4",
      },
      {
        id: "tier-chosen",
        name: baseName,
        credits: numericNominal,
        price: numericNominal,
        tag: "Pilihan Anda",
        color: "#f8c040",
      },
      {
        id: "tier-higher",
        name: "Dampak Berlipat",
        credits: higher,
        price: higher,
        tag: "2× Dampak",
        color: "#286caf",
      },
    ];
  }, [numericNominal, selectedProject]);

  const checkoutCards: SavedCard[] = useMemo(
    () =>
      PAYMENT_CHANNELS.map((ch) => ({
        id: ch.id,
        brand: ch.brand,
        last4: ch.last4,
        exp: ch.badge,
      })),
    [],
  );

  const handleCheckoutPay = async (pack: CreditPack, card: SavedCard) => {
    const matchedChannel =
      PAYMENT_CHANNELS.find((ch) => ch.id === card.id) ?? selectedChannel;
    const effectiveName = nama.trim() || "Hamba Allah";

    const donatur = createDonatur({
      nama: effectiveName,
      tipe,
      kontak: kontak.trim(),
      anonim,
      catatan: "Donasi publik melalui checkout /salurkan",
    });

    const donasi = addDonasi({
      donaturId: donatur.id,
      nominal: pack.price,
      tanggal: demoToday,
      metode: matchedChannel.metode,
      klasifikasi: selectedProject ? "terikat" : "tidak_terikat",
      proyekIds: selectedProject ? [selectedProject.id] : [],
      catatan:
        catatan.trim() ||
        (selectedProject
          ? `Donasi publik (${matchedChannel.brand}) untuk ${selectedProject.judul}`
          : `Donasi publik (${matchedChannel.brand}) untuk Dana Umum Yayasan`),
      buktiNama: `slip-amanah-${Math.floor(1000 + Math.random() * 9000)}.pdf`,
    });

    logAudit({
      aktor: anonim ? "Hamba Allah (Publik)" : effectiveName,
      role: "administrator",
      aksi: "Menerima komitmen donasi publik",
      entitas: "Donasi",
      entitasId: donasi.id,
      detail: `${formatRupiah(pack.price)} via ${matchedChannel.brand} untuk ${
        selectedProject ? selectedProject.judul : "Dana Umum Yayasan"
      }`,
    });

    const code = donasi.id.slice(0, 12).toUpperCase();
    const nowTime = new Date().toLocaleTimeString("id-ID", {
      hour: "2-digit",
      minute: "2-digit",
    });

    setDeliveredCode(code);
    setPaidSummary({
      code,
      nominal: pack.price,
      channelBrand: matchedChannel.brand,
      donorName: anonim ? "Hamba Allah" : effectiveName,
      programTitle: selectedProject
        ? selectedProject.judul
        : "Dana Umum Yayasan",
      dateLabel: `${formatTanggal(demoToday)}, ${nowTime} WIB`,
    });
    setRefreshKey((k) => k + 1);
    toast(
      `Donasi ${formatRupiah(pack.price)} berhasil dicatat di sistem.`,
      "success",
    );
  };

  const handleDelivered = (pack: CreditPack) => {
    toast(
      `Akad penyaluran ${formatRupiah(pack.price)} disahkan. Mencetak kwitansi…`,
      "success",
    );
    if (receiptTimerRef.current) window.clearTimeout(receiptTimerRef.current);
    receiptTimerRef.current = window.setTimeout(() => {
      setStage("receipt");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }, 1200);
  };

  const handleDonateAgain = () => {
    if (receiptTimerRef.current) window.clearTimeout(receiptTimerRef.current);
    setDeliveredCode(null);
    setPaidSummary(null);
    setStage("form");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="flex min-h-dvh w-full flex-col bg-neutral-0 text-neutral-800">
        {stage === "receipt" && paidSummary ? (
          /* ═══════════════════════════════════════════════════════════════
             STAGE 3 — INTERACTIVE RECEIPT PRINTER KWITANSI RESMI
             ═══════════════════════════════════════════════════════════════ */
          <div className="flex min-h-dvh flex-1 flex-col justify-center bg-gradient-to-b from-sky-50/85 via-neutral-0 to-neutral-0 px-4 py-10 sm:px-8 sm:py-14">
            <div className="mx-auto grid w-full max-w-[980px] grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-12">
              {/* Left Confirmation Details */}
              <div className="lg:col-span-6 lg:pt-4">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-success/12 px-3.5 py-1.5 text-xs font-semibold text-success">
                  <Check className="size-3.5 stroke-[2.6]" aria-hidden />
                  Pembayaran &amp; Akad Disahkan
                </span>

                <h1 className="mt-4 font-heading text-3xl font-semibold leading-[1.1] tracking-[-0.02em] text-balance text-primary-900 sm:text-4xl">
                  Terima kasih, amanah Anda telah tercatat.
                </h1>

                <p className="mt-3 max-w-[46ch] text-sm leading-[1.65] text-pretty text-neutral-600 sm:text-base">
                  Kwitansi resmi tercetak otomatis di mesin cetak samping. Anda
                  dapat menarik kertas ke bawah untuk menyobeknya sebagai bukti
                  donasi.
                </p>

                <div className="mt-6 space-y-3 rounded-[24px] border border-primary-100 bg-neutral-0 p-5 shadow-xs">
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-neutral-600">Kode Transaksi</span>
                    <button
                      type="button"
                      onClick={() =>
                        copyRekening("Kode transaksi", paidSummary.code)
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-sky-50 px-3 py-1 font-mono font-semibold text-primary-900 transition-colors hover:bg-sky-100"
                    >
                      {paidSummary.code}
                      <Copy className="size-3" aria-hidden />
                    </button>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-neutral-600">Donatur</span>
                    <span className="font-semibold text-primary-900">
                      {paidSummary.donorName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-neutral-600">Program Tujuan</span>
                    <span className="truncate font-semibold text-primary-900">
                      {paidSummary.programTitle}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 text-xs">
                    <span className="text-neutral-600">Kanal Pembayaran</span>
                    <span className="font-semibold text-primary-900">
                      {paidSummary.channelBrand}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3 border-t border-primary-100 pt-3 text-sm">
                    <span className="font-medium text-neutral-600">
                      Total Disalurkan
                    </span>
                    <span className="font-heading text-lg font-semibold tabular-nums text-primary-900">
                      {formatRupiah(paidSummary.nominal)}
                    </span>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/"
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-primary-900 px-6 text-sm font-semibold text-neutral-0 transition-colors hover:bg-primary-700"
                  >
                    Kembali ke Beranda
                    <ArrowRight className="size-4" aria-hidden />
                  </Link>
                  <button
                    type="button"
                    onClick={handleDonateAgain}
                    className="inline-flex min-h-[46px] items-center gap-2 rounded-full bg-sky-50 px-5 text-sm font-semibold text-primary-900 transition-colors hover:bg-sky-100"
                  >
                    Salurkan Donasi Lagi
                  </button>
                </div>
              </div>

              {/* Right Interactive Thermal Receipt Printer */}
              <div className="flex justify-center lg:col-span-6 lg:justify-end">
                <ReceiptPrinter
                  theme="gnota"
                  autoPrint
                  store={org.nama}
                  address={`${org.singkatan} · Transparansi Audit RAB`}
                  date={paidSummary.dateLabel}
                  orderNumber={paidSummary.code}
                  table={paidSummary.channelBrand.split(" ")[0]}
                  message="Terima kasih · 100% amanah ke RAB"
                  items={[
                    {
                      name: paidSummary.programTitle,
                      price: paidSummary.nominal,
                    },
                    { name: "Biaya Platform", price: 0 },
                  ]}
                  taxRate={0}
                  tips={[]}
                  formatMoney={(v) => formatRupiah(v)}
                  formatPlain={(v) => formatRupiah(v)}
                  labels={{
                    total: "Total Donasi",
                    subtotal: "Subtotal",
                    orderPrefix: "No.",
                    ready: "Siap",
                    printing: "Mencetak…",
                    pullToTear: "Tarik sobek",
                    thankYou: "Terima kasih",
                    printReceipt: "Cetak Kwitansi",
                    tearOff: "Sobek Kwitansi",
                    newReceipt: "Cetak Ulang",
                    none: "Tanpa",
                  }}
                  onTear={() =>
                    toast("Kwitansi berhasil disobek. Terima kasih!", "info")
                  }
                />
              </div>
            </div>
          </div>
        ) : stage === "checkout" ? (
          /* ═══════════════════════════════════════════════════════════════
             STAGE 2 — GN-OTA THEMED CREDITSHOP ROBOT CHECKOUT
             ═══════════════════════════════════════════════════════════════ */
          <div className="flex min-h-dvh flex-1 flex-col justify-center bg-sky-50/70 px-4 py-6 sm:px-8 sm:py-10">
            <div className="mx-auto w-full max-w-[1320px]">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-primary-500">
                  Tahap 2 dari 2 · Verifikasi &amp; Penyaluran
                </p>
                <h1 className="mt-1 font-heading text-2xl font-semibold text-primary-900 sm:text-3xl">
                  Konfirmasi &amp; Sahkan Donasi Anda
                </h1>
                <p className="mt-1 text-sm text-neutral-600">
                  Donatur:{" "}
                  <strong className="font-semibold text-primary-900">
                    {anonim ? "Hamba Allah" : nama.trim() || "Donatur"}
                  </strong>{" "}
                  · Tujuan:{" "}
                  <strong className="font-semibold text-primary-900">
                    {selectedProject
                      ? selectedProject.judul
                      : "Dana Umum Yayasan"}
                  </strong>
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                {deliveredCode && paidSummary ? (
                  <button
                    type="button"
                    onClick={() => {
                      if (receiptTimerRef.current) {
                        window.clearTimeout(receiptTimerRef.current);
                      }
                      setStage("receipt");
                    }}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full bg-primary-900 px-4 text-xs font-semibold text-neutral-0 transition-colors hover:bg-primary-700"
                  >
                    <Printer className="size-3.5" aria-hidden />
                    Cetak Kwitansi
                  </button>
                ) : null}
                <button
                  type="button"
                  onClick={() => setStage("form")}
                  className="inline-flex min-h-[40px] items-center gap-1.5 rounded-full border border-primary-100 bg-neutral-0 px-4 text-xs font-semibold text-primary-900 transition-colors hover:bg-primary-50"
                >
                  <ArrowLeft className="size-3.5" aria-hidden />
                  Ubah Rincian Donasi
                </button>
              </div>
            </div>

            <CreditShop
              packs={checkoutPacks}
              cards={checkoutCards}
              initialPackId="tier-chosen"
              initialCardId={selectedChannel.id}
              autoStart
              balance={totalTerkumpul}
              currency="Rp"
              unit="donasi"
              workspace={
                selectedProject ? selectedProject.lokasi : org.singkatan
              }
              formatPrice={(v) => formatRupiah(v)}
              formatAmount={(v) => formatRupiahCompact(v)}
              onPay={handleCheckoutPay}
              onDelivered={handleDelivered}
              onCancel={() => setStage("form")}
              copy={{
                depotTitle: `DEPOT ${org.singkatan.toUpperCase()}`,
                bayCode: "RAB",
                figureCaption: `FIG. 01 — VERIFIKASI & PENYALURAN AMANAH · ${org.nama.toUpperCase()}`,
                rackTitle: "RAK A · POS RAB",
                benchLabel: "MEJA VERIFIKASI",
                exitLabel: "SALUR",
                balancePrefix: "DANA",
                slipTitle: "Slip Komitmen Donasi",
                stepLabels: ["RAB", "Kemas", "Bayar", "Salur", "Akad"],
                idleHeading: "Menyiapkan alokasi",
                idleSubtitle:
                  "Tim pos amanah memindai slot RAB dan menyiapkan berkas donasi Anda.",
                checkoutHeading: "Konfirmasi Donasi",
                courierFeeLabel: "Biaya platform",
                courierFeeValue: "Rp0 (100% ke program)",
                payWithLabel: "Kanal transfer terpilih",
                payNowLabel: "Catat & Konfirmasi",
                authorisingLabel: "Mencatat ke sistem…",
                cancelLabel: "Kembali ubah nominal",
                paidHeading: "Donasi tercatat.",
                courierSectionLabel: "Penyaluran ke program",
                courierEnRoute: "Menyalurkan",
                courierLoading: "Memuat",
                signHeading: "Paraf akad donasi.",
                signPadCaption: "Tanda tangan / paraf donatur",
                clearLabel: "Hapus",
                acceptLabel: "Sahkan penyaluran",
                deliveredHeading: "Amanah tersalurkan.",
                deliveredStamp: "TERCATAT",
                balanceCardLabel: "Total Dana Terhimpun",
                newOrderLabel: "Kirim donasi lagi",
                signBubble: "PARAF AKAD",
              }}
            />
            </div>
          </div>
        ) : (
          /* ═══════════════════════════════════════════════════════════════
             STAGE 1 — FULL-PAGE 3-COLUMN FINTECH DONATION FORM (GN-OTA PALETTE)
             ═══════════════════════════════════════════════════════════════ */
          <form
            onSubmit={handleProceedCheckout}
            noValidate
            className="grid flex-1 grid-cols-1 lg:grid-cols-12"
          >
            {/* COLUMN 1 — LEFT BRAND PANEL (GN-OTA Primary Navy #184c84 + Sky/Gold Geometric Stripes) */}
            <aside className="relative flex flex-col justify-between overflow-hidden bg-primary-700 text-neutral-0 lg:col-span-3">
              {/* Subtle geometric diagonal corner stripes echoing reference */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -left-6 -top-6 h-24 w-28 -rotate-45 opacity-45"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, #5fb2e4 0 4px, transparent 4px 10px)",
                }}
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -right-4 bottom-28 h-24 w-28 -rotate-45 opacity-40"
                style={{
                  backgroundImage:
                    "repeating-linear-gradient(90deg, #f8c040 0 4px, transparent 4px 10px)",
                }}
              />

              <div className="relative z-10 p-6 sm:p-8">
                {/* Clean inline Back + Brand Mark (replaces distracting top navbar) */}
                <div className="flex items-center justify-between gap-3">
                  <div className="inline-flex h-11 min-w-11 items-center justify-center rounded-2xl bg-accent-400 px-3 font-heading text-base font-bold tracking-[-0.02em] text-primary-900 shadow-xs">
                    {org.singkatan}
                  </div>
                  <Link
                    href="/"
                    className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-white/12 px-3.5 text-xs font-semibold text-neutral-0 backdrop-blur-xs transition-colors hover:bg-white/22 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
                  >
                    <ArrowLeft className="size-3.5" aria-hidden />
                    Beranda
                  </Link>
                </div>

                <h1 className="mt-6 font-heading text-[1.7rem] font-semibold leading-[1.18] tracking-[-0.02em] text-balance text-neutral-0">
                  Niat baik yang tulus layak didukung penyaluran yang transparan.
                </h1>

                <p className="mt-3 text-xs italic text-sky-100/85">
                  {org.nama} × Transparansi RAB
                </p>

                <ul className="mt-7 space-y-3.5 text-xs leading-[1.5] text-sky-50">
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 font-mono font-bold text-accent-400">
                      ›
                    </span>
                    <span>
                      Bebas pilih kanal transfer bank resmi, QRIS, atau setor
                      sekretariat.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 font-mono font-bold text-accent-400">
                      ››
                    </span>
                    <span>
                      Setiap donasi dicocokkan dengan bukti mutasi &amp;
                      persetujuan Pengurus.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="mt-0.5 font-mono font-bold text-accent-400">
                      ›››
                    </span>
                    <span>
                      100% tercatat di pos RAB dengan nota belanja &amp; foto
                      lapangan.
                    </span>
                  </li>
                </ul>
              </div>

              {/* Bottom human photo anchored cleanly */}
              <div className="relative mt-4 h-48 w-full overflow-hidden lg:h-56">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={heroCover}
                  alt={selectedProject?.judul ?? "Anak asuh penerima manfaat"}
                  className="size-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-primary-900/85 via-primary-900/20 to-transparent" />
                <div className="absolute bottom-4 left-6 right-6 flex items-center justify-between text-xs font-medium text-neutral-0">
                  <span className="truncate font-heading font-semibold">
                    {org.singkatan} Nusantara
                  </span>
                  <span className="shrink-0 rounded-full bg-neutral-0/15 px-2.5 py-0.5 text-[11px] backdrop-blur-xs">
                    {donatableProjects.length} Program
                  </span>
                </div>
              </div>
            </aside>

            {/* COLUMN 2 — CENTER PAYMENT & DONOR CARDS (Soft Sky Tint #eff7fc + Crisp White Cards) */}
            <div className="flex flex-col gap-4 bg-[#eff7fc] p-5 sm:p-6 lg:col-span-5">
              {/* Card 1: Nominal Donasi ("Your payment" card from reference) */}
              <div className="rounded-[24px] border border-primary-100/80 bg-neutral-0 p-5 shadow-[0_8px_24px_-16px_rgba(16,68,112,0.16)]">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-neutral-600">
                      Donasi Anda
                    </p>
                    <p className="mt-1 font-heading text-3xl font-semibold leading-none tracking-[-0.025em] tabular-nums text-primary-900 sm:text-[2.15rem]">
                      {numericNominal >= 10_000
                        ? formatRupiah(numericNominal)
                        : "Rp0"}
                    </p>
                  </div>

                  {/* Mini trust icon trio matching reference */}
                  <div className="flex items-center gap-1 rounded-full bg-sky-50 p-1.5">
                    <span
                      title="Terverifikasi mutasi bank"
                      className="flex size-6 items-center justify-center rounded-full bg-accent-400/25 text-primary-900"
                    >
                      <ShieldCheck className="size-3.5" aria-hidden />
                    </span>
                    <span
                      title="Pemetaan RAB"
                      className="flex size-6 items-center justify-center rounded-full bg-sky-200/70 text-primary-900"
                    >
                      <Sparkles className="size-3.5" aria-hidden />
                    </span>
                    <span
                      title="Tercatat audit"
                      className="flex size-6 items-center justify-center rounded-full bg-primary-900 text-neutral-0"
                    >
                      <Check className="size-3.5" aria-hidden />
                    </span>
                  </div>
                </div>

                {/* Preset quick amount pills */}
                <div className="mt-4 grid grid-cols-5 gap-1.5">
                  {NOMINAL_PRESETS.map((amount) => {
                    const active = numericNominal === amount;
                    return (
                      <button
                        key={amount}
                        type="button"
                        onClick={() => {
                          setNominal(String(amount));
                          if (errors.nominal) {
                            setErrors((prev) => ({ ...prev, nominal: "" }));
                          }
                        }}
                        className={cn(
                          "min-h-[38px] whitespace-nowrap rounded-full border text-xs font-semibold tabular-nums transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                          active
                            ? "border-primary-900 bg-primary-900 text-neutral-0"
                            : "border-primary-100 bg-sky-50/70 text-primary-900 hover:border-sky-400 hover:bg-sky-100/70",
                        )}
                      >
                        {amount >= 1_000_000
                          ? `${amount / 1_000_000} jt`
                          : `${amount / 1_000} rb`}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-3">
                  <Input
                    type="number"
                    inputMode="numeric"
                    min={10000}
                    step={10000}
                    placeholder="Nominal lainnya (minimal Rp10.000)"
                    aria-label="Nominal donasi dalam rupiah"
                    value={nominal}
                    onChange={(event) => {
                      setNominal(event.target.value);
                      if (errors.nominal) {
                        setErrors((prev) => ({ ...prev, nominal: "" }));
                      }
                    }}
                    error={errors.nominal}
                    className="tabular-nums"
                  />
                </div>
              </div>

              {/* Card 2: Payment Methods & Channels (Tabbed card from reference) */}
              <div className="rounded-[24px] border border-primary-100/80 bg-neutral-0 p-5 shadow-[0_8px_24px_-16px_rgba(16,68,112,0.16)]">
                {/* Tabs row: Transfer Bank | QRIS | Tunai */}
                <div
                  role="tablist"
                  aria-label="Kategori metode donasi"
                  className="flex items-center gap-4 border-b border-primary-100 pb-3 text-xs font-medium"
                >
                  {(
                    [
                      { key: "transfer", label: "Transfer Bank", icon: Landmark },
                      { key: "qris", label: "QRIS", icon: QrCode },
                      { key: "tunai", label: "Tunai", icon: Wallet },
                    ] as const
                  ).map(({ key, label, icon: TabIcon }) => {
                    const active = paymentTab === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => handleSelectTab(key)}
                        className={cn(
                          "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                          active
                            ? "bg-primary-50 font-semibold text-primary-900"
                            : "text-neutral-600 hover:text-primary-900",
                        )}
                      >
                        <TabIcon className="size-3.5 text-primary-500" aria-hidden />
                        {label}
                      </button>
                    );
                  })}
                </div>

                {/* Channel radio list */}
                <div className="mt-3.5 space-y-2.5">
                  {visibleChannels.map((ch) => {
                    const active = channelId === ch.id;
                    return (
                      <div
                        key={ch.id}
                        role="radio"
                        aria-checked={active}
                        tabIndex={0}
                        onClick={() => setChannelId(ch.id)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            setChannelId(ch.id);
                          }
                        }}
                        className={cn(
                          "flex cursor-pointer items-center gap-3 rounded-2xl border p-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                          active
                            ? "border-primary-500 bg-sky-50/80"
                            : "border-primary-100 bg-neutral-0 hover:border-sky-200 hover:bg-primary-50/40",
                        )}
                      >
                        <span
                          className={cn(
                            "flex size-9 shrink-0 items-center justify-center rounded-xl text-xs font-bold",
                            active
                              ? "bg-primary-900 text-accent-400"
                              : "bg-primary-50 text-primary-700",
                          )}
                        >
                          <CreditCard className="size-4" aria-hidden />
                        </span>

                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <p className="truncate text-xs font-semibold text-primary-900">
                              {ch.brand}
                            </p>
                            <span className="shrink-0 rounded-full bg-primary-900/90 px-2 py-0.5 text-[10px] font-semibold text-neutral-0">
                              {ch.badge}
                            </span>
                          </div>
                          <p className="mt-0.5 truncate font-mono text-[11px] tabular-nums text-neutral-600">
                            {ch.display}
                          </p>
                        </div>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            copyRekening(ch.brand, ch.nomor);
                          }}
                          title="Salin nomor rekening"
                          className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-neutral-0 text-primary-700 shadow-xs transition-colors hover:bg-primary-100"
                        >
                          <Copy className="size-3.5" aria-hidden />
                        </button>

                        <span
                          aria-hidden="true"
                          className={cn(
                            "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                            active
                              ? "border-accent-400 bg-accent-400 text-primary-900"
                              : "border-primary-100 bg-neutral-0",
                          )}
                        >
                          {active ? <Check className="size-3 stroke-[3]" /> : null}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Compact donor inputs + inline Perorangan / CSR mode switch */}
                <div className="mt-4 border-t border-primary-100 pt-4">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-primary-900">
                      Identitas Donatur
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setTipe((prev) =>
                          prev === "perorangan" ? "lembaga" : "perorangan",
                        )
                      }
                      className="inline-flex min-h-[30px] items-center gap-1.5 rounded-full bg-sky-50 px-3 text-[11px] font-semibold text-primary-900 transition-colors hover:bg-sky-100"
                    >
                      {tipe === "lembaga" ? (
                        <>
                          <Building2
                            className="size-3 text-primary-500"
                            aria-hidden
                          />
                          Mode Lembaga / CSR
                        </>
                      ) : (
                        <>
                          <User2
                            className="size-3 text-primary-500"
                            aria-hidden
                          />
                          Perorangan (ganti CSR)
                        </>
                      )}
                    </button>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-2">
                  <Input
                    label={
                      tipe === "lembaga" ? "Nama Lembaga / CSR" : "Nama Donatur"
                    }
                    placeholder={
                      tipe === "lembaga" ? "PT Nusantara Peduli" : "Rina Kartika"
                    }
                    value={nama}
                    onChange={(event) => {
                      setNama(event.target.value);
                      if (errors.nama) {
                        setErrors((prev) => ({ ...prev, nama: "" }));
                      }
                    }}
                    error={errors.nama}
                  />
                  <Input
                    label="WhatsApp atau Email"
                    placeholder="0812… / email"
                    value={kontak}
                    onChange={(event) => {
                      setKontak(event.target.value);
                      if (errors.kontak) {
                        setErrors((prev) => ({ ...prev, kontak: "" }));
                      }
                    }}
                    error={errors.kontak}
                  />
                  </div>
                </div>

                {showNote ? (
                  <div className="mt-3">
                    <Textarea
                      label="Doa atau pesan (opsional)"
                      rows={2}
                      placeholder="Semoga bermanfaat bagi anak-anak asuh di berbagai daerah…"
                      value={catatan}
                      onChange={(event) => setCatatan(event.target.value)}
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setShowNote(true)}
                    className="mt-3 text-xs font-semibold text-primary-500 transition-colors hover:text-primary-900 hover:underline"
                  >
                    + Tambah doa atau catatan (opsional)
                  </button>
                )}
              </div>

              {/* Card 3: Hamba Allah Pill Card (mirrors "Points · Use my points" card in reference) */}
              <button
                type="button"
                role="switch"
                aria-checked={anonim}
                onClick={() => {
                  setAnonim((v) => !v);
                  if (errors.nama) setErrors((prev) => ({ ...prev, nama: "" }));
                }}
                className="flex items-center justify-between gap-3 rounded-[20px] border border-primary-100/80 bg-neutral-0 px-5 py-3.5 text-left shadow-[0_6px_18px_-14px_rgba(16,68,112,0.16)] transition-colors hover:border-sky-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <div className="flex items-center gap-3">
                  <span className="flex size-8 items-center justify-center rounded-full bg-sky-50 text-primary-700">
                    <EyeOff className="size-4" aria-hidden />
                  </span>
                  <div>
                    <p className="text-xs font-semibold text-primary-900">
                      Hamba Allah
                    </p>
                    <p className="text-[11px] text-neutral-600">
                      Sembunyikan nama pada feed publik
                    </p>
                  </div>
                </div>
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
                    anonim
                      ? "border-accent-400 bg-accent-400 text-primary-900"
                      : "border-primary-100 bg-neutral-0",
                  )}
                >
                  {anonim ? <Check className="size-3 stroke-[3]" /> : null}
                </span>
              </button>

              {/* Primary Rounded Pill Checkout CTA (mirrors centered dark pill in reference) */}
              <div className="mt-auto pt-2 text-center">
                <button
                  type="submit"
                  className="inline-flex h-12 w-full items-center justify-center gap-3 rounded-full bg-primary-900 px-7 text-sm font-semibold text-neutral-0 shadow-[0_12px_24px_-12px_rgba(16,68,112,0.55)] transition-colors hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:w-auto sm:min-w-[290px]"
                >
                  <HeartHandshake className="size-4 text-accent-400" aria-hidden />
                  <span>Lanjut Checkout</span>
                  <span className="h-3.5 w-px bg-neutral-0/25" />
                  <span className="tabular-nums text-sky-100">
                    {numericNominal >= 10_000
                      ? formatRupiah(numericNominal)
                      : "Rp0"}
                  </span>
                </button>
                <p className="mt-2.5 text-[11px] text-neutral-600">
                  Tahap selanjutnya: verifikasi pos RAB &amp; tanda tangan akad
                  interaktif
                </p>
              </div>
            </div>

            {/* COLUMN 3 — RIGHT DETAILS & BREAKDOWN RAIL (Crisp White Panel from reference) */}
            <aside className="flex flex-col justify-between border-t border-primary-100 bg-neutral-0 p-5 sm:p-6 lg:col-span-4 lg:border-l lg:border-t-0">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-heading text-lg font-semibold text-primary-900">
                    Rincian
                  </h2>
                  <span className="rounded-full bg-sky-50 px-2.5 py-1 text-[11px] font-semibold text-primary-700">
                    {selectedProject ? "Dana Terikat" : "Dana Umum"}
                  </span>
                </div>

                {/* Mini switcher: Program Pilihan | Aktivitas Live */}
                <div className="mt-3 flex items-center gap-4 border-b border-primary-100 pb-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setDetailTab("program")}
                    className={cn(
                      "font-semibold transition-colors",
                      detailTab === "program"
                        ? "text-primary-900"
                        : "text-neutral-500 hover:text-primary-700",
                    )}
                  >
                    Tujuan Program
                  </button>
                  <button
                    type="button"
                    onClick={() => setDetailTab("live")}
                    className={cn(
                      "inline-flex items-center gap-1 font-semibold transition-colors",
                      detailTab === "live"
                        ? "text-primary-900"
                        : "text-neutral-500 hover:text-primary-700",
                    )}
                  >
                    Aktivitas Live
                    <ChevronRight className="size-3" aria-hidden />
                  </button>
                </div>

                {detailTab === "program" ? (
                  /* Program Allocation List (mirrors My Cart items in reference) */
                  <ul className="mt-4 space-y-2.5">
                    <li>
                      <button
                        type="button"
                        onClick={() => setProjectId("")}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-colors",
                          projectId === ""
                            ? "border-primary-500 bg-sky-50/70"
                            : "border-transparent hover:bg-primary-50/40",
                        )}
                      >
                        <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary-900 font-heading text-xs font-bold text-accent-400">
                          UMUM
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-primary-900">
                            Dana Umum Yayasan
                          </p>
                          <p className="mt-0.5 text-[11px] text-neutral-600">
                            Kebutuhan mendesak lintas daerah
                          </p>
                        </div>
                        <span
                          className={cn(
                            "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                            projectId === ""
                              ? "bg-primary-900 text-neutral-0"
                              : "bg-primary-50 text-primary-700",
                          )}
                        >
                          {projectId === "" ? "Dipilih" : "Pilih"}
                        </span>
                      </button>
                    </li>

                    {donatableProjects.map((proyek) => {
                      const active = projectId === proyek.id;
                      const thumb =
                        PROJECT_IMAGES[proyek.id] ?? "/images/impact-students.jpg";
                      return (
                        <li key={proyek.id}>
                          <button
                            type="button"
                            onClick={() => setProjectId(proyek.id)}
                            className={cn(
                              "flex w-full items-center gap-3 rounded-2xl border p-2.5 text-left transition-colors",
                              active
                                ? "border-primary-500 bg-sky-50/70"
                                : "border-transparent hover:bg-primary-50/40",
                            )}
                          >
                            <div className="size-12 shrink-0 overflow-hidden rounded-xl bg-neutral-100">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={thumb}
                                alt={proyek.judul}
                                className="size-full object-cover"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-semibold text-primary-900">
                                {proyek.judul}
                              </p>
                              <p className="mt-0.5 truncate text-[11px] tabular-nums text-neutral-600">
                                {formatRupiahCompact(proyek.anggaran)} ·{" "}
                                {proyek.lokasi}
                              </p>
                            </div>
                            <span
                              className={cn(
                                "shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold",
                                active
                                  ? "bg-primary-900 text-neutral-0"
                                  : "bg-primary-50 text-primary-700",
                              )}
                            >
                              {active ? "Dipilih" : "Pilih"}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  /* Live Recent Donations Feed */
                  <ul className="mt-4 divide-y divide-primary-100">
                    {recentFeed.map(({ donasi, name }) => (
                      <li
                        key={donasi.id}
                        className="flex items-center justify-between gap-2 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="truncate text-xs font-semibold text-primary-900">
                            {name}
                          </p>
                          <p className="truncate text-[11px] tabular-nums text-neutral-600">
                            {fundClassMeta[donasi.klasifikasi].label} ·{" "}
                            {formatTanggal(donasi.tanggal)}
                          </p>
                        </div>
                        <span className="shrink-0 text-xs font-semibold tabular-nums text-success">
                          +{formatRupiah(donasi.nominal)}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {/* Dashed Impact Callout Card (mirrors "Offer applied" dashed box in reference) */}
                <div className="mt-5 rounded-2xl border border-dashed border-sky-400/80 bg-sky-50/75 p-4">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-lg bg-primary-500/15 text-primary-700">
                      <Sparkles className="size-3.5" aria-hidden />
                    </span>
                    <div>
                      <p className="text-xs font-semibold text-primary-900">
                        Estimasi Dampak Nyata
                      </p>
                      <p className="mt-1 text-xs leading-[1.55] text-pretty text-neutral-800">
                        {impactMessage}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Payment Breakdown (mirrors bottom breakdown in reference) */}
              <div className="mt-6 border-t border-primary-100 pt-5">
                <h3 className="text-xs font-semibold uppercase tracking-[0.08em] text-primary-900">
                  Rincian Penyaluran
                </h3>
                <dl className="mt-3 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-neutral-600">Nominal donasi</dt>
                    <dd className="font-semibold tabular-nums text-primary-900">
                      {numericNominal >= 10_000
                        ? formatRupiah(numericNominal)
                        : "Rp0"}
                    </dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-neutral-600">Biaya layanan platform</dt>
                    <dd className="font-semibold text-success">Rp0 (Gratis)</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <dt className="text-neutral-600">Alokasi ke pos RAB</dt>
                    <dd className="font-semibold text-primary-700">100%</dd>
                  </div>
                  <div className="flex items-center justify-between gap-2 border-t border-primary-100 pt-3">
                    <dt className="font-semibold text-primary-900">
                      Total Disalurkan
                    </dt>
                    <dd className="font-heading text-lg font-semibold tabular-nums text-primary-900">
                      {numericNominal >= 10_000
                        ? formatRupiah(numericNominal)
                        : "Rp0"}
                    </dd>
                  </div>
                </dl>

                <p className="mt-4 text-[11px] leading-[1.55] text-pretty text-neutral-600">
                  Dengan melanjutkan, komitmen donasi Anda dicatat pada portal{" "}
                  <strong className="font-medium text-primary-900">
                    {org.nama}
                  </strong>{" "}
                  sesuai ketentuan transparansi dan audit yayasan.
                </p>
              </div>
            </aside>
          </form>
        )}
    </div>
  );
}
