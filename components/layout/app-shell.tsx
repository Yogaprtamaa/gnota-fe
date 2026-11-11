"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import {
  RoleProvider,
  useRole,
} from "@/components/layout/role-context";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import type { Role } from "@/types/domain";

const demoUsers: Record<Role, string> = {
  administrator: "Admin Yayasan",
  pengurus: "Pengurus",
  pelaksana: "Tim Pelaksana",
  keuangan: "Staf Keuangan",
  auditor: "Auditor Eksternal",
};

export function AppShell({ children }: { children: ReactNode }) {
  return (
    <RoleProvider>
      <Shell>{children}</Shell>
    </RoleProvider>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { role, setRole } = useRole();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  return (
    <div className="min-h-screen bg-neutral-0">
      <div className="flex min-h-screen w-full">
        <Sidebar
          role={role}
          activePath={pathname}
          className="hidden shrink-0 border-r border-neutral-100 lg:flex"
        />

        <div className="flex min-w-0 flex-1 flex-col bg-neutral-50">
          <Topbar
            role={role}
            userName={demoUsers[role]}
            onRoleChange={setRole}
            onOpenSidebar={() => setMobileOpen(true)}
          />

          <main className="flex-1 px-4 pb-8 pt-4 sm:px-6 lg:px-7">
            {children}
          </main>
        </div>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-primary-900/40"
            onClick={() => setMobileOpen(false)}
            aria-label="Tutup menu navigasi"
          />
          <div className="absolute inset-y-0 left-0">
            <Sidebar
              role={role}
              activePath={pathname}
              onNavigate={() => setMobileOpen(false)}
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
