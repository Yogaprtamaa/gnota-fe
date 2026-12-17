import type { Role } from "@/types/domain";

const demoActor: Record<Role, { id: string; nama: string }> = {
  administrator: { id: "usr-admin", nama: "Sari Wulandari" },
  pengurus: { id: "usr-pengurus", nama: "Hadi Pranoto" },
  pelaksana: { id: "usr-pelaksana", nama: "Fajar Ramadhan" },
};

export function currentActor(role: Role): { id: string; nama: string } {
  return demoActor[role];
}
