const rupiah = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const tanggal = new Intl.DateTimeFormat("id-ID", {
  day: "2-digit",
  month: "long",
  year: "numeric",
});

export function formatRupiah(value: number) {
  return rupiah.format(value);
}

export function formatTanggal(value: string) {
  return tanggal.format(new Date(value));
}

const compact = new Intl.NumberFormat("id-ID", {
  notation: "compact",
  maximumFractionDigits: 1,
});

export function formatRupiahCompact(value: number) {
  return `Rp${compact.format(value)}`;
}
