import { Bell, KeyRound, Shield, User } from 'lucide-react';
import { NavLink, Outlet } from 'react-router-dom';

const SETTINGS_NAV = [
  {
    to: '/settings/profile',
    label: 'Cập nhật hồ sơ',
    desc: 'Avatar, tên, bio, trạng thái',
    icon: User,
  },
  {
    to: '/settings/security',
    label: 'Đổi mật khẩu & Bảo mật',
    desc: 'Mật khẩu, mã PIN khóa app',
    icon: KeyRound,
  },
  {
    to: '/settings/privacy',
    label: 'Quyền riêng tư',
    desc: 'Trạng thái đã xem, hoạt động',
    icon: Shield,
  },
  {
    to: '/settings/notifications',
    label: 'Thông báo & Giao diện',
    desc: 'Dark mode, âm thanh, DND',
    icon: Bell,
  },
];

export default function SettingsPage() {
  return (
    <div className="flex-1 flex flex-col md:flex-row h-full overflow-hidden bg-slate-50 dark:bg-slate-950">
      {/* Settings Sub-navigation */}
      <aside className="w-full md:w-72 lg:w-80 border-b md:border-b-0 md:border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shrink-0 overflow-y-auto">
        <h1 className="text-lg font-bold font-display text-slate-900 dark:text-white mb-1 px-2">
          Cài đặt & Tài khoản
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4 px-2">
          Quản lý thông tin cá nhân và bảo mật đa nền tảng
        </p>

        <nav className="flex md:flex-col gap-1.5 overflow-x-auto md:overflow-visible pb-1 md:pb-0">
          {SETTINGS_NAV.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-xl transition shrink-0 md:shrink ${
                    isActive
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-300'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-semibold truncate">{item.label}</span>
                  </div>
                  <p className="text-[11px] opacity-75 truncate hidden md:block">{item.desc}</p>
                </div>
              </NavLink>
            );
          })}
        </nav>
      </aside>

      {/* Active Settings Content */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="max-w-4xl mx-auto">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
