"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRole } from "@/components/layout/role-context";
import { Alert } from "@/components/ui/alert";
import { can } from "@/lib/permissions";
import { DonaturForm } from "@/components/donatur/donatur-form";
import { useToast } from "@/components/ui/toast";
import { createDonatur } from "@/mocks/donatur-store";

export function DonaturCreate() {
  const router = useRouter();
  const { role } = useRole();
  const { toast } = useToast();

  if (!can.manageDonatur(role)) {
    return (
      <Alert tone="warning" title="Tidak memiliki akses">
        Hanya Administrator dan Keuangan yang dapat menambah donatur.{" "}
        <Link href="/donatur" className="font-medium underline">
          Kembali ke daftar
        </Link>
        .
      </Alert>
    );
  }

  return (
    <DonaturForm
      onSubmit={(values) => {
        createDonatur(values);
        toast("Donatur ditambahkan (demo).", "success");
        router.push("/donatur");
      }}
      onCancel={() => router.push("/donatur")}
    />
  );
}
