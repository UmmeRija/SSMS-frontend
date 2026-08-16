import { NavLink } from 'react-router-dom';
import { Building } from 'lucide-react';
import clsx from 'clsx';
import { navByRole } from './navConfig';

export default function Sidebar({ role, open, onNavigate }) {
  const items = navByRole[role] || [];

  return (
    <aside
      className={clsx(
        'fixed inset-y-0 left-0 z-40 w-64 shrink-0 border-r border-ink-200 bg-white transition-transform lg:static lg:translate-x-0',
        open ? 'translate-x-0' : '-translate-x-full'
      )}
    >
      <div className="flex h-16 items-center gap-2 border-b border-ink-100 px-5">
        <div className="flex h-8 w-8 items-center justify-center rounded-md bg-brand-600 text-white">
          <Building size={16} />
        </div>
        <div>
          <p className="text-sm font-semibold leading-none text-ink-900">SmartSociety</p>
          <p className="text-xs leading-none text-ink-400">Clifton Heights</p>
        </div>
      </div>

      <nav className="flex flex-col gap-0.5 p-3">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onNavigate}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-2.5 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-600 hover:bg-ink-50'
              )
            }
          >
            <Icon size={17} />
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
