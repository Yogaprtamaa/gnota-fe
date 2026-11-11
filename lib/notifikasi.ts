import { listApprovalMenunggu } from "@/mocks/approval-store";
import { listDonasi } from "@/mocks/donasi-store";
import { listRealisasi } from "@/mocks/realisasi-store";
import type { Notifikasi } from "@/types/domain";

export function listNotifikasi(): Notifikasi[] {
  const approvals = listApprovalMenunggu().map<Notifikasi>((item) => ({
    id: `notif-${item.id}`,
    judul: "Persetujuan menunggu",
    deskripsi: item.judul,
    waktu: item.waktuDiajukan,
    dibaca: false,
    href: "/persetujuan",
    tone: "warning",
  }));

  const donasi = listDonasi()
    .filter((item) => item.status === "tercatat")
    .map<Notifikasi>((item) => ({
      id: `notif-${item.id}`,
      judul: "Donasi menunggu verifikasi",
      deskripsi: `Donasi ${item.id.toUpperCase()} sebesar Rp${item.nominal.toLocaleString("id-ID")}`,
      waktu: item.tanggal,
      dibaca: false,
      href: "/donasi",
      tone: "info",
    }));

  const realisasi = listRealisasi()
    .filter((item) => item.status === "diusulkan")
    .map<Notifikasi>((item) => ({
      id: `notif-${item.id}`,
      judul: "Realisasi menunggu verifikasi",
      deskripsi: item.uraian,
      waktu: item.tanggal,
      dibaca: false,
      href: "/keuangan",
      tone: "warning",
    }));

  return [...approvals, ...realisasi, ...donasi].slice(0, 8);
}
