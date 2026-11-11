// TODO(DEV-B): susun kolom tabel Donatur memakai Table generik + Badge.
// Kolom: nama (anonim ditampilkan sebagai "Hamba Allah"), tipe, kontak, aksi (ubah/hapus).
"use client";

import type { Donatur } from "@/types/domain";

export type DonaturTableProps = {
  data: Donatur[];
  onEdit?: (donatur: Donatur) => void;
  onDelete?: (donatur: Donatur) => void;
};

export function DonaturTable({ data }: DonaturTableProps) {
  return <div>{data.length} donatur</div>;
}
