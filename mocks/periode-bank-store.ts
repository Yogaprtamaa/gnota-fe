import type { BarisBank, PeriodeFiskal } from "@/types/domain";

const periodeSeed: PeriodeFiskal[] = [
  {
    id: "prd-2026",
    label: "Tahun Fiskal 2026",
    mulai: "2026-01-01",
    selesai: "2026-12-31",
    status: "terbuka",
  },
  {
    id: "prd-2025",
    label: "Tahun Fiskal 2025",
    mulai: "2025-01-01",
    selesai: "2025-12-31",
    status: "tertutup",
  },
];

let periodeData: PeriodeFiskal[] = [...periodeSeed];

export function listPeriode(): PeriodeFiskal[] {
  return [...periodeData];
}

export function setStatusPeriode(
  id: string,
  status: PeriodeFiskal["status"],
): void {
  periodeData = periodeData.map((item) =>
    item.id === id ? { ...item, status } : item,
  );
}

const bankSeed: BarisBank[] = [
  {
    id: "bank-01",
    tanggal: "2026-01-20",
    nominal: 100_000_000,
    keterangan: "TRF PT SINAR ABADI",
    status: "cocok",
    donasiId: "dns-01",
  },
  {
    id: "bank-02",
    tanggal: "2026-02-25",
    nominal: 75_000_000,
    keterangan: "TRF YAYASAN CAHAYA NUSANTARA",
    status: "cocok",
    donasiId: "dns-03",
  },
  {
    id: "bank-03",
    tanggal: "2026-03-10",
    nominal: 2_500_000,
    keterangan: "SETORAN TUNAI CABANG YOGYA",
    status: "belum",
    donasiId: "dns-04",
  },
  {
    id: "bank-04",
    tanggal: "2026-04-25",
    nominal: 20_000_000,
    keterangan: "TRF KOMUNITAS SEPEDA SEHAT",
    status: "cocok",
    donasiId: "dns-05",
  },
  {
    id: "bank-05",
    tanggal: "2026-11-02",
    nominal: 10_000_000,
    keterangan: "TRF TIDAK DIKENAL",
    status: "belum",
  },
];

let bankData: BarisBank[] = [...bankSeed];

export function listBank(): BarisBank[] {
  return [...bankData];
}

export function cocokkanBank(id: string, donasiId: string): void {
  bankData = bankData.map((item) =>
    item.id === id ? { ...item, status: "cocok", donasiId } : item,
  );
}

export function tandaiSelisih(id: string): void {
  bankData = bankData.map((item) =>
    item.id === id ? { ...item, status: "selisih" } : item,
  );
}
