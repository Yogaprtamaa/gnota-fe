"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { useRole } from "@/components/layout/role-context";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { downloadCsv } from "@/lib/csv";
import { can } from "@/lib/permissions";
import { roleLabel } from "@/lib/status";
import { listAudit } from "@/mocks/audit-store";
import type { Role } from "@/types/domain";

export function AuditView() {
  const { role } = useRole();
  const [query, setQuery] = useState("");
  const [filterRole, setFilterRole] = useState<"semua" | Role>("semua");
  const entries = useMemo(() => listAudit(), []);
  const readable = can.readAudit(role);

  if (!readable) {
    return (
      <Alert tone="warning" title="Riwayat aktivitas dibatasi">
        Riwayat aktivitas hanya tersedia untuk Administrator dan Pengurus.
      </Alert>
    );
  }

  const filtered = entries.filter((item) => {
    const matchRole = filterRole === "semua" || item.role === filterRole;
    const matchQuery =
      item.aktor.toLowerCase().includes(query.toLowerCase()) ||
      item.aksi.toLowerCase().includes(query.toLowerCase()) ||
      item.detail.toLowerCase().includes(query.toLowerCase()) ||
      item.entitas.toLowerCase().includes(query.toLowerCase());
    return matchRole && matchQuery;
  });

  return (
    <div className="space-y-4">
      <Alert tone="info" title="Catatan aktivitas penting">
        Menyimpan jejak keputusan, perubahan proyek, dan catatan keuangan
        krusial secara kronologis agar mudah ditelusuri tanpa modul audit yang
        berat.
      </Alert>

      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-600"
              aria-hidden
            />
            <Input
              aria-label="Cari audit"
              placeholder="Cari aktor, aksi, atau detail..."
              className="pl-9"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
          <div className="w-full sm:w-52">
            <Select
              aria-label="Filter role"
              value={filterRole}
              onChange={(event) =>
                setFilterRole(event.target.value as "semua" | Role)
              }
            >
              <option value="semua">Semua role</option>
              {(Object.keys(roleLabel) as Role[]).map((item) => (
                <option key={item} value={item}>
                  {roleLabel[item]}
                </option>
              ))}
            </Select>
          </div>
        </div>
        <Button
          variant="secondary"
          disabled={!can.exportAudit(role)}
          onClick={() =>
            downloadCsv(
              "audit-log",
              ["Waktu", "Aktor", "Role", "Aksi", "Entitas", "ID", "Detail"],
              filtered.map((item) => [
                item.waktu,
                item.aktor,
                roleLabel[item.role],
                item.aksi,
                item.entitas,
                item.entitasId,
                item.detail,
              ]),
            )
          }
        >
          <Download className="size-4" aria-hidden />
          Ekspor audit
        </Button>
      </div>

      {filtered.length === 0 ? (
        <Card>
          <EmptyState title="Tidak ada catatan" />
        </Card>
      ) : (
        <Card className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[860px] text-sm">
              <thead className="bg-neutral-50 text-left text-xs uppercase tracking-wide text-neutral-600">
                <tr>
                  <th className="px-4 py-3">Waktu</th>
                  <th className="px-4 py-3">Aktor</th>
                  <th className="px-4 py-3">Aksi</th>
                  <th className="px-4 py-3">Entitas</th>
                  <th className="px-4 py-3">Detail</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
                  <tr key={item.id} className="border-t border-neutral-100 align-top">
                    <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                      {item.waktu}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium text-primary-900">{item.aktor}</p>
                      <Badge tone="neutral">{roleLabel[item.role]}</Badge>
                    </td>
                    <td className="px-4 py-3">{item.aksi}</td>
                    <td className="px-4 py-3">
                      <p>{item.entitas}</p>
                      <p className="text-xs text-neutral-600">{item.entitasId}</p>
                    </td>
                    <td className="px-4 py-3 text-neutral-800">{item.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
