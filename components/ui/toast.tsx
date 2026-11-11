// TODO(DEV-B): implementasikan Toast (queue, auto-dismiss, tone, viewport).
// Provider sudah dipasang di app/layout.tsx. Ekspor useToast() untuk memunculkan toast.
"use client";

import type { ReactNode } from "react";

export function ToastProvider({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
