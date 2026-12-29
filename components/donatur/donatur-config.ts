export type RatingDonatur = "A" | "B" | "C";
export type StatusKehadiran = "Hadir" | "Terdaftar" | "Absen";

export interface EventDonaturItem {
    readonly id: string;
    readonly namaEvent: string;
    readonly tanggal: string;
    readonly peran: string;
    readonly statusKehadiran: StatusKehadiran;
    readonly kontribusi: number;
}

export interface DonaturItem {
    readonly id: string;
    readonly nama: string;
    readonly kategori: string;
    readonly totalDonasi: number;
    readonly rating: RatingDonatur;
    readonly catatanRating: string;
    readonly riwayatEvent: readonly EventDonaturItem[];
}

export interface RatingMeta {
    readonly label: string;
    readonly shortDesc: string;
    readonly catatanDefault: string;
    readonly dotClassName: string;
    readonly tone: "success" | "warning" | "neutral";
}

export const RATING_CONFIG: Record<RatingDonatur, RatingMeta> = {
    A: {
        label: "Rating A",
        shortDesc: "Loyal & aktif mengikuti event",
        catatanDefault: "Prioritas tinggi: loyal, aktif berdonasi & hadir di event",
        dotClassName: "bg-success",
        tone: "success",
    },
    B: {
        label: "Rating B",
        shortDesc: "Partisipasi menengah",
        catatanDefault:
            "Potensial menengah: kontribusi cukup baik, perlu follow-up event",
        dotClassName: "bg-warning",
        tone: "warning",
    },
    C: {
        label: "Rating C",
        shortDesc: "Donatur baru atau jarang hadir",
        catatanDefault:
            "Perlu pendekatan awal: histori event/donasi masih terbatas",
        dotClassName: "bg-neutral-500",
        tone: "neutral",
    },
};

const IDR_NUMBER_FORMATTER = new Intl.NumberFormat("id-ID");

export function formatRupiah(nominal: number): string {
    // Non-breaking space mencegah "Rp" terpisah baris dari nominal angka.
    return `Rp\u00A0${IDR_NUMBER_FORMATTER.format(nominal)}`;
}

export function getKehadiranTone(
    status: StatusKehadiran,
): "success" | "warning" | "neutral" {
    if (status === "Hadir") return "success";
    if (status === "Terdaftar") return "warning";
    return "neutral";
}

export function getDonaturInitials(nama: string): string {
    const cleaned = nama
        .trim()
        .replace(/^(pt|cv|ud|yayasan)\.?\s+/i, "")
        .trim();
    const parts = cleaned.split(/\s+/).filter(Boolean);

    if (parts.length === 0) return "DN";
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getDonaturDetailPath(id: string): string {
    return `/donatur/${encodeURIComponent(id)}`;
}