export const NOMINAL_PRESETS = [50_000, 100_000, 250_000, 500_000, 1_000_000] as const;

export function getImpactMessage(nominal: number): string {
  if (!Number.isFinite(nominal) || nominal < 10_000) {
    return "Masukkan nominal minimal Rp10.000 untuk melihat perkiraan dampak.";
  }
  if (nominal < 100_000) {
    return "Setara 1 paket alat tulis dan buku catatan untuk siswa asuh.";
  }
  if (nominal < 250_000) {
    return "Setara perlengkapan seragam dan buku pelajaran satu semester.";
  }
  if (nominal < 500_000) {
    return "Setara dukungan biaya pendidikan 1 anak asuh selama 1 bulan penuh.";
  }
  if (nominal < 1_000_000) {
    return "Setara pendampingan belajar dan dukungan gizi untuk 2 siswa asuh.";
  }
  return "Setara kontribusi nyata fasilitas belajar, klinik desa, atau pelatihan vokasi.";
}
