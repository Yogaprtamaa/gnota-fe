"use client";

import {
  AlertTriangle,
  CheckCircle2,
  Info,
  X,
  XCircle,
} from "lucide-react";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { cn } from "@/lib/utils";

export type ToastTone = "success" | "warning" | "danger" | "info";

export type ToastOptions = {
  title?: string;
  duration?: number;
};

type ToastItem = {
  id: number;
  title: string;
  message: string;
  tone: ToastTone;
  duration: number;
};

type ToastContextValue = {
  toast: (message: string, tone?: ToastTone, options?: ToastOptions) => void;
  dismissAll: () => void;
};

const ToastContext = createContext<ToastContextValue | null>(null);

const MAX_VISIBLE_TOASTS = 4;
const EXIT_DURATION_MS = 150;

const toneConfig: Record<
  ToastTone,
  {
    defaultTitle: string;
    defaultDuration: number;
    icon: typeof Info;
    iconTile: string;
    border: string;
    progressBar: string;
    assertive: boolean;
  }
> = {
  success: {
    defaultTitle: "Berhasil",
    defaultDuration: 4000,
    icon: CheckCircle2,
    iconTile: "bg-success/10 text-success",
    border: "border-success/25",
    progressBar: "bg-success",
    assertive: false,
  },
  info: {
    defaultTitle: "Informasi",
    defaultDuration: 4200,
    icon: Info,
    iconTile: "bg-sky-100 text-primary-700",
    border: "border-sky-200",
    progressBar: "bg-primary-500",
    assertive: false,
  },
  warning: {
    defaultTitle: "Perhatian",
    defaultDuration: 5500,
    icon: AlertTriangle,
    iconTile: "bg-warning/10 text-warning",
    border: "border-warning/30",
    progressBar: "bg-warning",
    assertive: true,
  },
  danger: {
    defaultTitle: "Gagal",
    defaultDuration: 5500,
    icon: XCircle,
    iconTile: "bg-danger/10 text-danger",
    border: "border-danger/30",
    progressBar: "bg-danger",
    assertive: true,
  },
};

function ToastCard({
  item,
  onRemove,
}: {
  item: ToastItem;
  onRemove: (id: number) => void;
}) {
  const [exiting, setExiting] = useState(false);
  const [paused, setPaused] = useState(false);
  const remainingRef = useRef(item.duration);
  const startedAtRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const exitTimerRef = useRef<number | null>(null);

  const config = toneConfig[item.tone];
  const Icon = config.icon;

  const triggerDismiss = useCallback(() => {
    if (exitTimerRef.current !== null) return;
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setExiting(true);
    exitTimerRef.current = window.setTimeout(() => {
      onRemove(item.id);
    }, EXIT_DURATION_MS);
  }, [item.id, onRemove]);

  useEffect(() => {
    if (exiting || paused) return;

    startedAtRef.current = Date.now();
    timerRef.current = window.setTimeout(
      triggerDismiss,
      Math.max(remainingRef.current, 0),
    );

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      if (startedAtRef.current !== null) {
        const elapsed = Date.now() - startedAtRef.current;
        remainingRef.current = Math.max(remainingRef.current - elapsed, 0);
        startedAtRef.current = null;
      }
    };
  }, [exiting, paused, triggerDismiss]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
    };
  }, []);

  return (
    <div
      role={config.assertive ? "alert" : "status"}
      aria-live={config.assertive ? "assertive" : "polite"}
      aria-atomic="true"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={cn(
        "pointer-events-auto relative w-full overflow-hidden rounded-2xl border bg-neutral-0 shadow-lg sm:w-[380px]",
        config.border,
        exiting ? "toast-exit" : "toast-enter",
      )}
    >
      <div className="flex items-start gap-3 px-4 py-3.5">
        <span
          className={cn(
            "mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-xl",
            config.iconTile,
          )}
        >
          <Icon className="size-4" aria-hidden />
        </span>

        <div className="min-w-0 flex-1 pt-0.5">
          <p className="font-heading text-xs font-semibold text-primary-900">
            {item.title}
          </p>
          <p className="mt-0.5 text-sm leading-snug text-pretty text-neutral-800">
            {item.message}
          </p>
        </div>

        <button
          type="button"
          onClick={triggerDismiss}
          className="-mr-1 -mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          aria-label="Tutup notifikasi"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>

      <div
        aria-hidden
        className="h-0.5 w-full bg-neutral-100"
      >
        <div
          className={cn(
            "toast-progress-bar h-full w-full opacity-75",
            config.progressBar,
          )}
          style={{
            animationDuration: `${item.duration}ms`,
            animationPlayState: paused || exiting ? "paused" : "running",
          }}
        />
      </div>
    </div>
  );
}

let nextToastId = 1;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const remove = useCallback((id: number) => {
    setItems((current) => current.filter((item) => item.id !== id));
  }, []);

  const dismissAll = useCallback(() => {
    setItems([]);
  }, []);

  const toast = useCallback(
    (message: string, tone: ToastTone = "info", options?: ToastOptions) => {
      const config = toneConfig[tone];
      const id = nextToastId++;
      const nextItem: ToastItem = {
        id,
        title: options?.title ?? config.defaultTitle,
        message,
        tone,
        duration: options?.duration ?? config.defaultDuration,
      };

      setItems((current) => {
        const deduped = current.filter(
          (existing) =>
            !(existing.message === message && existing.tone === tone),
        );
        return [nextItem, ...deduped].slice(0, MAX_VISIBLE_TOASTS);
      });
    },
    [],
  );

  const value = useMemo(
    () => ({ toast, dismissAll }),
    [toast, dismissAll],
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <section
        aria-label="Notifikasi"
        className="pointer-events-none fixed inset-x-4 top-[max(1rem,env(safe-area-inset-top))] z-50 flex flex-col items-center gap-2.5 sm:inset-x-auto sm:right-6 sm:top-5 sm:items-end"
      >
        {items.map((item) => (
          <ToastCard key={item.id} item={item} onRemove={remove} />
        ))}
      </section>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast harus dipakai di dalam ToastProvider");
  }
  return context;
}
