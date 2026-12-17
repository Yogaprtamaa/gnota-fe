export interface OrgProfile {
  id: string;
  nama: string;
  singkatan: string;
  tagline: string;
  deskripsi: string;
  domainEmail: string;
}

export const ORG_PRESETS: OrgProfile[] = [
  {
    id: "gnota",
    nama: "GN-OTA",
    singkatan: "OTA",
    tagline: "Sistem Pengelolaan Donasi",
    deskripsi:
      "Platform pengelolaan donasi, program sosial, dan pertanggungjawaban dana yayasan.",
    domainEmail: "gnota.or.id",
  },
  {
    id: "pendidikan",
    nama: "Yayasan Cahaya Pendidikan",
    singkatan: "YCP",
    tagline: "Portal Program & Donasi",
    deskripsi:
      "Sistem internal pengelolaan beasiswa, donasi pendidikan, dan realisasi program.",
    domainEmail: "cahayapendidikan.or.id",
  },
  {
    id: "kemanusiaan",
    nama: "Yayasan Kemanusiaan Nusantara",
    singkatan: "YKN",
    tagline: "Manajemen Dana Sosial",
    deskripsi:
      "Sistem operasional penghimpunan dana, proposal program, dan laporan dampak sosial.",
    domainEmail: "ykn.or.id",
  },
];

export const DEFAULT_ORG_PROFILE: OrgProfile = ORG_PRESETS[0];
