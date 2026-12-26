"use client";

import { useMemo } from "react";
import { useRouter } from "next/navigation";
import DishOrbitCarousel, {
  type Dish,
} from "@/components/ui/dish-orbit-carousel";
import { formatRupiahCompact } from "@/lib/format";
import { projectStatusMeta } from "@/lib/status";
import { listProyek } from "@/mocks/proyek-store";

interface ProgramOrbitMeta {
  title: string;
  subtitle: string;
  image: string;
  accent: string;
  likes: number;
  cakupan: string[];
}

const PROGRAM_ORBIT_META: Record<string, ProgramOrbitMeta> = {
  "prj-01": {
    title: "Beasiswa",
    subtitle: "Anak Asuh",
    image: "/images/impact-students.jpg",
    accent: "#5fb2e4",
    likes: 184,
    cakupan: [
      "Biaya Sekolah",
      "Seragam & Sepatu",
      "Buku Pelajaran",
      "Pendampingan",
    ],
  },
  "prj-02": {
    title: "Renovasi",
    subtitle: "Ruang Belajar",
    image: "/images/impact-community.jpg",
    accent: "#f8c040",
    likes: 126,
    cakupan: [
      "Atap & Dinding",
      "Meja Kursi Kelas",
      "Pencahayaan",
      "Pojok Literasi",
    ],
  },
  "prj-03": {
    title: "Klinik",
    subtitle: "Sehat Desa",
    image: "/images/program-community.jpg",
    accent: "#7cc4fa",
    likes: 142,
    cakupan: [
      "Cek Gizi Anak",
      "Vitamin & Obat",
      "Layanan Ibu-Anak",
      "Relawan Medis",
    ],
  },
  "prj-04": {
    title: "Pelatihan",
    subtitle: "Vokasi Pemuda",
    image: "/images/program-skills.jpg",
    accent: "#90c8ef",
    likes: 109,
    cakupan: [
      "Keterampilan Kerja",
      "Alat Praktik",
      "Mentor Industri",
      "Sertifikasi",
    ],
  },
  "prj-05": {
    title: "Tanggap",
    subtitle: "Darurat",
    image: "/images/hero-hands.jpg",
    accent: "#6fc39a",
    likes: 215,
    cakupan: [
      "Paket Pangan",
      "Tas & Alat Tulis",
      "Ruang Belajar",
      "Audit Tuntas",
    ],
  },
};

export function ProgramOrbitShowcase() {
  const router = useRouter();
  const projects = listProyek();

  const items = useMemo(() => {
    return projects.map((proyek, idx): { id: string; dish: Dish } => {
      const meta = PROGRAM_ORBIT_META[proyek.id] ?? {
        title: proyek.judul.split(" ").slice(0, 1).join(" "),
        subtitle: proyek.judul.split(" ").slice(1, 3).join(" ") || "Program",
        image: "/images/impact-community.jpg",
        accent: "#5fb2e4",
        likes: 90 + idx * 14,
        cakupan: ["Pemetaan RAB", "Persetujuan Pengurus", "Laporan Lapangan"],
      };
      const statusLabel = projectStatusMeta[proyek.status].label;
      const progress = proyek.progress ?? 0;

      return {
        id: proyek.id,
        dish: {
          title: meta.title,
          subtitle: meta.subtitle,
          image: meta.image,
          alt: proyek.judul,
          eyebrow: `#${idx + 1} ${statusLabel} · ${proyek.lokasi}`,
          label: `${meta.title} ${meta.subtitle}`,
          rating: progress > 0 ? Number((progress / 20).toFixed(1)) : 4.8,
          badgeValue: progress > 0 ? `${progress}%` : "RAB",
          chef: formatRupiahCompact(proyek.anggaran),
          kitchen: `Target RAB · ${proyek.lokasi}`,
          description: proyek.deskripsi ?? proyek.tujuan,
          likes: meta.likes,
          ingredients: meta.cakupan,
          accent: meta.accent,
        },
      };
    });
  }, [projects]);

  const dishes = useMemo(() => items.map((item) => item.dish), [items]);

  return (
    <section
      aria-label="Sorotan program prioritas yayasan"
      className="bg-transparent"
    >
      <DishOrbitCarousel
        dishes={dishes}
        height="100svh"
        loop={false}
        circularImages
        hideTopActions
        labels={{
          play: "Lihat detail program",
          order: "Salurkan donasi",
          overviewTab: "Ringkasan",
          ingredientsTab: "Cakupan",
          likesUnit: "dukungan",
          ariaLabel: "Sorotan program donasi",
          chooseItemAria: "Pilih program donasi",
          prevAria: "Program sebelumnya",
          nextAria: "Program berikutnya",
          dismissAria: "Lewati sorotan ini",
        }}
        onPlay={(_, idx) => {
          const selected = items[idx];
          if (selected) {
            router.push(`/program/${selected.id}`);
          } else {
            document
              .getElementById("program")
              ?.scrollIntoView({ behavior: "smooth" });
          }
        }}
        onOrder={(_, idx) => {
          const selected = items[idx];
          if (selected) {
            router.push(`/salurkan?proyek=${selected.id}`);
          } else {
            router.push("/salurkan");
          }
        }}
      />
    </section>
  );
}
