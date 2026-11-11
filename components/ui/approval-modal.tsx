"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { Textarea } from "@/components/ui/textarea";

export type ApprovalDecision = "APPROVED" | "REJECTED" | "REVISION";

export type ApprovalModalProps = {
  isOpen: boolean;
  title: string;
  itemDescription: string;
  onClose: () => void;
  onConfirm: (decision: ApprovalDecision, reason: string) => Promise<void>;
};

export function ApprovalModal({
  isOpen,
  title,
  itemDescription,
  onClose,
  onConfirm,
}: ApprovalModalProps) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (decision: ApprovalDecision) => {
    if ((decision === "REJECTED" || decision === "REVISION") && !reason.trim()) {
      setError("Alasan tertulis wajib diisi untuk penolakan atau revisi.");
      return;
    }

    setError("");
    setIsSubmitting(true);
    try {
      await onConfirm(decision, reason);
      setReason("");
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      open={isOpen}
      onClose={onClose}
      title={title}
      description={itemDescription}
    >
      <div className="space-y-4">
        <Textarea
          label="Catatan keputusan"
          value={reason}
          onChange={(event) => setReason(event.target.value)}
          rows={3}
          placeholder="Tuliskan catatan verifikasi..."
          error={error}
          helperText="Wajib diisi jika menolak atau meminta revisi."
        />
        <div className="flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={onClose} disabled={isSubmitting}>
            Batal
          </Button>
          <Button
            variant="secondary"
            onClick={() => handleSubmit("REVISION")}
            disabled={isSubmitting}
          >
            Perlu Revisi
          </Button>
          <Button
            variant="danger"
            onClick={() => handleSubmit("REJECTED")}
            disabled={isSubmitting}
          >
            Tolak
          </Button>
          <Button
            onClick={() => handleSubmit("APPROVED")}
            loading={isSubmitting}
          >
            Setujui
          </Button>
        </div>
      </div>
    </Modal>
  );
}
