import { BarChart3, LayoutDashboard, Moon, Settings, ShieldCheck, Sun, Users } from 'lucide-react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { INITIAL_ADMIN_USERS } from '../../data/adminData';
import { useApp } from '../../context/AppContext';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Tài khoản người dùng', icon: Users },
  { to: '/admin/settings', label: 'Cài đặt', icon: Settings },
];

export default function AdminShell() {
  const { darkMode, setDarkMode } = useApp();
  const [users, setUsers] = useState(INITIAL_ADMIN_USERS);
  const location = useLocation();
  const currentPage = ADMIN_NAV.find((item) => location.pathname === item.to);
  const pageTitle = currentPage?.label || 'Dashboard';

  const renderNavigation = (mobile = false) => (
    <nav className={mobile ? 'grid grid-cols-3 gap-2' : 'space-y-1.5'}>
      {ADMIN_NAV.map((item) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `${mobile ? 'flex flex-col items-center gap-1 px-2 py-2 text-[11px]' : 'flex items-center gap-3 px-3 py-3 text-sm'} rounded-xl font-semibold transition ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-600/20'
                  : 'text-slate-500 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white'
              }`
            }
          >
            <Icon className="h-4 w-4 shrink-0" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-white md:flex">
      <aside className="hidden w-64 shrink-0 flex-col border-r border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 md:flex">
        <div className="mb-9 flex items-center gap-3 px-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <p className="font-bold">PulseChat</p>
            <p className="text-xs text-slate-400">Khu vực quản trị</p>
          </div>
        </div>

        <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-400">
          Quản lý
        </p>
        {renderNavigation()}

        <div className="mt-auto border-t border-slate-100 pt-4 dark:border-slate-800">
          <NavLink
            to="/chats"
            className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-500 transition hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
          >
            <BarChart3 className="h-4 w-4" />
            Quay về PulseChat
          </NavLink>
        </div>
      </aside>

      <div className="flex min-h-screen min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-7 dark:border-slate-800 dark:bg-slate-900/90">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white md:hidden">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-sm font-bold">{pageTitle}</p>
              <p className="hidden text-xs text-slate-400 sm:block">Quản trị PulseChat</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="hidden rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 sm:inline-flex dark:bg-emerald-950/50 dark:text-emerald-300">
              Demo
            </span>
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              aria-label={darkMode ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 pb-24 sm:p-6 md:pb-6 lg:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet context={{ users, setUsers }} />
          </div>
        </main>

        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 md:hidden">
          {renderNavigation(true)}
        </div>
      </div>
    </div>
  );
}
