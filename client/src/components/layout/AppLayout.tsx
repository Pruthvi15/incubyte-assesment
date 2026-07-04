import { NavLink, Outlet } from 'react-router-dom';
import { cn } from '../../lib/cn';

const navItems = [
  { to: '/', label: 'Home', end: true },
  { to: '/salaries', label: 'Salaries' },
  { to: '/insights', label: 'Insights' },
];

/**
 * App shell: top navigation + routed content outlet. Shared by every page.
 */
export function AppLayout() {
  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-neutral-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <span className="text-lg font-bold text-primary-600">EMS</span>
          <nav className="flex gap-1">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  cn(
                    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-primary-50 text-primary-700'
                      : 'text-neutral-600 hover:bg-neutral-100',
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-6 py-8">
        <Outlet />
      </main>
    </div>
  );
}
