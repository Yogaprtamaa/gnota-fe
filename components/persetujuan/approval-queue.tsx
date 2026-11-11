"use client";

import { useMemo, useState } from "react";
import { Download, Search } from "lucide-react";
import { useRole } from "@/components/layout/role-context";
import {
  ApprovalModal,
  type ApprovalDecision,
} from "@/components/ui/approval-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { currentActor } from "@/lib/actor";
import { downloadCsv } from "@/lib/csv";
import { formatTanggal } from "@/lib/format";
import { can } from "@/lib/permissions";
import {
  approvalStatusMeta,
  approvalTypeLabel,
} from "@/lib/status";
import { logAudit } from "@/mocks/audit-store";
import {
  decideApproval,
  listApproval,
} from "@/mocks/approval-store";
import { setStatusAlokasi } from "@/mocks/alokasi-store";
import { setStatusRealisasi } from "@/mocks/realisasi-store";
import {
  createVolunteerPosting,
  setStatusRequest,
  listVolunteerRequest,
} from "@/mocks/relawan-store";
import { getProyek } from "@/mocks/proyek-store";
import { updateProyekStatus } from "@/mocks/proyek-store";
import type { Approval, ApprovalStatus } from "@/types/domain";

const decisionStatus: Record<
  ApprovalDecision,
  Exclude<ApprovalStatus, "menunggu">
> = {
  APPROVED: "disetujui",
  REJECTED: "ditolak",
  REVISION: "revisi",
};

const decisionLabel: Record<ApprovalDecision, string> = {
  APPROVED: "disetujui",
  REJECTED: "ditolak",
  REVISION: "diminta revisi",
};

export function ApprovalQueue() {
  const { role } = useRole();
  const { toast } = useToast();
  const [approvals, setApprovals] = useState<Approval[]>(() => listApproval());
  const [selected, setSelected] = useState<Approval | null>(null);
  const [query, setQuery] = useState("");
  const allowed = can.approve(role);

  const filtered = useMemo(
    () =>
      approvals.filter(
        (item) =>
          item.judul.toLowerCase().includes(query.toLowerCase()) ||
          item.pemohon.toLowerCase().includes(query.toLowerCase()),
      ),
    [approvals, query],
  );

  const pending = filtered.filter((item) => item.status === "menunggu");
  const riwayat = filtered.filter((item) => item.status !== "menunggu");

  const handleDecision = async (
    decision: ApprovalDecision,
    catatan: string,
  ) => {
    if (!selected || !allowed) return;
    const actor = currentActor(role);
    const status = decisionStatus[decision];

    decideApproval(selected.id, status, actor.nama, catatan);

    if (selected.tipe === "proyek" || selected.tipe === "perubahan_proyek") {
      updateProyekStatus(
        selected.objekId,
        status === "disetujui"
          ? "disetujui"
          : status === "ditolak"
            ? "ditolak"
            : "perlu_revisi",
      );
    }

    if (selected.tipe === "alokasi") {
      setStatusAlokasi(
        selected.objekId,
        status === "disetujui" ? "disetujui" : "ditolak",
      );
    }

    if (selected.tipe === "realisasi") {
      setStatusRealisasi(
        selected.objekId,
        status === "disetujui"
          ? "disetujui"
          : status === "ditolak"
            ? "ditolak"
            : "perlu_perbaikan",
        actor.nama,
        catatan,
      );
    }

    if (selected.tipe === "laporan") {
      updateProyekStatus(
        selected.objekId,
        status === "disetujui" ? "selesai" : "berjalan",
      );
    }

    if (selected.tipe === "relawan") {
      setStatusRequest(
        selected.objekId,
        status === "disetujui" ? "disetujui" : "ditolak",
      );
      if (status === "disetujui") {
        const request = listVolunteerRequest().find(
          (item) => item.id === selected.objekId,
        );
        if (request) {
          const proyek = getProyek(request.proyekId);
          createVolunteerPosting({
            requestId: request.id,
            proyekId: request.proyekId,
            judul: request.posisi,
            deskripsi: `Dibutuhkan ${request.jumlah} relawan dengan keahlian ${request.keahlian} untuk ${proyek?.judul ?? "proyek yayasan"}.`,
            lokasi: proyek?.lokasi ?? "Lokasi proyek",
          });
        }
      }
    }

    if (selected.tipe === "penutupan") {
      updateProyekStatus(
        selected.objekId,
        status === "disetujui" ? "selesai" : "laporan_diajukan",
      );
    }

    logAudit({
      aktor: actor.nama,
      role,
      aksi: `Keputusan ${decisionLabel[decision]}`,
      entitas: "Approval",
      entitasId: selected.id,
      detail: `${approvalTypeLabel[selected.tipe]}: ${selected.judul}${
        catatan ? ` — ${catatan}` : ""
      }`,
    });

    setApprovals(listApproval());
    toast(
      `Pengajuan ${decisionLabel[decision]}.`,
      decision === "APPROVED" ? "success" : "info",
    );
  };

  const exportHistory = () => {
    downloadCsv(
      "riwayat-persetujuan",
      ["Tanggal", "Jenis", "Judul", "Pemohon", "Status", "Pemutus", "Catatan"],
      approvals.map((item) => [
        item.waktuDiajukan,
        approvalTypeLabel[item.tipe],
        item.judul,
        item.pemohon,
        approvalStatusMeta[item.status].label,
        item.pemutus ?? "",
        item.catatan ?? "",
      ]),
    );
  };

  const renderList = (items: Approval[], empty: string) => {
    if (items.length === 0) {
      return <EmptyState title={empty} description="Tidak ada data yang cocok dengan pencarian." />;
    }
    return (
      <ul className="space-y-3">
        {items.map((item) => {
          const status = approvalStatusMeta[item.status];
          return (
            <li key={item.id}>
              <Card className="p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="neutral">
                        {approvalTypeLabel[item.tipe]}
                      </Badge>
                      <Badge tone={status.tone}>{status.label}</Badge>
                    </div>
                    <p className="mt-2 font-heading text-base font-semibold text-primary-900">
                      {item.judul}
                    </p>
                    <p className="mt-1 max-w-2xl text-sm text-neutral-600">
                      {item.ringkasan}
                    </p>
                    <p className="mt-2 text-xs text-neutral-600">
                      Diajukan {formatTanggal(item.waktuDiajukan)} oleh{" "}
                      {item.pemohon}
                    </p>
                    {item.catatan ? (
                      <p className="mt-2 rounded-xl bg-neutral-50 px-3 py-2 text-xs text-neutral-800">
                        Catatan {item.pemutus ?? "pemutus"}: {item.catatan}
                      </p>
                    ) : null}
                  </div>
                  {item.status === "menunggu" ? (
                    <Button
                      size="sm"
                      onClick={() => setSelected(item)}
                      disabled={!allowed}
                    >
                      Tinjau
                    </Button>
                  ) : null}
                </div>
              </Card>
            </li>
          );
        })}
      </ul>
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-neutral-600">
          {pending.length} pengajuan menunggu keputusan.
        </p>
        <Button variant="secondary" size="sm" onClick={exportHistory}>
          <Download className="size-4" aria-hidden />
          Ekspor riwayat
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-600"
          aria-hidden
        />
        <Input
          aria-label="Cari pengajuan"
          placeholder="Cari judul atau pemohon..."
          className="pl-9"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </div>

      {!allowed ? (
        <Card className="border-warning/40 bg-warning/5 p-4 text-sm text-neutral-800">
          Hanya Pengurus yang dapat mengambil keputusan. Anda dapat melihat
          antrean dan riwayat tanpa mengubah data.
        </Card>
      ) : null}

      <Card className="p-5">
        <Tabs
          defaultKey="antrean"
          items={[
            {
              key: "antrean",
              label: `Antrean (${pending.length})`,
              content: renderList(pending, "Tidak ada pengajuan menunggu"),
            },
            {
              key: "riwayat",
              label: `Riwayat (${riwayat.length})`,
              content: renderList(riwayat, "Belum ada riwayat keputusan"),
            },
          ]}
        />
      </Card>

      {selected ? (
        <ApprovalModal
          isOpen={Boolean(selected)}
          title={`Tinjau: ${selected.judul}`}
          itemDescription={`${approvalTypeLabel[selected.tipe]} — ${selected.ringkasan}`}
          onClose={() => setSelected(null)}
          onConfirm={handleDecision}
        />
      ) : null}
    </div>
  );
}
