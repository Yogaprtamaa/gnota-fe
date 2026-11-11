// TODO(DEV-B): implementasikan form Donatur memakai komponen ui.
// Field: nama, tipe (perorangan/lembaga), kontak, anonim, alamat, catatan.
// Pakai tipe Donatur dari @/types/domain.
"use client";

import type { Donatur } from "@/types/domain";

export type DonaturFormProps = {
  initial?: Donatur;
  onSubmit: (values: Omit<Donatur, "id" | "createdAt">) => void;
  onCancel?: () => void;
};

export function DonaturForm(props: DonaturFormProps) {
  void props;
  return <form />;
}
