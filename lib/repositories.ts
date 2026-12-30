/**
 * Dependency Injection / Repository Layer.
 *
 * Provides a single abstraction over domain data stores. Currently backed by
 * in-memory mock stores; when migrating to the Laravel `/api/v1` backend,
 * swap the implementation via `setRepositories(...)` without rewriting UI modules.
 */

import * as alokasiItemStore from "@/mocks/alokasi-item-store";
import * as alokasiStore from "@/mocks/alokasi-store";
import * as anggaranStore from "@/mocks/anggaran";
import * as approvalStore from "@/mocks/approval-store";
import * as auditStore from "@/mocks/audit-store";
import * as dokumenStore from "@/mocks/dokumen-store";
import * as donasiStore from "@/mocks/donasi-store";
import * as donaturStore from "@/mocks/donatur-store";
import * as penerimaStore from "@/mocks/penerima-store";
import * as progresStore from "@/mocks/progres-store";
import * as proyekStore from "@/mocks/proyek-store";
import * as realisasiStore from "@/mocks/realisasi-store";
import * as relawanStore from "@/mocks/relawan-store";
import * as usersStore from "@/mocks/users-store";

export interface DomainRepositories {
  donatur: typeof donaturStore;
  donasi: typeof donasiStore;
  proyek: typeof proyekStore;
  anggaran: typeof anggaranStore;
  alokasi: typeof alokasiStore;
  alokasiItem: typeof alokasiItemStore;
  realisasi: typeof realisasiStore;
  approval: typeof approvalStore;
  audit: typeof auditStore;
  dokumen: typeof dokumenStore;
  penerima: typeof penerimaStore;
  progres: typeof progresStore;
  relawan: typeof relawanStore;
  users: typeof usersStore;
}

const defaultRepositories: DomainRepositories = {
  donatur: donaturStore,
  donasi: donasiStore,
  proyek: proyekStore,
  anggaran: anggaranStore,
  alokasi: alokasiStore,
  alokasiItem: alokasiItemStore,
  realisasi: realisasiStore,
  approval: approvalStore,
  audit: auditStore,
  dokumen: dokumenStore,
  penerima: penerimaStore,
  progres: progresStore,
  relawan: relawanStore,
  users: usersStore,
};

let activeRepositories: DomainRepositories = defaultRepositories;

export function getRepositories(): DomainRepositories {
  return activeRepositories;
}

export function setRepositories(overrides: Partial<DomainRepositories>): void {
  activeRepositories = { ...activeRepositories, ...overrides };
}

export function resetRepositories(): void {
  activeRepositories = defaultRepositories;
}
