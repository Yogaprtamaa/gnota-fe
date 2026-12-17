"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLink, Plus } from "lucide-react";
import { useRole } from "@/components/layout/role-context";
import { Alert } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Select } from "@/components/ui/select";
import { Tabs } from "@/components/ui/tabs";
import { useToast } from "@/components/ui/toast";
import { currentActor } from "@/lib/actor";
import { demoToday } from "@/lib/demo-date";
import { formatTanggal } from "@/lib/format";
import { can } from "@/lib/permissions";
import { logAudit } from "@/mocks/audit-store";
import {
  createApproval,
  decideApproval,
  listApproval,
} from "@/mocks/approval-store";
import {
  createVolunteerPosting,
  createVolunteerRequest,
  listApplicant,
  listVolunteerPosting,
  listVolunteerRequest,
  setStatusApplicant,
  setStatusPosting,
  setStatusRequest,
} from "@/mocks/relawan-store";
import { listProyek } from "@/mocks/proyek-store";

const requestStatusTone = {
  diusulkan: "warning",
  disetujui: "success",
  ditolak: "danger",
} as const;

export function RelawanView() {
  const { role } = useRole();
  const { toast } = useToast();
  const actor = currentActor(role);
  const [refreshKey, setRefreshKey] = useState(0);
  const [modal, setModal] = useState<"request" | "posting" | null>(null);
  const [postingRequestId, setPostingRequestId] = useState<string | null>(null);

  const refresh = () => setRefreshKey((key) => key + 1);
  void refreshKey;
  const requests = listVolunteerRequest();
  const postings = listVolunteerPosting();
  const applicants = listApplicant();
  const proyek = listProyek();
  const projects = proyek.filter((item) =>
    ["disetujui", "ditugaskan", "berjalan"].includes(item.status),
  );
  const allowed = can.manageVolunteer(role);
  const readable = can.readVolunteer(role);

  if (!readable) {
    return (
      <Alert tone="warning" title="Menu Relawan dibatasi">
        Anda tidak memiliki akses untuk melihat data relawan.
      </Alert>
    );
  }

  const requestProject = (proyekId: string) =>
    proyek.find((item) => item.id === proyekId);

  const approveRequest = (id: string) => {
    const request = requests.find((item) => item.id === id);
    if (!request) return;
    setStatusRequest(id, "disetujui");
    const target = requestProject(request.proyekId);
    createVolunteerPosting({
      requestId: request.id,
      proyekId: request.proyekId,
      judul: request.posisi,
      deskripsi: `Dibutuhkan ${request.jumlah} relawan dengan keahlian ${request.keahlian} untuk ${target?.judul ?? "proyek yayasan"}.`,
      lokasi: target?.lokasi ?? "Lokasi proyek",
    });
    const approval = listApproval().find(
      (item) => item.tipe === "relawan" && item.objekId === id && item.status === "menunggu",
    );
    if (approval) {
      decideApproval(approval.id, "disetujui", actor.nama, "Lowongan dibuka.");
    }
    logAudit({
      aktor: actor.nama,
      role,
      aksi: "Menyetujui kebutuhan relawan",
      entitas: "Relawan",
      entitasId: id,
      detail: `${request.posisi} · lowongan otomatis dibuka.`,
    });
    refresh();
    toast("Kebutuhan relawan disetujui dan lowongan dibuka.", "success");
  };

  const requestTab = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-neutral-600">
          Kebutuhan relawan per proyek. Persetujuan Pengurus membuka lowongan.
        </p>
        {allowed ? (
          <Button size="sm" variant="secondary" onClick={() => setModal("request")}>
            <Plus className="size-4" aria-hidden />
            Ajukan kebutuhan
          </Button>
        ) : null}
      </div>
      {requests.length === 0 ? (
        <EmptyState title="Belum ada kebutuhan relawan" />
      ) : (
        <ul className="space-y-2">
          {requests.map((item) => {
            const target = requestProject(item.proyekId);
            return (
              <li key={item.id} className="rounded-2xl border border-neutral-100 p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="font-medium text-primary-900">{item.posisi}</p>
                      <Badge tone={requestStatusTone[item.status]}>
                        {item.status === "diusulkan"
                          ? "Menunggu"
                          : item.status === "disetujui"
                            ? "Disetujui"
                            : "Ditolak"}
                      </Badge>
                    </div>
                    <p className="mt-1 text-xs text-neutral-600">
                      {target?.judul} · {item.jumlah} orang · {item.keahlian}
                    </p>
                    <p className="mt-1 text-xs text-neutral-600">
                      {formatTanggal(item.mulai)} – {formatTanggal(item.selesai)}
                    </p>
                  </div>
                  {item.status === "diusulkan" && allowed ? (
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => approveRequest(item.id)}>
                        Setujui
                      </Button>
                      <Button
                        size="sm"
                        variant="danger"
                        onClick={() => {
                          setStatusRequest(item.id, "ditolak");
                          refresh();
                          toast("Kebutuhan relawan ditolak.", "info");
                        }}
                      >
                        Tolak
                      </Button>
                    </div>
                  ) : item.status === "disetujui" && allowed ? (
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setPostingRequestId(item.id);
                        setModal("posting");
                      }}
                    >
                      Buat lowongan
                    </Button>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );

  const postingTab = (
    <div className="space-y-2">
      {postings.length === 0 ? (
        <EmptyState
          title="Belum ada lowongan"
          description="Setujui kebutuhan relawan untuk membuka lowongan."
        />
      ) : (
        postings.map((item) => {
          const target = requestProject(item.proyekId);
          const pelamar = applicants.filter((row) => row.postingId === item.id);
          return (
            <div key={item.id} className="rounded-2xl border border-neutral-100 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium text-primary-900">{item.judul}</p>
                    <Badge tone={item.status === "dibuka" ? "success" : "neutral"}>
                      {item.status === "dibuka" ? "Dibuka" : "Ditutup"}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-neutral-600">
                    {target?.judul} · {item.lokasi} · {pelamar.length} pelamar
                  </p>
                  <p className="mt-2 max-w-2xl text-sm text-neutral-800">
                    {item.deskripsi}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Link
                    href={`/relawan/daftar/${item.id}`}
                    className="inline-flex h-9 items-center gap-2 rounded-full border border-primary-500 px-3 text-sm font-medium text-primary-500 hover:bg-primary-50"
                  >
                    <ExternalLink className="size-4" aria-hidden />
                    Formulir publik
                  </Link>
                  {allowed ? (
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => {
                        setStatusPosting(
                          item.id,
                          item.status === "dibuka" ? "ditutup" : "dibuka",
                        );
                        refresh();
                        toast(
                          item.status === "dibuka"
                            ? "Lowongan ditutup."
                            : "Lowongan dibuka kembali.",
                          "info",
                        );
                      }}
                    >
                      {item.status === "dibuka" ? "Tutup" : "Buka"}
                    </Button>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  const applicantTab = (
    <div className="space-y-2">
      {applicants.length === 0 ? (
        <EmptyState title="Belum ada pelamar" />
      ) : (
        applicants.map((item) => {
          const posting = postings.find((row) => row.id === item.postingId);
          return (
            <div
              key={item.id}
              className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-neutral-100 p-4"
            >
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium text-primary-900">{item.nama}</p>
                  <Badge
                    tone={
                      item.status === "diterima"
                        ? "success"
                        : item.status === "ditolak"
                          ? "danger"
                          : "info"
                    }
                  >
                    {item.status === "diterima"
                      ? "Diterima"
                      : item.status === "ditolak"
                        ? "Ditolak"
                        : "Baru"}
                  </Badge>
                </div>
                <p className="mt-1 text-xs text-neutral-600">
                  {posting?.judul} · {item.keahlian} · {item.ketersediaan}
                </p>
                <p className="mt-1 text-xs text-neutral-600">{item.kontak}</p>
              </div>
              {item.status === "baru" && allowed ? (
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    onClick={() => {
                      setStatusApplicant(item.id, "diterima");
                      logAudit({
                        aktor: actor.nama,
                        role,
                        aksi: "Menerima relawan",
                        entitas: "Relawan",
                        entitasId: item.id,
                        detail: `${item.nama} untuk ${posting?.judul}.`,
                      });
                      refresh();
                      toast("Pelamar diterima.", "success");
                    }}
                  >
                    Terima
                  </Button>
                  <Button
                    size="sm"
                    variant="danger"
                    onClick={() => {
                      setStatusApplicant(item.id, "ditolak");
                      refresh();
                      toast("Pelamar ditolak.", "info");
                    }}
                  >
                    Tolak
                  </Button>
                </div>
              ) : null}
            </div>
          );
        })
      )}
    </div>
  );

  return (
    <div className="space-y-4">
      {!allowed ? (
        <Alert tone="info" title="Akses baca saja">
          Hanya Administrator dan Pengurus yang dapat mengelola kebutuhan
          relawan dan pelamar.
        </Alert>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Kebutuhan
          </p>
          <p className="mt-2 font-heading text-2xl font-semibold text-primary-900">
            {requests.length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Lowongan dibuka
          </p>
          <p className="mt-2 font-heading text-2xl font-semibold text-primary-900">
            {postings.filter((item) => item.status === "dibuka").length}
          </p>
        </Card>
        <Card className="p-5">
          <p className="text-xs uppercase tracking-wide text-neutral-600">
            Pelamar baru
          </p>
          <p className="mt-2 font-heading text-2xl font-semibold text-primary-900">
            {applicants.filter((item) => item.status === "baru").length}
          </p>
        </Card>
      </div>

      <Card className="p-5">
        <Tabs
          defaultKey="kebutuhan"
          items={[
            { key: "kebutuhan", label: "Kebutuhan", content: requestTab },
            {
              key: "lowongan",
              label: `Lowongan (${postings.length})`,
              content: postingTab,
            },
            {
              key: "pelamar",
              label: `Pelamar (${applicants.filter((item) => item.status === "baru").length} baru)`,
              content: applicantTab,
            },
          ]}
        />
      </Card>

      <RequestModal
        open={modal === "request"}
        onClose={() => setModal(null)}
        projects={projects}
        onSave={(input) => {
          const request = createVolunteerRequest(input);
          createApproval({
            tipe: "relawan",
            objekId: request.id,
            judul: `Relawan: ${input.posisi}`,
            ringkasan: `Kebutuhan ${input.jumlah} relawan (${input.keahlian}) untuk proyek.`,
            pemohon: actor.nama,
          });
          logAudit({
            aktor: actor.nama,
            role,
            aksi: "Mengajukan kebutuhan relawan",
            entitas: "Relawan",
            entitasId: request.id,
            detail: `${input.posisi} · ${input.jumlah} orang.`,
          });
          setModal(null);
          refresh();
          toast("Kebutuhan relawan diajukan ke Pengurus.", "success");
        }}
      />

      <PostingModal
        key={postingRequestId ?? "none"}
        open={modal === "posting"}
        onClose={() => {
          setModal(null);
          setPostingRequestId(null);
        }}
        request={requests.find((item) => item.id === postingRequestId)}
        proyekJudul={
          requestProject(
            requests.find((item) => item.id === postingRequestId)?.proyekId ?? "",
          )?.judul ?? ""
        }
        onSave={(input) => {
          if (!postingRequestId) return;
          createVolunteerPosting({
            ...input,
            requestId: postingRequestId,
          });
          logAudit({
            aktor: actor.nama,
            role,
            aksi: "Membuka lowongan relawan",
            entitas: "Relawan",
            entitasId: postingRequestId,
            detail: input.judul,
          });
          setModal(null);
          setPostingRequestId(null);
          refresh();
          toast("Lowongan relawan dibuka.", "success");
        }}
      />
    </div>
  );
}

function RequestModal({
  open,
  onClose,
  onSave,
  projects,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (input: {
    proyekId: string;
    posisi: string;
    jumlah: number;
    keahlian: string;
    mulai: string;
    selesai: string;
  }) => void;
  projects: { id: string; judul: string }[];
}) {
  const [proyekId, setProyekId] = useState(projects[0]?.id ?? "");
  const [posisi, setPosisi] = useState("");
  const [jumlah, setJumlah] = useState("1");
  const [keahlian, setKeahlian] = useState("");
  const [mulai, setMulai] = useState(demoToday);
  const [selesai, setSelesai] = useState("");
  const [error, setError] = useState("");

  return (
    <Modal open={open} onClose={onClose} title="Ajukan kebutuhan relawan">
      <div className="space-y-3">
        <Select label="Proyek" value={proyekId} onChange={(e) => setProyekId(e.target.value)}>
          {projects.map((item) => (
            <option key={item.id} value={item.id}>
              {item.judul}
            </option>
          ))}
        </Select>
        <Input label="Posisi" value={posisi} onChange={(e) => setPosisi(e.target.value)} error={error} />
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Jumlah"
            type="number"
            min={1}
            value={jumlah}
            onChange={(e) => setJumlah(e.target.value)}
          />
          <Input
            label="Keahlian"
            value={keahlian}
            onChange={(e) => setKeahlian(e.target.value)}
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input
            label="Mulai"
            type="date"
            value={mulai}
            onChange={(e) => setMulai(e.target.value)}
          />
          <Input
            label="Selesai"
            type="date"
            value={selesai}
            onChange={(e) => setSelesai(e.target.value)}
          />
        </div>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button
            onClick={() => {
              if (!posisi.trim() || !keahlian.trim() || !selesai) {
                setError("Posisi, keahlian, dan tanggal selesai wajib diisi.");
                return;
              }
              onSave({
                proyekId,
                posisi: posisi.trim(),
                jumlah: Number(jumlah) || 1,
                keahlian: keahlian.trim(),
                mulai,
                selesai,
              });
              setPosisi("");
              setKeahlian("");
              setSelesai("");
              setError("");
            }}
          >
            Ajukan
          </Button>
        </div>
      </div>
    </Modal>
  );
}

function PostingModal({
  open,
  onClose,
  onSave,
  request,
  proyekJudul,
}: {
  open: boolean;
  onClose: () => void;
  onSave: (input: {
    proyekId: string;
    judul: string;
    deskripsi: string;
    lokasi: string;
  }) => void;
  request?: { proyekId: string; posisi: string; jumlah: number; keahlian: string };
  proyekJudul: string;
}) {
  const [judul, setJudul] = useState(request?.posisi ?? "");
  const [deskripsi, setDeskripsi] = useState(
    request
      ? `Dibutuhkan ${request.jumlah} relawan dengan keahlian ${request.keahlian}.`
      : "",
  );
  const [lokasi, setLokasi] = useState("");

  return (
    <Modal open={open} onClose={onClose} title="Buat lowongan relawan">
      <div className="space-y-3">
        <Input label="Judul lowongan" value={judul} onChange={(e) => setJudul(e.target.value)} />
        <Input label="Lokasi" value={lokasi} onChange={(e) => setLokasi(e.target.value)} />
        <label className="block text-sm font-medium text-primary-900">
          Deskripsi
        </label>
        <textarea
          className="min-h-24 w-full rounded-xl border border-neutral-500 p-3 text-sm"
          value={deskripsi}
          onChange={(e) => setDeskripsi(e.target.value)}
        />
        <p className="text-xs text-neutral-600">Proyek: {proyekJudul}</p>
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            Batal
          </Button>
          <Button
            disabled={!judul.trim() || !request}
            onClick={() => {
              if (!request) return;
              onSave({
                proyekId: request.proyekId,
                judul: judul.trim(),
                deskripsi: deskripsi.trim(),
                lokasi: lokasi.trim() || "Lokasi proyek",
              });
            }}
          >
            Buka lowongan
          </Button>
        </div>
      </div>
    </Modal>
  );
}
