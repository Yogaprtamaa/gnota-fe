"use client";

export function DemoAccounts() {
  const accounts = [
    { name: "Admin", email: "admin@gnota.or.id" },
    { name: "Keuangan", email: "keuangan@gnota.or.id" },
    { name: "Pengurus", email: "pengurus@gnota.or.id" },
    { name: "Pelaksana", email: "pelaksana@gnota.or.id" },
    { name: "Auditor", email: "auditor@gnota.or.id" },
  ];

  const fillCredentials = (email: string) => {
    const emailInput = document.querySelector('input[type="email"]') as HTMLInputElement;
    const passwordInput = document.querySelector('input[type="password"]') as HTMLInputElement;
    if (emailInput) emailInput.value = email;
    if (passwordInput) passwordInput.value = "password";
    emailInput?.focus();
  };

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-neutral-700 uppercase tracking-wide">
        Demo Accounts:
      </p>
      <div className="grid grid-cols-2 gap-2">
        {accounts.slice(0, 4).map((account) => (
          <button
            key={account.email}
            type="button"
            onClick={() => fillCredentials(account.email)}
            className="text-left px-3 py-2 text-sm rounded-lg bg-neutral-50 hover:bg-primary-50 border border-neutral-200 hover:border-primary-300 transition-all duration-200"
          >
            <p className="font-medium text-neutral-900">{account.name}</p>
            <p className="text-xs text-neutral-600">{account.email.split("@")[0]}@</p>
          </button>
        ))}
      </div>
      <button
        type="button"
        onClick={() => fillCredentials(accounts[4].email)}
        className="w-full text-left px-3 py-2 text-sm rounded-lg bg-neutral-50 hover:bg-primary-50 border border-neutral-200 hover:border-primary-300 transition-all duration-200"
      >
        <p className="font-medium text-neutral-900">{accounts[4].name}</p>
        <p className="text-xs text-neutral-600">{accounts[4].email}</p>
      </button>
      <p className="text-center text-xs text-neutral-600 pt-2">
        Password: <code className="font-mono bg-neutral-100 px-2 py-0.5 rounded text-xs">password</code>
      </p>
    </div>
  );
}
