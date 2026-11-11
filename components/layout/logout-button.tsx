"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/layout/auth-context";

export function LogoutButton() {
  const router = useRouter();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  return (
    <button
      type="button"
      onClick={handleLogout}
      className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] font-medium text-neutral-600 transition-colors hover:bg-neutral-50 hover:text-primary-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400 w-full"
    >
      <LogOut className="size-5 shrink-0" strokeWidth={1.9} aria-hidden />
      Keluar
    </button>
  );
}
