import { listDonasi } from "@/mocks/donasi-store";
import { listDonatur } from "@/mocks/donatur-store";
import { listAlokasi } from "@/mocks/alokasi-store";
import { listAlokasiItem } from "@/mocks/alokasi-item-store";
import { listAnggaran } from "@/mocks/anggaran";
import { listRealisasi } from "@/mocks/realisasi-store";
import type {
  BukuDanaEntry,
  FundClass,
  PeriodeFiskal,
  RealizationStatus,
} from "@/types/domain";

const realisasiTerhitung: RealizationStatus[] = [
  "diverifikasi",
  "disetujui",
  "dibukukan",
  "terkunci",
];

export interface SumberDanaAnggaran {
  alokasiItemId: string;
  alokasiId: string;
  donasiId: string;
  donaturNama: string;
  klasifikasi: FundClass;
  nominal: number;
  statusAlokasi: "diusulkan" | "disetujui";
  realisasi: number;
  sisa: number;
}

export function sumberDanaAnggaran(
  anggaranItemId: string,
): SumberDanaAnggaran[] {
  const donaturMap = new Map(listDonatur().map((item) => [item.id, item]));
  const realisasi = listRealisasi();

  return listAlokasiItem(anggaranItemId).flatMap((item) => {
    const alokasi = listAlokasi().find((row) => row.id === item.alokasiId);
    if (!alokasi || alokasi.status === "ditolak") return [];
    const donasi = listDonasi().find((row) => row.id === alokasi.donasiId);
    if (!donasi || donasi.status === "dikembalikan") return [];
    const donatur = donaturMap.get(donasi.donaturId);
    const terpakai = realisasi
      .filter(
        (row) =>
          row.alokasiItemId === item.id &&
          realisasiTerhitung.includes(row.status),
      )
      .reduce((sum, row) => sum + row.nominal, 0);
    return [
      {
        alokasiItemId: item.id,
        alokasiId: item.alokasiId,
        donasiId: donasi.id,
        donaturNama: donatur?.anonim ? "Hamba Allah" : (donatur?.nama ?? "-"),
        klasifikasi: donasi.klasifikasi,
        nominal: item.nominal,
        statusAlokasi:
          alokasi.status === "disetujui" ? "disetujui" : "diusulkan",
        realisasi: terpakai,
        sisa: Math.max(item.nominal - terpakai, 0),
      },
    ];
  });
}

export function sumberDanaDariAlokasiItem(
  alokasiItemId: string,
): SumberDanaAnggaran | undefined {
  const item = listAlokasiItem().find((row) => row.id === alokasiItemId);
  if (!item) return undefined;
  return sumberDanaAnggaran(item.anggaranItemId).find(
    (row) => row.alokasiItemId === alokasiItemId,
  );
}

export function totalSumberDanaAnggaran(anggaranItemId: string): number {
  return sumberDanaAnggaran(anggaranItemId)
    .filter((item) => item.statusAlokasi === "disetujui")
    .reduce((sum, item) => sum + item.nominal, 0);
}

export function totalKomitmenAnggaran(anggaranItemId: string): number {
  return sumberDanaAnggaran(anggaranItemId).reduce(
    (sum, item) => sum + item.nominal,
    0,
  );
}

export function sisaAnggaranItem(anggaranItemId: string): number {
  const item = listAnggaran().find((row) => row.id === anggaranItemId);
  if (!item) return 0;
  return Math.max(item.total - totalKomitmenAnggaran(anggaranItemId), 0);
}

export function sisaAlokasiItem(alokasiItemId: string): number {
  const item = listAlokasiItem().find((row) => row.id === alokasiItemId);
  if (!item) return 0;
  const terpakai = listRealisasi()
    .filter(
      (row) =>
        row.alokasiItemId === alokasiItemId &&
        realisasiTerhitung.includes(row.status),
    )
    .reduce((sum, row) => sum + row.nominal, 0);
  return Math.max(item.nominal - terpakai, 0);
}

export const fundClasses: FundClass[] = [
  "terikat",
  "tidak_terikat",
  "dana_abadi",
];

export function periodeId(tanggal: string): string {
  return `prd-${tanggal.slice(0, 4)}`;
}

export function klasifikasiProyek(proyekId: string): FundClass {
  const alokasi = listAlokasi(proyekId).find(
    (item) => item.status === "disetujui",
  );
  if (!alokasi) return "tidak_terikat";
  return (
    listDonasi().find((item) => item.id === alokasi.donasiId)?.klasifikasi ??
    "tidak_terikat"
  );
}

export function buildBukuDana(): BukuDanaEntry[] {
  const penerimaan = listDonasi()
    .filter(
      (item) => item.status !== "tercatat" && item.status !== "dikembalikan",
    )
    .map<BukuDanaEntry>((item) => ({
      id: `dana-in-${item.id}`,
      tanggal: item.tanggal,
      tipe: "penerimaan",
      klasifikasi: item.klasifikasi,
      donasiId: item.id,
      nominal: item.nominal,
      keterangan: `Penerimaan donasi ${item.id.toUpperCase()}`,
      buktiNo: `DON-${item.id.toUpperCase()}`,
      periodeId: periodeId(item.tanggal),
    }));

  const pengeluaran = listRealisasi()
    .filter((item) =>
      ["disetujui", "dibukukan", "terkunci"].includes(item.status),
    )
    .map<BukuDanaEntry>((item) => ({
      id: `dana-out-${item.id}`,
      tanggal: item.tanggal,
      tipe: "realisasi",
      klasifikasi: klasifikasiProyek(item.proyekId),
      proyekId: item.proyekId,
      nominal: item.nominal,
      keterangan: item.uraian,
      buktiNo: `RLZ-${item.id.toUpperCase()}`,
      periodeId: periodeId(item.tanggal),
    }));

  return [...penerimaan, ...pengeluaran].sort((a, b) =>
    a.tanggal.localeCompare(b.tanggal),
  );
}

export interface DanaSummary {
  masuk: number;
  keluar: number;
  saldo: number;
}

export function ringkasanDana(): Record<FundClass, DanaSummary> {
  const entries = buildBukuDana();
  return fundClasses.reduce(
    (acc, klasifikasi) => {
      const masuk = entries
        .filter(
          (item) =>
            item.klasifikasi === klasifikasi && item.tipe === "penerimaan",
        )
        .reduce((sum, item) => sum + item.nominal, 0);
      const keluar = entries
        .filter(
          (item) =>
            item.klasifikasi === klasifikasi && item.tipe === "realisasi",
        )
        .reduce((sum, item) => sum + item.nominal, 0);
      acc[klasifikasi] = { masuk, keluar, saldo: masuk - keluar };
      return acc;
    },
    {} as Record<FundClass, DanaSummary>,
  );
}

export function donasiSisa(donasiId: string): number {
  const donasi = listDonasi().find((item) => item.id === donasiId);
  if (!donasi) return 0;
  const teralokasi = listAlokasi()
    .filter(
      (item) =>
        item.donasiId === donasiId &&
        (item.status === "disetujui" || item.status === "diusulkan"),
    )
    .reduce((sum, item) => sum + item.nominal, 0);
  return Math.max(donasi.nominal - teralokasi, 0);
}

export function donasiSisaPersen(donasiId: string): number {
  const donasi = listDonasi().find((item) => item.id === donasiId);
  if (!donasi || donasi.nominal <= 0) return 0;
  return Math.round((donasiSisa(donasiId) / donasi.nominal) * 100);
}

export function realisasiByAnggaranItem(anggaranItemId: string): number {
  const alokasiIds = new Set(
    listAlokasiItem(anggaranItemId).map((item) => item.id),
  );
  return listRealisasi()
    .filter(
      (row) =>
        row.status !== "ditolak" &&
        (row.anggaranItemId === anggaranItemId ||
          (row.alokasiItemId ? alokasiIds.has(row.alokasiItemId) : false)),
    )
    .reduce((sum, row) => sum + row.nominal, 0);
}

export function periodeDari(
  periode: PeriodeFiskal[],
  tanggal: string,
): PeriodeFiskal | undefined {
  return periode.find(
    (item) => tanggal >= item.mulai && tanggal <= item.selesai,
  );
}

export function totalSerapan(proyekId: string): number {
  return listRealisasi(proyekId)
    .filter((item) =>
      ["diverifikasi", "disetujui", "dibukukan", "terkunci"].includes(
        item.status,
      ),
    )
    .reduce((sum, item) => sum + item.nominal, 0);
}
