import type { User } from "@/types/domain";

export const userSeed: User[] = [
  {
    id: "usr-admin",
    nama: "Sari Wulandari",
    email: "admin@gnota.or.id",
    role: "administrator",
    aktif: true,
    dibuat: "2025-11-02",
    loginTerakhir: "2026-11-11",
  },
  {
    id: "usr-pengurus",
    nama: "Hadi Pranoto",
    email: "pengurus@gnota.or.id",
    role: "pengurus",
    aktif: true,
    dibuat: "2025-11-02",
    loginTerakhir: "2026-11-10",
  },
  {
    id: "usr-pengurus-2",
    nama: "Lestari Dewi",
    email: "lestari@gnota.or.id",
    role: "pengurus",
    aktif: true,
    dibuat: "2025-12-14",
    loginTerakhir: "2026-11-09",
  },
  {
    id: "usr-pelaksana",
    nama: "Fajar Ramadhan",
    email: "pelaksana@gnota.or.id",
    role: "pelaksana",
    aktif: true,
    dibuat: "2026-01-08",
    loginTerakhir: "2026-11-08",
  },
  {
    id: "usr-pelaksana-2",
    nama: "Nur Aini",
    email: "nuraini@gnota.or.id",
    role: "pelaksana",
    aktif: true,
    dibuat: "2026-02-10",
    loginTerakhir: "2026-11-11",
  },
];
