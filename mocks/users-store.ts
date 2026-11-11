import { userSeed } from "@/mocks/users";
import type { Role, User } from "@/types/domain";

let userData: User[] = [...userSeed];

export function listUsers(): User[] {
  return [...userData];
}

export function getUser(id: string): User | undefined {
  return userData.find((item) => item.id === id);
}

export function getNamaUser(id?: string): string {
  if (!id) return "Belum ditugaskan";
  return getUser(id)?.nama ?? "Belum ditugaskan";
}

export function createUser(input: {
  nama: string;
  email: string;
  role: Role;
}): User {
  const user: User = {
    ...input,
    id: crypto.randomUUID(),
    aktif: true,
    dibuat: new Date().toISOString().slice(0, 10),
  };
  userData = [user, ...userData];
  return user;
}

export function updateUser(
  id: string,
  input: Partial<Pick<User, "nama" | "email" | "role" | "aktif">>,
): User | undefined {
  const existing = getUser(id);
  if (!existing) return undefined;
  const updated = { ...existing, ...input };
  userData = userData.map((item) => (item.id === id ? updated : item));
  return updated;
}

export function setUserActive(id: string, aktif: boolean): void {
  updateUser(id, { aktif });
}
