import { Bell, Check, Globe, Moon, Sun } from 'lucide-react';
import { useState } from 'react';
import { useApp } from '../../context/AppContext';

function SettingSwitch({ label, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-4">
      <div>
        <p className="text-sm font-semibold">{label}</p>
        <p className="mt-1 text-xs text-slate-400">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors ${
          checked ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${checked ? 'translate-x-5' : 'translate-x-0'}`} />
      </button>
    </div>
  );
}

export default function AdminSettingsPage() {
  const { darkMode, setDarkMode, addToast } = useApp();
  const [settings, setSettings] = useState({
    appName: 'PulseChat',
    supportEmail: 'support@pulsechat.vn',
    allowRegistration: true,
    adminNotifications: true,
  });

  const updateSetting = (key, value) => {
    setSettings((current) => ({ ...current, [key]: value }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    addToast('Đã lưu cài đặt quản trị.', 'success');
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Cài đặt quản trị</h1>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          Cấu hình cơ bản cho giao diện demo PulseChat.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <div className="mb-4 flex items-center gap-2">
            <Globe className="h-4 w-4 text-indigo-500" />
            <h2 className="font-semibold">Thông tin hệ thống</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Tên ứng dụng</span>
              <input
                value={settings.appName}
                onChange={(event) => updateSetting('appName', event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </label>
            <label className="block">
              <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Email hỗ trợ</span>
              <input
                type="email"
                value={settings.supportEmail}
                onChange={(event) => updateSetting('supportEmail', event.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
              />
            </label>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white px-5 dark:border-slate-800 dark:bg-slate-900 sm:px-6">
          <div className="flex items-center gap-2 border-b border-slate-100 py-4 dark:border-slate-800">
            <Bell className="h-4 w-4 text-indigo-500" />
            <h2 className="font-semibold">Tùy chọn</h2>
          </div>
          <SettingSwitch
            label="Cho phép đăng ký tài khoản"
            description="Cho phép người dùng mới tạo tài khoản PulseChat."
            checked={settings.allowRegistration}
            onChange={(value) => updateSetting('allowRegistration', value)}
          />
          <div className="border-t border-slate-100 dark:border-slate-800">
            <SettingSwitch
              label="Thông báo quản trị"
              description="Nhận thông báo khi có tài khoản mới cần xử lý."
              checked={settings.adminNotifications}
              onChange={(value) => updateSetting('adminNotifications', value)}
            />
          </div>
        </section>

        <section className="flex flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:p-6">
          <div>
            <h2 className="text-sm font-semibold">Giao diện quản trị</h2>
            <p className="mt-1 text-xs text-slate-400">Đổi giữa giao diện sáng và tối.</p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setDarkMode(false)}
              aria-pressed={!darkMode}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                !darkMode ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300' : 'border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <Sun className="h-4 w-4" /> Sáng
            </button>
            <button
              type="button"
              onClick={() => setDarkMode(true)}
              aria-pressed={darkMode}
              className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold ${
                darkMode ? 'border-indigo-500 bg-indigo-50 text-indigo-700 dark:bg-indigo-950/40 dark:text-indigo-300' : 'border-slate-200 text-slate-500 dark:border-slate-700 dark:text-slate-300'
              }`}
            >
              <Moon className="h-4 w-4" /> Tối
            </button>
          </div>
        </section>

        <div className="flex justify-end">
          <button type="submit" className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
            <Check className="h-4 w-4" /> Lưu cài đặt
          </button>
        </div>
      </form>
    </div>
  );
}
