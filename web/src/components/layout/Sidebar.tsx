import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/cn';

const navItems = [
  { to: '/dashboard', label: 'Dashboard' },
  { to: '/clients', label: 'Clients' },
  { to: '/projects', label: 'Projects' },
  { to: '/invoices', label: 'Invoices' },
];

export function Sidebar() {
  return (
    <aside className="hidden w-56 flex-col border-r border-slate-200 bg-white px-4 py-6 sm:flex">
      <span className="px-2 text-lg font-semibold text-slate-900">StudioDesk</span>
      <nav className="mt-8 flex flex-col gap-1">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              cn(
                'rounded-md px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100',
                isActive && 'bg-slate-100 text-slate-900',
              )
            }
          >
            {item.label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
