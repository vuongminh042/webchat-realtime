import { Moon, Sun } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import ProfileSettings from '../settings/ProfileSettings';

export default function AdminSettingsPage() {
  const { darkMode, setDarkMode, user } = useApp();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Cài đặt quản trị</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Chỉnh sửa hồ sơ quản trị và tùy chỉnh giao diện.
        </p>
      </div>

      <ProfileSettings />

      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <h2 className="font-semibold">Tài khoản quản trị</h2>
        <dl className="mt-4 divide-y divide-slate-100 text-sm dark:divide-slate-800">
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-slate-500 dark:text-slate-400">Thông tin đăng nhập</dt>
            <dd className="font-medium">{user.email || user.phone}</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-slate-500 dark:text-slate-400">Vai trò</dt>
            <dd className="font-medium">Quản trị viên hệ thống</dd>
          </div>
          <div className="flex items-center justify-between gap-4 py-3">
            <dt className="text-slate-500 dark:text-slate-400">Đăng ký tài khoản</dt>
            <dd className="font-medium text-emerald-600 dark:text-emerald-400">Đang mở</dd>
          </div>
        </dl>
      </section>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
        <h2 className="font-semibold">Giao diện quản trị</h2>
        <p className="mt-1 text-xs text-slate-400">Tùy chọn giao diện được lưu trên trình duyệt này.</p>
        <div className="mt-4 flex gap-2">
          <button
            type="button"
            onClick={() => setDarkMode(false)}
            aria-pressed={!darkMode}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
              !darkMode
                ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300'
                : 'border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            <Sun className="h-4 w-4" /> Sáng
          </button>
          <button
            type="button"
            onClick={() => setDarkMode(true)}
            aria-pressed={darkMode}
            className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
              darkMode
                ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300'
                : 'border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-300'
            }`}
          >
            <Moon className="h-4 w-4" /> Tối
          </button>
        </div>
      </section>
    </div>
  );
}
