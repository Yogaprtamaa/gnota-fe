"use client";

import {
  ClipboardCheck,
  FileBarChart,
  FolderKanban,
  HandCoins,
  HeartHandshake,
  LayoutDashboard,
  Plus,
  ScrollText,
  ShieldCheck,
  Users,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import { LogoutButton } from "@/components/layout/logout-button";
import { useOrg } from "@/components/layout/org-context";
import { listApprovalMenunggu } from "@/mocks/approval-store";
import { listDonasi } from "@/mocks/donasi-store";
import { listRealisasi } from "@/mocks/realisasi-store";
import { cn } from "@/lib/utils";
import type { Role } from "@/types/domain";

type NavItem = {
  label: string;
  href: string;
  icon: LucideIcon;
  roles: Role[];
  badge?: number;
};

const ALL: Role[] = ["administrator", "pengurus", "pelaksana"];
const MANAGEMENT: Role[] = ["administrator", "pengurus"];

export type SidebarProps = {
  role: Role;
  activePath: string;
  onNavigate?: () => void;
  className?: string;
};

export function Sidebar({
  role,
  activePath,
  onNavigate,
  className,
}: SidebarProps) {
  const { org } = useOrg();
  const pendingDonasi = listDonasi().filter(
    (item) => item.status === "tercatat",
  ).length;
  const pendingApproval = listApprovalMenunggu().length;
  const pendingRealisasi = listRealisasi().filter(
    (item) => item.status === "diusulkan",
  ).length;

  const navItems: NavItem[] = [
    {
      label: "Dashboard",
      href: "/dashboard",
      icon: LayoutDashboard,
      roles: ALL,
    },
    { label: "Proyek", href: "/proyek", icon: FolderKanban, roles: ALL },
    {
      label: "Persetujuan",
      href: "/persetujuan",
      icon: ClipboardCheck,
      roles: MANAGEMENT,
      badge: pendingApproval,
    },
    {
      label: "Donasi",
      href: "/donasi",
      icon: HandCoins,
      roles: MANAGEMENT,
      badge: pendingDonasi,
    },
    { label: "Donatur", href: "/donatur", icon: Users, roles: MANAGEMENT },
    {
      label: "Catatan Keuangan",
      href: "/keuangan",
      icon: Wallet,
      roles: MANAGEMENT,
      badge: pendingRealisasi,
    },
    {
      label: "Relawan",
      href: "/relawan",
      icon: HeartHandshake,
      roles: ALL,
    },
    {
      label: "Laporan",
      href: "/laporan",
      icon: FileBarChart,
      roles: ALL,
    },
    {
      label: "Riwayat Aktivitas",
      href: "/audit",
      icon: ScrollText,
      roles: MANAGEMENT,
    },
    {
      label: "Pengguna & Yayasan",
      href: "/pengguna",
      icon: ShieldCheck,
      roles: ["administrator"],
    },
  ];

  const items = navItems.filter((item) => item.roles.includes(role));

  const quickAction =
    role === "pengurus"
      ? {
          href: "/persetujuan",
          label: "Buka persetujuan",
          hint: "Tinjau proposal proyek, alokasi dana, dan realisasi.",
        }
      : role === "pelaksana"
        ? {
            href: "/proyek/baru",
            label: "Ajukan proyek & RAB",
            hint: "Buat proposal, susun RAB, dan usulkan penugasan dana.",
          }
        : {
            href: "/donasi/baru",
            label: "Catat donasi",
            hint: "Catat penerimaan dana masuk untuk yayasan.",
          };

  return (
    <aside
      className={cn(
        "flex h-full w-64 flex-col bg-neutral-0",
        className,
      )}
    >
      <div className="flex items-center gap-3 px-7 pb-6 pt-8">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-700 text-xs font-bold tracking-wide text-accent-400">
          {org.singkatan.slice(0, 3).toUpperCase()}
        </span>
        <div className="min-w-0">
          <p className="truncate font-heading text-lg font-semibold leading-tight text-primary-900">
            {org.nama}
          </p>
          <p className="truncate text-xs text-neutral-600">{org.tagline}</p>
        </div>
      </div>

      <nav
        aria-label="Navigasi utama"
        className="flex min-h-0 flex-1 flex-col overflow-y-auto px-4 pb-2"
      >
        <p className="px-3 pb-3 text-xs font-semibold uppercase tracking-[0.14em] text-neutral-600">
          Menu
        </p>
        <ul className="space-y-0.5">
          {items.map((item) => {
            const active =
              activePath === item.href ||
              activePath.startsWith(`${item.href}/`);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={onNavigate}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400",
                    active
                      ? "bg-primary-50 font-semibold text-primary-900 before:absolute before:-left-4 before:top-1/2 before:h-6 before:w-1 before:-translate-y-1/2 before:rounded-full before:bg-accent-400"
                      : "font-medium text-neutral-600 hover:bg-neutral-50 hover:text-primary-900",
                  )}
                >
                  <Icon
                    className={cn(
                      "size-5 shrink-0",
                      active ? "text-primary-700" : "text-neutral-600",
                    )}
                    strokeWidth={active ? 2.2 : 1.9}
                    aria-hidden
                  />
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge && item.badge > 0 ? (
                    <span className="rounded-md bg-accent-400/25 px-2 py-0.5 text-xs font-semibold tabular-nums text-primary-900">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>

        <p className="px-3 pb-3 pt-6 text-xs font-semibold uppercase tracking-[0.14em] text-neutral-600">
          Umum
        </p>
        <ul className="space-y-0.5">
          <li>
            <LogoutButton />
          </li>
        </ul>
      </nav>

      <div className="p-4">
        <div className="relative overflow-hidden rounded-[22px] bg-primary-900 p-5">
          <span
            className="pointer-events-none absolute -right-10 -top-14 size-36 rounded-full border border-sky-400/20"
            aria-hidden
          />
          <span
            className="pointer-events-none absolute -bottom-16 -left-8 size-32 rounded-full border border-sky-400/10"
            aria-hidden
          />
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent-400">
            Aksi cepat
          </p>
          <p className="mt-2 font-heading text-base font-semibold leading-snug text-neutral-0">
            {quickAction.label}
          </p>
          <p className="mt-1 text-xs leading-relaxed text-sky-100">
            {quickAction.hint}
          </p>
          <Link
            href={quickAction.href}
            onClick={onNavigate}
            className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-neutral-0 text-sm font-semibold text-primary-900 transition-colors hover:bg-sky-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400"
          >
            <Plus className="size-4" aria-hidden />
            {quickAction.label}
          </Link>
        </div>
      </div>
    </aside>
  );
}
