'use client';

// components/ui/ApprovalModal.tsx
import { useState } from 'react';

interface ApprovalModalProps {
  isOpen: boolean;
  title: string;
  itemDescription: string;
  onClose: () => void;
  onConfirm: (decision: 'APPROVED' | 'REJECTED' | 'REVISION', reason: string) => Promise<void>;
}

export function ApprovalModal({
  isOpen,
  title,
  itemDescription,
  onClose,
  onConfirm,
}: ApprovalModalProps) {
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (decision: 'APPROVED' | 'REJECTED' | 'REVISION') => {
    if ((decision === 'REJECTED' || decision === 'REVISION') && !reason.trim()) {
      alert('Alasan tertulis wajib diisi untuk penolakan atau perbaikan!');
      return;
    }
    setIsSubmitting(true);
    try {
      await onConfirm(decision, reason);
      setReason('');
      onClose();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg max-w-lg w-full p-6 shadow-xl border border-[var(--color-neutral-100,#e8e8e8)]">
        <h2 className="text-lg font-bold text-[var(--color-primary-900,#104470)]">{title}</h2>
        <p className="mt-1 text-sm text-[var(--color-neutral-800,#444444)]">{itemDescription}</p>

        <div className="mt-4">
          <label className="block text-xs font-semibold text-[var(--color-primary-900,#104470)] uppercase mb-1">
            Catatan Keputusan / Alasan (Wajib jika menolak/revisi)
          </label>
          <textarea
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            rows={3}
            placeholder="Tuliskan catatan verifikasi..."
            className="w-full p-2.5 text-sm border border-[var(--color-neutral-500,#91999d)] rounded focus:outline-none focus:ring-2 focus:ring-[var(--color-sky-400,#5fb2e4)] focus:border-transparent"
          />
        </div>

        <div className="mt-6 flex flex-wrap gap-2 justify-end">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-[var(--color-neutral-800,#444444)] bg-[var(--color-neutral-100,#e8e8e8)] rounded hover:bg-gray-300 focus:ring-2 focus:ring-[var(--color-sky-400,#5fb2e4)]"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => handleSubmit('REVISION')}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-amber-900 bg-amber-200 rounded hover:bg-amber-300 focus:ring-2 focus:ring-[var(--color-sky-400,#5fb2e4)]"
          >
            Perlu Revisi
          </button>
          <button
            type="button"
            onClick={() => handleSubmit('REJECTED')}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-white bg-[var(--color-danger,#c0392b)] rounded hover:opacity-90 focus:ring-2 focus:ring-[var(--color-sky-400,#5fb2e4)]"
          >
            Tolak
          </button>
          <button
            type="button"
            onClick={() => handleSubmit('APPROVED')}
            disabled={isSubmitting}
            className="px-4 py-2 text-sm font-medium text-white bg-[var(--color-primary-500,#286caf)] rounded hover:bg-[var(--color-primary-700,#184c84)] focus:ring-2 focus:ring-[var(--color-sky-400,#5fb2e4)]"
          >
            {isSubmitting ? 'Memproses...' : 'Setujui'}
          </button>
        </div>
      </div>
    </div>
  );
}