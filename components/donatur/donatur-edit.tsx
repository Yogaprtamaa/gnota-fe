"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRole } from "@/components/layout/role-context";
import { Alert } from "@/components/ui/alert";
import { DonaturForm } from "@/components/donatur/donatur-form";
import { can } from "@/lib/permissions";
import { buttonVariants } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { getDonatur, updateDonatur } from "@/mocks/donatur-store";

export function DonaturEdit({ id }: { id: string }) {
  const router = useRouter();
  const { role } = useRole();
  const { toast } = useToast();
  const donatur = getDonatur(id);

  if (!can.manageDonatur(role)) {
    return (
      <Alert tone="warning" title="Tidak memiliki akses">
        Hanya Administrator dan Keuangan yang dapat mengubah donatur.{" "}
        <Link href="/donatur" className="font-medium underline">
          Kembali ke daftar
        </Link>
        .
      </Alert>
    );
  }

  if (!donatur) {
    return (
      <EmptyState
        title="Donatur tidak ditemukan"
        description="Data mungkin sudah dihapus pada sesi demo ini."
        action={
          <Link
            href="/donatur"
            className={buttonVariants({ variant: "secondary" })}
          >
            Kembali ke daftar
          </Link>
        }
      />
    );
  }

  return (
    <DonaturForm
      initial={donatur}
      onSubmit={(values) => {
        updateDonatur(id, values);
        toast("Perubahan donatur disimpan (demo).", "success");
        router.push("/donatur");
      }}
      onCancel={() => router.push("/donatur")}
    />
  );
}
