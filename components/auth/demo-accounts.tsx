"use client";

import { useOrg } from "@/components/layout/org-context";

export function DemoAccounts() {
  const { org } = useOrg();
  const accounts = [
    { name: "Administrator", email: `admin@${org.domainEmail}` },
    { name: "Pengurus", email: `pengurus@${org.domainEmail}` },
    { name: "Tim Pelaksana", email: `pelaksana@${org.domainEmail}` },
  ];

  const fillCredentials = (email: string) => {
    const emailInput = document.querySelector(
      'input[type="email"]',
    ) as HTMLInputElement;
    const passwordInput = document.querySelector(
      'input[type="password"]',
    ) as HTMLInputElement;
    if (emailInput) emailInput.value = email;
    if (passwordInput) passwordInput.value = "password";
    emailInput?.focus();
  };

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-600">
        Akun Demo (3 Role):
      </p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        {accounts.map((account) => (
          <button
            key={account.email}
            type="button"
            onClick={() => fillCredentials(account.email)}
            className="rounded-lg border border-neutral-100 bg-neutral-50 px-3 py-2 text-left text-sm transition-all duration-200 hover:border-primary-500 hover:bg-primary-50"
          >
            <p className="font-medium text-primary-900">{account.name}</p>
            <p className="truncate text-xs text-neutral-600">{account.email}</p>
          </button>
        ))}
      </div>
      <p className="pt-2 text-center text-xs text-neutral-600">
        Kata sandi:{" "}
        <code className="rounded bg-neutral-100 px-2 py-0.5 font-mono text-xs">
          password
        </code>
      </p>
    </div>
  );
}
