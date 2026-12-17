"use client";

import { useRouter } from "next/navigation";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "@/components/layout/auth-context";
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
};

export function AppShell({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  return (
    <RoleProvider
      key={user?.role ?? "guest"}
      initialRole={user?.role ?? "administrator"}
    >
      <Suspense fallback={null}>
        <Shell>{children}</Shell>
      </Suspense>
    </RoleProvider>
  );
}

function Shell({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { role, setRole } = useRole();
  const { user, isLoading } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!isLoading && !user) {
      router.push("/login");
    }
  }, [user, isLoading, router]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  // Show nothing while loading or if not authenticated
  if (isLoading || !user) {
    return null;
  }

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
