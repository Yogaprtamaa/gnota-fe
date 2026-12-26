"use client";

import { useState } from "react";
import {
  Calendar,
  CheckCircle2,
  RotateCcw,
  User2,
  XCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export type ApprovalDecision = "APPROVED" | "REJECTED" | "REVISION";

export type ApprovalModalMeta = {
  typeLabel?: string;
  requester?: string;
  submittedAt?: string;
  referenceCode?: string;
};

export type ApprovalModalProps = {
  isOpen: boolean;
  title: string;
  itemDescription: string;
  meta?: ApprovalModalMeta;
  onClose: () => void;
  onConfirm: (decision: ApprovalDecision, reason: string) => Promise<void>;
};

const decisionOptions: {
  value: ApprovalDecision;
  label: string;
  hint: string;
  icon: typeof CheckCircle2;
  activeClass: string;
  iconClass: string;
  confirmLabel: string;
  confirmVariant: "primary" | "secondary" | "danger";
}[] = [
  {
    value: "APPROVED",
    label: "Setujui",
    hint: "Lanjutkan ke tahap berikutnya",
    icon: CheckCircle2,
    activeClass: "border-success bg-success/5 ring-1 ring-success/30",
    iconClass: "bg-success/10 text-success",
    confirmLabel: "Konfirmasi Setujui",
    confirmVariant: "primary",
  },
  {
    value: "REVISION",
    label: "Perlu Revisi",
    hint: "Kembalikan untuk diperbaiki",
    icon: RotateCcw,
    activeClass: "border-warning bg-warning/5 ring-1 ring-warning/30",
    iconClass: "bg-warning/10 text-warning",
    confirmLabel: "Kirim Permintaan Revisi",
    confirmVariant: "secondary",
  },
  {
    value: "REJECTED",
    label: "Tolak",
    hint: "Hentikan pengajuan ini",
    icon: XCircle,
    activeClass: "border-danger bg-danger/5 ring-1 ring-danger/30",
    iconClass: "bg-danger/10 text-danger",
    confirmLabel: "Konfirmasi Tolak",
    confirmVariant: "danger",
  },
];

export function ApprovalModal({
  isOpen,
  title,
  itemDescription,
  meta,
  onClose,
  onConfirm,
}: ApprovalModalProps) {
  const [decision, setDecision] = useState<ApprovalDecision>("APPROVED");
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const selectedOption =
    decisionOptions.find((item) => item.value === decision) ??
    decisionOptions[0];
  const requiresReason = decision === "REJECTED" || decision === "REVISION";

  const handleClose = () => {
    if (isSubmitting) return;
    setError("");
    onClose();
  };

  const handleSubmit = async () => {
    if (requiresReason && !reason.trim()) {
      setError("Catatan alasan wajib diisi untuk penolakan atau permintaan revisi.");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      await onConfirm(decision, reason.trim());
      setReason("");
      setDecision("APPROVED");
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={handleClose}
      title={title}
      description={itemDescription}
    >
      <div className="space-y-5">
        {meta ? (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl border border-sky-200 bg-sky-50 px-4 py-3 text-xs text-primary-900">
            {meta.typeLabel ? (
              <Badge tone="info" size="sm">
                {meta.typeLabel}
              </Badge>
            ) : null}
            {meta.referenceCode ? (
              <span className="font-mono text-xs font-medium text-primary-700">
                {meta.referenceCode}
              </span>
            ) : null}
            {meta.requester ? (
              <span className="inline-flex items-center gap-1.5 text-neutral-800">
                <User2 className="size-3.5 text-primary-700" aria-hidden />
                {meta.requester}
              </span>
            ) : null}
            {meta.submittedAt ? (
              <span className="inline-flex items-center gap-1.5 text-neutral-800 tabular-nums">
                <Calendar className="size-3.5 text-primary-700" aria-hidden />
                {meta.submittedAt}
              </span>
            ) : null}
          </div>
        ) : null}

        <fieldset className="space-y-2.5">
          <legend className="text-sm font-medium text-primary-900">
            Pilih keputusan
          </legend>
          <div
            role="radiogroup"
            aria-label="Pilih keputusan persetujuan"
            className="grid gap-2.5 sm:grid-cols-3"
          >
            {decisionOptions.map((option) => {
              const Icon = option.icon;
              const active = decision === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => {
                    setDecision(option.value);
                    if (option.value === "APPROVED") setError("");
                  }}
                  className={cn(
                    "flex min-h-[44px] flex-col items-start rounded-2xl border p-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 focus-visible:ring-offset-2",
                    active
                      ? option.activeClass
                      : "border-neutral-100 bg-neutral-0 hover:border-sky-200 hover:bg-primary-50/40",
                  )}
                >
                  <span
                    className={cn(
                      "flex size-8 items-center justify-center rounded-xl",
                      option.iconClass,
                    )}
                  >
                    <Icon className="size-4" aria-hidden />
                  </span>
                  <span className="mt-2.5 text-sm font-semibold text-primary-900">
                    {option.label}
                  </span>
                  <span className="mt-0.5 text-xs text-neutral-600">
                    {option.hint}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <Textarea
          label={
            requiresReason
              ? "Catatan keputusan (wajib)"
              : "Catatan keputusan (opsional)"
          }
          value={reason}
          onChange={(event) => {
            setReason(event.target.value);
            if (error) setError("");
          }}
          rows={3}
          placeholder={
            decision === "APPROVED"
              ? "Tambahkan arahan singkat bila diperlukan..."
              : decision === "REVISION"
                ? "Jelaskan bagian yang perlu diperbaiki oleh pemohon..."
                : "Tuliskan alasan penolakan secara jelas..."
          }
          error={error}
          helperText="Keputusan dan catatan akan tersimpan permanen di audit log."
        />

        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-neutral-100 pt-4">
          <Button
            variant="ghost"
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button
            variant={selectedOption.confirmVariant}
            onClick={handleSubmit}
            loading={isSubmitting}
          >
            {selectedOption.confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
