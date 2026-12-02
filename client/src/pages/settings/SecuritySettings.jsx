import { useState } from 'react';
import { Check, Eye, EyeOff, KeyRound, Lock, Shield } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function SecuritySettings() {
  const { user, updateProfile, changePassword, addToast, appLockPin, setAppLockPin } = useApp();

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);

  const [pinCode, setPinCode] = useState(appLockPin);

  const strength = (() => {
    let s = 0;
    if (newPassword.length >= 8) s++;
    if (/[A-Z]/.test(newPassword)) s++;
    if (/[0-9]/.test(newPassword)) s++;
    if (/[^A-Za-z0-9]/.test(newPassword)) s++;
    return s;
  })();

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (!currentPassword) {
      addToast('Vui lòng nhập mật khẩu hiện tại.', 'error');
      return;
    }
    if (newPassword.length < 6) {
      addToast('Mật khẩu mới phải có ít nhất 6 ký tự.', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      addToast('Mật khẩu xác nhận không trùng khớp.', 'error');
      return;
    }
    changePassword();
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
          Đổi mật khẩu & Bảo mật tài khoản
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Quản lý mật khẩu đăng nhập và mã PIN khóa ứng dụng.
        </p>
      </div>

      {/* Change Password Card */}
      <form
        onSubmit={handleChangePassword}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
              <KeyRound className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Đổi mật khẩu
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Cập nhật lần cuối: {user.passwordUpdatedAt}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowPasswords(!showPasswords)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-indigo-600 cursor-pointer"
          >
            {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            {showPasswords ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
          </button>
        </div>

        <div className="max-w-lg space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Mật khẩu hiện tại
            </label>
            <input
              type={showPasswords ? 'text' : 'password'}
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="Nhập mật khẩu hiện tại"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Mật khẩu mới
            </label>
            <input
              type={showPasswords ? 'text' : 'password'}
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              placeholder="Tối thiểu 8 ký tự, nên có chữ hoa & ký tự đặc biệt"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 outline-none"
            />
            {newPassword && (
              <div className="mt-2 grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((lvl) => (
                  <div
                    key={lvl}
                    className={`h-1.5 rounded-full ${
                      strength >= lvl
                        ? strength <= 1
                          ? 'bg-rose-500'
                          : strength <= 2
                          ? 'bg-amber-400'
                          : 'bg-emerald-500'
                        : 'bg-slate-200 dark:bg-slate-800'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Xác nhận mật khẩu mới
            </label>
            <input
              type={showPasswords ? 'text' : 'password'}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu mới"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 outline-none"
            />
          </div>

          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold inline-flex items-center gap-2 transition cursor-pointer"
          >
            <Check className="w-4 h-4" />
            Cập nhật mật khẩu
          </button>
        </div>
      </form>

      {/* App Lock PIN */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Lock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Khóa màn hình ứng dụng bằng mã PIN
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Bảo vệ tin nhắn của bạn khi rời khỏi máy tính hoặc cho người khác mượn điện thoại.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={user.appLockEnabled}
            aria-label="Bật khóa ứng dụng bằng mã PIN"
            onClick={() => updateProfile({ appLockEnabled: !user.appLockEnabled })}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
              user.appLockEnabled ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
                user.appLockEnabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {user.appLockEnabled && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center gap-3">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-indigo-500" />
              <label htmlFor="app-lock-pin" className="text-xs text-slate-600 dark:text-slate-300">
                Mã PIN mới:
              </label>
              <input
                id="app-lock-pin"
                type="password"
                inputMode="numeric"
                autoComplete="new-password"
                maxLength={4}
                value={pinCode}
                onChange={(e) => setPinCode(e.target.value.replace(/\D/g, ''))}
                className="w-24 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm font-mono text-center tracking-widest"
              />
            </div>
            <button
              type="button"
              disabled={pinCode.length !== 4 || pinCode === appLockPin}
              onClick={() => {
                setAppLockPin(pinCode);
                addToast('Đã cập nhật mã PIN khóa ứng dụng.', 'success');
              }}
              className="self-start sm:self-auto px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 dark:disabled:bg-slate-700 disabled:text-slate-500 text-white text-xs font-semibold disabled:cursor-not-allowed"
            >
              Lưu mã PIN
            </button>
            <span className="text-[11px] text-slate-400">Mã PIN gồm 4 chữ số.</span>
          </div>
        )}
      </div>
    </div>
  );
}
