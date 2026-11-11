"use client";

import { Bell, Mail, Menu as MenuIcon } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { TopbarSearch } from "@/components/layout/topbar-search";
import { listNotifikasi } from "@/lib/notifikasi";
import { roleLabel } from "@/lib/status";
import type { Role } from "@/types/domain";

const roles: Role[] = [
  "administrator",
  "pengurus",
  "pelaksana",
  "keuangan",
  "auditor",
];

const initials: Record<Role, string> = {
  administrator: "AY",
  pengurus: "PG",
  pelaksana: "TP",
  keuangan: "SK",
  auditor: "AU",
};

const emails: Record<Role, string> = {
  administrator: "admin@gnota.or.id",
  pengurus: "pengurus@gnota.or.id",
  pelaksana: "pelaksana@gnota.or.id",
  keuangan: "keuangan@gnota.or.id",
  auditor: "auditor@gnota.or.id",
};

export type TopbarProps = {
  role: Role;
  userName: string;
  onRoleChange: (role: Role) => void;
  onOpenSidebar: () => void;
};

function NotificationBell({ role }: { role: Role }) {
  const [open, setOpen] = useState(false);
  const [read, setRead] = useState(false);
  const notifications =
    role === "auditor"
      ? []
      : listNotifikasi().filter((item) =>
          role === "pengurus"
            ? item.href === "/persetujuan" || item.href === "/keuangan"
            : role === "keuangan"
              ? item.href === "/donasi" || item.href === "/keuangan"
              : true,
        );
  const unread = read ? 0 : notifications.length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="relative flex size-10 items-center justify-center rounded-full bg-neutral-50 text-primary-700 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
        aria-label={`Notifikasi (${unread} belum dibaca)`}
        aria-expanded={open}
        title="Notifikasi"
      >
        <Bell className="size-[18px]" aria-hidden />
        {unread > 0 ? (
          <span className="absolute right-1.5 top-1.5 flex min-w-4 items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold leading-4 text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        ) : null}
      </button>

      {open ? (
        <div className="absolute right-0 top-12 z-40 w-80 max-w-[calc(100vw-2rem)] rounded-2xl border border-neutral-100 bg-neutral-0 p-3 shadow-lg">
          <div className="flex items-center justify-between px-1 pb-2">
            <p className="text-sm font-semibold text-primary-900">Notifikasi</p>
            <button
              type="button"
              onClick={() => setRead(true)}
              className="text-xs font-medium text-primary-500 hover:text-primary-700"
            >
              Tandai dibaca
            </button>
          </div>
          {notifications.length === 0 ? (
            <p className="px-1 py-4 text-sm text-neutral-600">
              Tidak ada notifikasi baru.
            </p>
          ) : (
            <ul className="max-h-80 divide-y divide-neutral-100 overflow-y-auto">
              {notifications.map((item) => (
                <li key={item.id}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-2 py-2.5 transition-colors hover:bg-neutral-50"
                  >
                    <p className="text-sm font-medium text-primary-900">
                      {item.judul}
                    </p>
                    <p className="text-xs text-neutral-600">{item.deskripsi}</p>
                    <p className="mt-1 text-[11px] text-neutral-600">
                      {item.waktu}
                    </p>
                  </Link>
                </li>
              ))}
            </ul>
          )}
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
  return (
    <header className="px-4 pt-4 sm:px-6 lg:px-7 lg:pt-5">
      <div className="flex flex-wrap items-center gap-2 rounded-[22px] bg-neutral-0 p-2.5 shadow-sm sm:gap-3 sm:px-4">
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
              className="h-10 rounded-full bg-neutral-50 px-3 text-xs font-medium text-primary-900 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
              title="Role switcher (demo)"
            >
              {roles.map((item) => (
                <option key={item} value={item}>
                  {roleLabel[item]}
                </option>
              ))}
            </select>
          </label>

          <button
            type="button"
            className="hidden size-10 items-center justify-center rounded-full bg-neutral-50 text-primary-700 transition-colors hover:bg-primary-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 sm:flex"
            aria-label="Pesan (demo)"
            title="Pesan (demo)"
          >
            <Mail className="size-[18px]" aria-hidden />
          </button>

          <NotificationBell role={role} />

          <div className="ml-1 flex items-center gap-2.5 border-l border-neutral-100 pl-2 sm:pl-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-primary-100 text-xs font-semibold text-primary-900">
              {initials[role]}
            </span>
            <div className="hidden min-w-0 md:block">
              <p className="truncate text-sm font-medium leading-tight text-primary-900">
                {userName}
              </p>
              <p className="truncate text-xs text-neutral-600">{emails[role]}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
