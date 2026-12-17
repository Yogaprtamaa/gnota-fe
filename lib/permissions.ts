import type { Role } from "@/types/domain";

/**
 * Skema 3 role yang disederhanakan (Notulen 12 Nov — Poin 5 & 6):
 * - administrator: kelola pengguna, profil yayasan, donatur, donasi, alokasi & catatan keuangan
 * - pengurus: persetujuan proyek/proposal/RAB/alokasi/realisasi, penugasan PIC, penutupan proyek
 * - pelaksana: ajukan proyek, proposal & RAB, perbarui progres, catat realisasi, unggah laporan
 */
export const can = {
  manageUsers: (role: Role) => role === "administrator",
  manageOrg: (role: Role) => role === "administrator",
  manageDonatur: (role: Role) => role === "administrator",
  writeDonasi: (role: Role) => role === "administrator",
  verifyDonasi: (role: Role) =>
    role === "administrator" || role === "pengurus",
  createProyek: (role: Role) =>
    role === "administrator" || role === "pelaksana",
  editProyek: (role: Role) => role === "administrator" || role === "pelaksana",
  approve: (role: Role) => role === "pengurus",
  assignPic: (role: Role) => role === "pengurus",
  updateProgress: (role: Role) =>
    role === "pelaksana" || role === "administrator",
  manageAnggaran: (role: Role) =>
    role === "pelaksana" || role === "administrator",
  recordRealisasi: (role: Role) =>
    role === "pelaksana" || role === "administrator",
  verifyRealisasi: (role: Role) =>
    role === "administrator" || role === "pengurus",
  readFinance: (role: Role) =>
    role === "administrator" || role === "pengurus",
  manageFinance: (role: Role) => role === "administrator",
  manageVolunteer: (role: Role) =>
    role === "administrator" || role === "pengurus",
  readVolunteer: (_role: Role) => {
    void _role;
    return true;
  },
  uploadReport: (role: Role) =>
    role === "pelaksana" || role === "administrator",
  verifyReport: (role: Role) => role === "pengurus",
  exportAudit: (role: Role) =>
    role === "administrator" || role === "pengurus",
  readAudit: (role: Role) => role === "administrator" || role === "pengurus",
  readOnly: (_role: Role) => {
    void _role;
    return false;
  },
};

export function canEditProject(role: Role) {
  return role === "administrator" || role === "pelaksana";
}
