// components/ui/Header.tsx
import Link from 'next/link';

interface HeaderProps {
  userName: string;
  userRole: 'Administrator' | 'Pengurus' | 'Keuangan' | 'Tim Pelaksana' | 'Auditor';
  activeRoute?: string;
}

export function Header({ userName, userRole, activeRoute = '/dashboard' }: HeaderProps) {
  const navItems = [
    { label: 'Dashboard', href: '/dashboard', roles: ['Administrator', 'Pengurus', 'Keuangan', 'Tim Pelaksana', 'Auditor'] },
    { label: 'Donasi', href: '/donations', roles: ['Keuangan', 'Pengurus', 'Auditor', 'Administrator'] },
    { label: 'Proyek', href: '/projects', roles: ['Administrator', 'Pengurus', 'Keuangan', 'Tim Pelaksana', 'Auditor'] },
    { label: 'Persetujuan', href: '/approvals', roles: ['Pengurus'] },
    { label: 'Volunteer', href: '/volunteers', roles: ['Administrator', 'Pengurus', 'Tim Pelaksana'] },
  ];

  return (
    <header className="bg-[var(--color-primary-700,#184c84)] text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo & Name */}
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-[var(--color-accent-400,#f8c040)] rounded text-[var(--color-primary-900,#104470)] font-extrabold flex items-center justify-center text-sm tracking-wider">
            OTA
          </div>
          <span className="font-heading text-lg font-bold tracking-tight text-white">
            GN-OTA <span className="text-xs font-normal text-sky-200">| Sistem Internal</span>
          </span>
        </div>

        {/* Primary Navigation */}
        <nav className="hidden md:flex space-x-1" aria-label="Navigasi Utama">
          {navItems
            .filter((item) => item.roles.includes(userRole))
            .map((item) => {
              const isActive = activeRoute === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'text-[var(--color-accent-400,#f8c040)] border-b-2 border-[var(--color-accent-400,#f8c040)] font-semibold'
                      : 'text-white hover:bg-[var(--color-primary-500,#286caf)] hover:text-white'
                  } focus:outline-none focus:ring-2 focus:ring-[var(--color-sky-400,#5fb2e4)] focus:ring-offset-2`}
                >
                  {item.label}
                </Link>
              );
            })}
        </nav>

        {/* User Info & Role Badge */}
        <div className="flex items-center space-x-3">
          <div className="text-right hidden sm:block">
            <div className="text-sm font-medium text-white">{userName}</div>
            <div className="text-xs text-sky-200">{userRole}</div>
          </div>
          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-[var(--color-sky-100,#dff0fa)] text-[var(--color-primary-900,#104470)]">
            {userRole}
          </span>
        </div>
      </div>
    </header>
  );
}