"use client";

import { ArrowUpRight, Bell, CheckCheck, Menu as MenuIcon } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useOrg } from "@/components/layout/org-context";
import { TopbarSearch } from "@/components/layout/topbar-search";
import { useToast } from "@/components/ui/toast";
import { listNotifikasi } from "@/lib/notifikasi";
import { roleLabel } from "@/lib/status";
import { cn } from "@/lib/utils";
import type { BadgeTone, Role } from "@/types/domain";

const roles: Role[] = ["administrator", "pengurus", "pelaksana"];

const initials: Record<Role, string> = {
  administrator: "AY",
  pengurus: "PG",
  pelaksana: "TP",
};

const emailPrefixes: Record<Role, string> = {
  administrator: "admin",
  pengurus: "pengurus",
  pelaksana: "pelaksana",
};

const toneDot: Record<BadgeTone, string> = {
  success: "bg-success",
  warning: "bg-warning",
  danger: "bg-danger",
  info: "bg-primary-500",
  neutral: "bg-neutral-500",
};

export type TopbarProps = {
  role: Role;
  userName: string;
  onRoleChange: (role: Role) => void;
  onOpenSidebar: () => void;
};

function NotificationBell({ role }: { role: Role }) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [read, setRead] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const notifications = listNotifikasi().filter((item) =>
    role === "pengurus"
      ? item.href === "/persetujuan" || item.href === "/keuangan"
      : role === "pelaksana"
        ? item.href === "/proyek" || item.href === "/keuangan"
        : true,
  );
  const unread = read ? 0 : notifications.length;

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const onPointerDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    };

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, [open]);

  const footerHref =
    role === "pelaksana" ? "/proyek" : "/persetujuan";
  const footerLabel =
    role === "pelaksana" ? "Lihat proyek saya" : "Buka antrean persetujuan";

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="relative flex size-10 items-center justify-center rounded-full bg-neutral-50 text-primary-700 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        aria-label={`Notifikasi (${unread} belum dibaca)`}
        aria-expanded={open}
        aria-haspopup="dialog"
        title="Notifikasi"
      >
        <Bell className="size-[18px]" aria-hidden />
        {unread > 0 ? (
          <span className="absolute right-1 top-1 flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-4 tabular-nums text-neutral-0">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div
          role="dialog"
          aria-label="Daftar notifikasi"
          className="absolute right-0 top-12 z-40 w-80 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-neutral-100 bg-neutral-0 shadow-lg"
        >
          <div className="flex items-center justify-between border-b border-neutral-100 px-4 py-3">
            <div className="flex items-center gap-2">
              <p className="font-heading text-sm font-semibold text-primary-900">
                Notifikasi
              </p>
              {unread > 0 ? (
                <span className="rounded-full bg-primary-50 px-2 py-0.5 text-xs font-semibold tabular-nums text-primary-700">
                  {unread}
                </span>
              ) : null}
            </div>
            {unread > 0 ? (
              <button
                type="button"
                onClick={() => {
                  setRead(true);
                  toast("Semua notifikasi ditandai sudah dibaca.", "info");
                }}
                className="inline-flex min-h-[32px] items-center gap-1 rounded-full px-2 text-xs font-medium text-primary-700 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              >
                <CheckCheck className="size-3.5" aria-hidden />
                Tandai dibaca
              </button>
            ) : null}
          </div>

          {notifications.length === 0 ? (
            <p className="px-4 py-6 text-center text-sm text-pretty text-neutral-600">
              Tidak ada notifikasi baru saat ini.
            </p>
          ) : (
            <ul className="max-h-80 divide-y divide-neutral-100 overflow-y-auto p-1.5">
              {notifications.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="flex items-start gap-2.5 rounded-xl px-3 py-2.5 transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
                  >
                    <span
                      className={cn(
                        "mt-1.5 size-2 shrink-0 rounded-full",
                        read ? "bg-neutral-100" : toneDot[item.tone],
                      )}
                      aria-hidden
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-primary-900">
                        {item.judul}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-xs text-pretty text-neutral-600">
                        {item.deskripsi}
                      </p>
                      <p className="mt-1 text-[11px] tabular-nums text-neutral-600">
                        {item.waktu}
                      </p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}

          <div className="border-t border-neutral-100 bg-neutral-50/70 px-3 py-2">
            <Link
              href={footerHref}
              onClick={() => setOpen(false)}
              className="flex min-h-[36px] items-center justify-center gap-1.5 rounded-xl text-xs font-medium text-primary-700 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
            >
              {footerLabel}
              <ArrowUpRight className="size-3.5" aria-hidden />
            </Link>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export function Topbar({
  role,
  userName,
  onRoleChange,
  onOpenSidebar,
}: TopbarProps) {
  const { org } = useOrg();

  return (
    <header className="px-4 pt-4 sm:px-6 lg:px-7 lg:pt-5">
      <div className="flex flex-wrap items-center gap-2 rounded-[22px] border border-neutral-100 bg-neutral-0 p-2.5 shadow-sm sm:gap-3 sm:px-4">
        <button
          type="button"
          onClick={onOpenSidebar}
          className="flex size-10 shrink-0 items-center justify-center rounded-full text-primary-900 transition-colors hover:bg-neutral-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 lg:hidden"
          aria-label="Buka menu navigasi"
        >
          <MenuIcon className="size-5" aria-hidden />
        </button>

        <div className="order-last w-full sm:order-none sm:w-auto sm:flex-1">
          <TopbarSearch />
        </div>

        <div className="ml-auto flex items-center gap-2">
          <label className="block text-xs text-neutral-600">
            <span className="sr-only">Ganti role (demo)</span>
            <select
              value={role}
              onChange={(event) => onRoleChange(event.target.value as Role)}
              className="h-10 rounded-full border border-neutral-100 bg-neutral-50 px-3 text-xs font-medium text-primary-900 transition-colors hover:border-sky-200 hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              title="Role switcher (3 role demo)"
            >
              {roles.map((item) => (
                <option key={item} value={item}>
                  {roleLabel[item]}
                </option>
              ))}
            </select>
          </label>

          <NotificationBell role={role} />

          <div className="ml-1 flex items-center gap-2.5 border-l border-neutral-100 pl-2 sm:pl-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-900">
              {initials[role]}
            </span>
            <div className="hidden min-w-0 md:block">
              <p className="truncate text-sm font-medium leading-tight text-primary-900">
                {userName}
              </p>
              <p className="truncate text-xs text-neutral-600">
                {emailPrefixes[role]}@{org.domainEmail}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
