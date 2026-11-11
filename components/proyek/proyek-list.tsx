"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Search } from "lucide-react";
import { useRole } from "@/components/layout/role-context";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { formatRupiah, formatTanggal } from "@/lib/format";
import { can } from "@/lib/permissions";
import { projectStatusMeta } from "@/lib/status";
import { getNamaUser } from "@/mocks/users-store";
import { listProyek } from "@/mocks/proyek-store";
import type { ProjectStatus } from "@/types/domain";

export function ProyekList() {
  const { role } = useRole();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState<"semua" | ProjectStatus>("semua");
  const [onlyMine, setOnlyMine] = useState(false);
  const projects = useMemo(() => listProyek(), []);
  const actorId =
    role === "pelaksana"
      ? "usr-pelaksana"
      : role === "administrator"
        ? "usr-admin"
        : "";

  const filtered = projects.filter((proyek) => {
    const matchQuery =
      proyek.judul.toLowerCase().includes(query.toLowerCase()) ||
      proyek.lokasi.toLowerCase().includes(query.toLowerCase());
    const matchStatus = status === "semua" || proyek.status === status;
    const matchMine = !onlyMine || proyek.picId === actorId;
    return matchQuery && matchStatus && matchMine;
  });

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-600"
              aria-hidden
            />
            <Input
              aria-label="Cari proyek"
              placeholder="Cari judul atau lokasi..."
              className="pl-9"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="w-full sm:w-52">
            <Select
              aria-label="Filter status"
              value={status}
              onChange={(event) =>
                setStatus(event.target.value as "semua" | ProjectStatus)
              }
            >
              <option value="semua">Semua status</option>
              {(
                Object.keys(projectStatusMeta) as ProjectStatus[]
              ).map((item) => (
                <option key={item} value={item}>
                  {projectStatusMeta[item].label}
                </option>
              ))}
            </Select>
          </div>
          {role === "pelaksana" ? (
            <label className="flex items-center gap-2 text-sm text-neutral-800">
              <input
                type="checkbox"
                className="size-4 accent-primary-500"
                checked={onlyMine}
                onChange={(event) => setOnlyMine(event.target.checked)}
              />
              Proyek saya
            </label>
          ) : null}
        </div>
        {can.createProyek(role) ? (
          <Link
            href="/proyek/baru"
            className="inline-flex h-11 items-center gap-2 rounded-full bg-primary-500 px-4 text-sm font-medium text-white hover:bg-primary-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2"
          >
            <Plus className="size-4" aria-hidden />
            Proyek baru
          </Link>
        ) : null}
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState
            title="Tidak ada proyek"
            description="Ubah pencarian atau filter status."
          />
        </Card>
      ) : (
        <ul className="grid gap-3 lg:grid-cols-2">
          {filtered.map((proyek) => {
            const meta = projectStatusMeta[proyek.status];
            return (
              <li key={proyek.id}>
                <Card className="flex h-full flex-col p-5 transition-colors hover:border-sky-200">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/proyek/${proyek.id}`}
                        className="font-heading text-base font-semibold text-primary-900 hover:text-primary-700"
                      >
                        {proyek.judul}
                      </Link>
                      <p className="mt-1 text-sm text-neutral-600">
                        {proyek.lokasi} · PIC {getNamaUser(proyek.picId)}
                      </p>
                    </div>
                    <Badge tone={meta.tone}>{meta.label}</Badge>
                  </div>
                  <p className="mt-2 line-clamp-2 text-sm text-neutral-800">
                    {proyek.tujuan}
                  </p>
                  <div className="mt-4 grid grid-cols-2 gap-3 border-t border-neutral-100 pt-3 text-sm">
                    <div>
                      <p className="text-xs text-neutral-600">Anggaran</p>
                      <p className="font-medium tabular-nums text-primary-900">
                        {formatRupiah(proyek.anggaran)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-neutral-600">Target selesai</p>
                      <p className="font-medium text-primary-900">
                        {formatTanggal(proyek.targetSelesai)}
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-neutral-100">
                      <div
                        className="h-full rounded-full bg-primary-500"
                        style={{ width: `${proyek.progress ?? 0}%` }}
                      />
                    </div>
                    <span className="text-xs tabular-nums text-neutral-600">
                      {proyek.progress ?? 0}%
                    </span>
                  </div>
                  <div className="mt-4">
                    <Link
                      href={`/proyek/${proyek.id}`}
                      className={buttonVariants({ variant: "secondary", size: "sm" })}
                    >
                      Lihat detail
                    </Link>
                  </div>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
