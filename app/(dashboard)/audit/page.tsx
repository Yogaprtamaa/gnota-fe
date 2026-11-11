import { AuditView } from "@/components/audit/audit-view";

export const metadata = { title: "Audit" };

export default function AuditPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold">Audit Log</h1>
        <p className="mt-1 text-sm text-neutral-800">
          Jejak perubahan data dan keputusan, dapat diekspor untuk auditor.
        </p>
      </div>
      <AuditView />
    </div>
  );
}
