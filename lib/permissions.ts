import type { Role } from "@/types/domain";

export const can = {
  manageUsers: (role: Role) => role === "administrator",
  manageDonatur: (role: Role) => role === "administrator" || role === "keuangan",
  writeDonasi: (role: Role) => role === "keuangan",
  verifyDonasi: (role: Role) => role === "keuangan",
  createProyek: (role: Role) => role === "administrator",
  editProyek: (role: Role) => role === "administrator",
  approve: (role: Role) => role === "pengurus",
  assignPic: (role: Role) => role === "pengurus",
  updateProgress: (role: Role) => role === "pelaksana" || role === "administrator",
  manageAnggaran: (role: Role) => role === "administrator" || role === "keuangan",
  recordRealisasi: (role: Role) =>
    role === "keuangan" || role === "pelaksana" || role === "administrator",
  verifyRealisasi: (role: Role) => role === "keuangan",
  readFinance: (role: Role) =>
    role === "keuangan" ||
    role === "pengurus" ||
    role === "administrator" ||
    role === "auditor",
  manageFinance: (role: Role) => role === "keuangan",
  closePeriod: (role: Role) => role === "keuangan",
  reconcile: (role: Role) => role === "keuangan",
  manageVolunteer: (role: Role) =>
    role === "administrator" || role === "pengurus",
  readVolunteer: (role: Role) => role !== "auditor",
  uploadReport: (role: Role) =>
    role === "pelaksana" || role === "administrator",
  verifyReport: (role: Role) => role === "pengurus",
  exportAudit: (role: Role) =>
    role === "administrator" || role === "auditor" || role === "keuangan",
  readAudit: (role: Role) => role !== "pelaksana",
  readOnly: (role: Role) => role === "auditor",
};

export function canEditProject(role: Role) {
  return role === "administrator" || role === "pelaksana";
}
