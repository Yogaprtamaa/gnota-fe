"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { DataTable, type DataTableColumn } from "@/components/ui/data-table";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { useRole } from "@/components/layout/role-context";
import { useToast } from "@/components/ui/toast";
import { can } from "@/lib/permissions";
import { listDonasi } from "@/mocks/donasi-store";
import { listDonatur, removeDonatur } from "@/mocks/donatur-store";
import type { Donatur } from "@/types/domain";

const PAGE_SIZE = 5;

export function DonaturList() {
  const { role } = useRole();
  const { toast } = useToast();
  const allowed = can.manageDonatur(role);
  const [items, setItems] = useState<Donatur[]>(() => listDonatur());
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<Donatur | null>(null);
  const [deleting, setDeleting] = useState(false);

  const needle = query.trim().toLowerCase();
  const filtered = items.filter((item) => {
    if (!needle) return true;
    return (
      item.nama.toLowerCase().includes(needle) ||
      item.kontak.toLowerCase().includes(needle) ||
      (item.alamat ?? "").toLowerCase().includes(needle)
    );
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, totalPages);
  const rows = filtered.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE,
  );

  const columns: DataTableColumn<Donatur>[] = [
    {
      header: "Donatur",
      accessor: (row) => (
        <div>
          <Link
            href={`/donatur/${row.id}/ubah`}
            className="font-medium text-primary-700 hover:underline"
          >
            {row.anonim ? "Hamba Allah" : row.nama}
          </Link>
          {row.alamat ? (
            <p className="text-xs text-neutral-600">{row.alamat}</p>
          ) : null}
        </div>
      ),
    },
    {
      header: "Tipe",
      accessor: (row) => (
        <Badge tone={row.tipe === "lembaga" ? "info" : "neutral"} size="sm">
          {row.tipe === "lembaga" ? "Lembaga" : "Perorangan"}
        </Badge>
      ),
    },
    {
      header: "Kontak",
      accessor: (row) => (
        <span className="text-sm">{row.anonim ? "—" : row.kontak}</span>
      ),
    },
    ...(allowed
      ? [
          {
            header: "Aksi",
            align: "right" as const,
            accessor: (row: Donatur) => (
              <div className="flex justify-end gap-3">
                <Link
                  href={`/donatur/${row.id}/ubah`}
                  className="text-sm font-medium text-primary-500 hover:text-primary-700"
                >
                  Ubah
                </Link>
                <button
                  type="button"
                  onClick={() => setTarget(row)}
                  className="text-sm font-medium text-danger hover:underline"
                >
                  Hapus
                </button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Donatur</h1>
          <p className="mt-1 text-sm text-neutral-800">
            {filtered.length} donatur terdaftar (data demo).
          </p>
        </div>
        {allowed ? (
          <Link
            href="/donatur/baru"
            className={buttonVariants({ variant: "primary" })}
          >
            <Plus className="size-4" aria-hidden />
            Tambah donatur
          </Link>
        ) : null}
      </div>

      <Card>
        <CardContent className="space-y-4">
          <div className="max-w-sm">
            <Input
              type="search"
              placeholder="Cari nama, kontak, atau alamat..."
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setPage(1);
              }}
              aria-label="Cari donatur"
            />
          </div>

          <DataTable
            columns={columns}
            data={rows}
            keyExtractor={(row) => row.id}
            emptyMessage="Tidak ada donatur yang cocok."
          />

          <Pagination
            page={currentPage}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </CardContent>
      </Card>

      <Modal
        open={Boolean(target)}
        onClose={() => setTarget(null)}
        title="Hapus donatur"
        description="Tindakan ini hanya berlaku pada sesi demo."
      >
        <p className="text-sm text-neutral-800">
          Hapus <span className="font-semibold">{target?.nama}</span> dari daftar
          donatur?
        </p>
        {target &&
        listDonasi().some((item) => item.donaturId === target.id) ? (
          <p className="mt-3 rounded-xl bg-warning/10 px-3 py-2 text-xs text-warning">
            Donatur ini memiliki riwayat donasi. Di produksi data donatur tidak
            dapat dihapus permanen; gunakan penonaktifan atau anonimisasi.
          </p>
        ) : null}
        <div className="mt-4 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setTarget(null)}>
            Batal
          </Button>
          <Button
            variant="danger"
            loading={deleting}
            disabled={
              Boolean(target) &&
              listDonasi().some((item) => item.donaturId === target?.id)
            }
            onClick={() => {
              if (!target) return;
              setDeleting(true);
              removeDonatur(target.id);
              setItems(listDonatur());
              setTarget(null);
              setDeleting(false);
              toast("Donatur dihapus (demo).", "warning");
            }}
          >
            Hapus
          </Button>
        </div>
      </Modal>
    </div>
  );
}
