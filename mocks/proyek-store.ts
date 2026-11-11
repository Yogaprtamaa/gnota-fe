import { proyekSeed } from "@/mocks/proyek";
import type { Proyek, ProjectStatus } from "@/types/domain";

let proyekData: Proyek[] = [...proyekSeed];

export function listProyek(): Proyek[] {
  return [...proyekData];
}

export function getProyek(id: string): Proyek | undefined {
  return proyekData.find((item) => item.id === id);
}

export function createProyek(
  input: Omit<Proyek, "id" | "createdAt">,
): Proyek {
  const proyek: Proyek = {
    ...input,
    id: `prj-${crypto.randomUUID().slice(0, 8)}`,
    progress: input.progress ?? 0,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  proyekData = [proyek, ...proyekData];
  return proyek;
}

export function updateProyek(
  id: string,
  input: Partial<Omit<Proyek, "id" | "createdAt">>,
): Proyek | undefined {
  const existing = getProyek(id);
  if (!existing) return undefined;
  const updated = { ...existing, ...input };
  proyekData = proyekData.map((item) => (item.id === id ? updated : item));
  return updated;
}

export function updateProyekStatus(id: string, status: ProjectStatus): void {
  updateProyek(id, { status });
}

export function setPicProyek(id: string, picId: string): void {
  updateProyek(id, { picId, status: "ditugaskan" });
}

export function setProgressProyek(id: string, progress: number): void {
  updateProyek(id, { progress });
}
