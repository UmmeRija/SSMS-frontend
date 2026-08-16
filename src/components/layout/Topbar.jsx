import { useState } from 'react';
import { Menu, LogOut, ChevronDown } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { roleLabels } from './navConfig';
import { initials } from '../../utils/format';

export default function Topbar({ onMenuClick }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-ink-200 bg-white px-4 lg:px-6">
      <button onClick={onMenuClick} className="rounded-md p-2 text-ink-500 hover:bg-ink-100 lg:hidden">
        <Menu size={20} />
      </button>

      <div className="hidden lg:block" />

      <div className="relative">
        <button onClick={() => setMenuOpen((v) => !v)} className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-ink-50">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-100 text-sm font-semibold text-brand-700">
            {initials(user?.name)}
          </span>
          <span className="hidden text-left sm:block">
            <p className="text-sm font-medium leading-none text-ink-900">{user?.name}</p>
            <p className="text-xs leading-none text-ink-400">{roleLabels[user?.role]}</p>
          </span>
          <ChevronDown size={16} className="text-ink-400" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 mt-2 w-44 rounded-md border border-ink-200 bg-white py-1 shadow-lg" onMouseLeave={() => setMenuOpen(false)}>
            <button
              onClick={logout}
              className="flex w-full items-center gap-2 px-3 py-2 text-sm text-ink-600 hover:bg-ink-50"
            >
              <LogOut size={15} /> Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
