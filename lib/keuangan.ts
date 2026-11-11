import { listDonasi } from "@/mocks/donasi-store";
import { listAlokasi } from "@/mocks/alokasi-store";
import { listRealisasi } from "@/mocks/realisasi-store";
import type { BukuDanaEntry, FundClass, PeriodeFiskal } from "@/types/domain";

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
      (item) =>
        item.status !== "tercatat" && item.status !== "dikembalikan",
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
  const teralokasi = listAlokasi(donasiId)
    .filter(
      (item) => item.status === "disetujui" || item.status === "diusulkan",
    )
    .reduce((sum, item) => sum + item.nominal, 0);
  return Math.max(donasi.nominal - teralokasi, 0);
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
