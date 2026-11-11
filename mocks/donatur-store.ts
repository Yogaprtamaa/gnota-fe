import { donaturSeed } from "@/mocks/donatur";
import type { Donatur } from "@/types/domain";

let donaturData: Donatur[] = [...donaturSeed];

export function listDonatur(): Donatur[] {
  return [...donaturData];
}

export function getDonatur(id: string): Donatur | undefined {
  return donaturData.find((item) => item.id === id);
}

export function createDonatur(
  input: Omit<Donatur, "id" | "createdAt">,
): Donatur {
  const donatur: Donatur = {
    ...input,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString().slice(0, 10),
  };
  donaturData = [donatur, ...donaturData];
  return donatur;
}

export function updateDonatur(
  id: string,
  input: Omit<Donatur, "id" | "createdAt">,
): Donatur | undefined {
  const existing = getDonatur(id);
  if (!existing) return undefined;

  const updated: Donatur = { ...existing, ...input };
  donaturData = donaturData.map((item) => (item.id === id ? updated : item));
  return updated;
}

export function removeDonatur(id: string): void {
  donaturData = donaturData.filter((item) => item.id !== id);
}
