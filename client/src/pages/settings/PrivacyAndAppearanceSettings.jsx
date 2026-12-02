import { Bell, Eye, Moon, Palette, Sun, Users, Volume2 } from 'lucide-react';
import { useApp } from '../../context/AppContext';

function ToggleRow({ title, description, checked, onChange }) {
  return (
    <div className="flex items-center justify-between gap-4 py-3.5">
      <div>
        <p className="text-sm font-medium text-slate-900 dark:text-white">{title}</p>
        {description && (
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{description}</p>
        )}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={title}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors ${
          checked ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition ${
            checked ? 'translate-x-5' : 'translate-x-0'
          }`}
        />
      </button>
    </div>
  );
}

export function PrivacySettings() {
  const { preferences, setPreferences, addToast } = useApp();

  const updatePref = (key, value) => {
    setPreferences((prev) => ({ ...prev, [key]: value }));
    addToast('Đã lưu cài đặt quyền riêng tư.', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
          Quyền riêng tư
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Kiểm soát ai có thể xem trạng thái hoạt động, nhắn tin và mời bạn vào nhóm.
        </p>
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 divide-y divide-slate-100 dark:divide-slate-800">
        <ToggleRow
          title="Hiển thị trạng thái Đã xem (Read Receipts)"
          description="Khi tắt, bạn cũng sẽ không thấy trạng thái đã xem của người khác."
          checked={preferences.readReceipts}
          onChange={(val) => updatePref('readReceipts', val)}
        />
        <ToggleRow
          title="Hiển thị lần hoạt động cuối (Last Seen)"
          description="Cho phép bạn bè thấy thời điểm bạn trực tuyến gần nhất."
          checked={preferences.showLastSeen}
          onChange={(val) => updatePref('showLastSeen', val)}
        />

        <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white flex items-center gap-2">
              <Eye className="w-4 h-4 text-indigo-500" />
              Ai có thể nhắn tin cho bạn
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Hạn chế tin nhắn từ người lạ chưa kết bạn.
            </p>
          </div>
          <select
            value={preferences.whoCanMessage}
            onChange={(e) => updatePref('whoCanMessage', e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none"
          >
            <option value="everyone">Mọi người</option>
            <option value="friends">Chỉ bạn bè</option>
          </select>
        </div>

        <div className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white flex items-center gap-2">
              <Users className="w-4 h-4 text-indigo-500" />
              Ai có thể thêm bạn vào nhóm
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Giới hạn lời mời tham gia nhóm từ người bạn chưa kết bạn.
            </p>
          </div>
          <select
            value={preferences.whoCanAddGroup}
            onChange={(e) => updatePref('whoCanAddGroup', e.target.value)}
            className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-xs font-semibold text-slate-800 dark:text-slate-200 outline-none"
          >
            <option value="everyone">Mọi người</option>
            <option value="friends">Chỉ bạn bè</option>
          </select>
        </div>
      </div>

    </div>
  );
}

export function NotificationAndAppearanceSettings() {
  const { darkMode, setDarkMode, preferences, setPreferences, addToast } = useApp();

  const updatePref = (key, value) => {
    setPreferences((prev) => ({ ...prev, [key]: value }));
    addToast('Đã cập nhật tùy chọn giao diện & thông báo.', 'success');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
          Thông báo & Giao diện
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Tùy chỉnh chế độ Sáng/Tối, âm thanh tin nhắn và khung giờ Không làm phiền.
        </p>
      </div>

      {/* Theme */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-indigo-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Giao diện hiển thị
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setDarkMode(false)}
            className={`p-4 rounded-xl border-2 text-left transition cursor-pointer ${
              !darkMode
                ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30'
                : 'border-slate-200 dark:border-slate-700'
            }`}
          >
            <Sun className="w-5 h-5 text-amber-500 mb-2" />
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Chế độ Sáng (Light)</p>
            <p className="text-xs text-slate-500">Sạch sẽ, dễ đọc ban ngày</p>
          </button>
          <button
            type="button"
            onClick={() => setDarkMode(true)}
            className={`p-4 rounded-xl border-2 text-left transition cursor-pointer ${
              darkMode
                ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30'
                : 'border-slate-200 dark:border-slate-700'
            }`}
          >
            <Moon className="w-5 h-5 text-indigo-400 mb-2" />
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Chế độ Tối (Dark)</p>
            <p className="text-xs text-slate-500">Dịu mắt khi nhắn tin ban đêm</p>
          </button>
        </div>
      </div>

      {/* Notifications */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 divide-y divide-slate-100 dark:divide-slate-800">
        <div className="pb-3 flex items-center gap-2">
          <Bell className="w-4 h-4 text-indigo-500" />
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Thông báo Web & Mobile Push
          </h3>
        </div>
        <ToggleRow
          title="Thông báo đẩy trên trình duyệt (Web Push)"
          description="Hiển thị thông báo ngay cả khi bạn đang mở tab khác."
          checked={preferences.desktopNotifications}
          onChange={(v) => updatePref('desktopNotifications', v)}
        />
        <ToggleRow
          title="Âm thanh khi có tin nhắn mới"
          description="Phát âm báo nhẹ khi nhận tin nhắn đến."
          checked={preferences.soundEnabled}
          onChange={(v) => updatePref('soundEnabled', v)}
        />
        <ToggleRow
          title="Ẩn nội dung tin nhắn trên màn hình khóa"
          description="Chỉ hiển thị 'Bạn có tin nhắn mới' để đảm bảo riêng tư."
          checked={preferences.hideLockPreview}
          onChange={(v) => updatePref('hideLockPreview', v)}
        />
        <ToggleRow
          title="Không làm phiền (Do Not Disturb)"
          description={`Tự động tắt chuông thông báo từ ${preferences.dndStart} đến ${preferences.dndEnd}.`}
          checked={preferences.dndEnabled}
          onChange={(v) => updatePref('dndEnabled', v)}
        />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3.5">
          <div>
            <p className="text-sm font-medium text-slate-900 dark:text-white">Khung giờ yên lặng</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Chọn thời gian áp dụng chế độ Không làm phiền.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">Từ</span>
              <input
                type="time"
                aria-label="Giờ bắt đầu không làm phiền"
                value={preferences.dndStart}
                onChange={(e) => updatePref('dndStart', e.target.value)}
                className="bg-transparent text-xs text-slate-800 dark:text-slate-200 outline-none"
              />
            </label>
            <label className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-3 py-2">
              <span className="text-[11px] text-slate-500 dark:text-slate-400">Đến</span>
              <input
                type="time"
                aria-label="Giờ kết thúc không làm phiền"
                value={preferences.dndEnd}
                onChange={(e) => updatePref('dndEnd', e.target.value)}
                className="bg-transparent text-xs text-slate-800 dark:text-slate-200 outline-none"
              />
            </label>
          </div>
        </div>
        <ToggleRow
          title="Nhấn Enter để gửi tin nhắn"
          description="Dùng Shift + Enter để xuống dòng."
          checked={preferences.enterToSend}
          onChange={(v) => updatePref('enterToSend', v)}
        />
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-400">
        <Volume2 className="w-4 h-4" />
        <span>Cài đặt thông báo được đồng bộ theo tài khoản của bạn.</span>
      </div>
    </div>
  );
}
