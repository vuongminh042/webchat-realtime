import { useRef, useState } from 'react';
import { Camera, Check, Smile, Sparkles, UserCheck } from 'lucide-react';
import Avatar from '../../components/common/Avatar';
import { useApp } from '../../context/AppContext';
import { getIdentifierError } from '../../lib/authValidation';

const PRESENCE_OPTIONS = [
  { value: 'online', label: 'Đang hoạt động', dot: 'bg-emerald-500' },
  { value: 'busy', label: 'Đang bận', dot: 'bg-rose-500' },
  { value: 'away', label: 'Tạm vắng', dot: 'bg-amber-400' },
];

function normalizeLoginIdentifier(value) {
  const identifier = value.trim();
  return identifier.includes('@')
    ? identifier.toLowerCase()
    : identifier.replace(/[().\s-]/g, '');
}

export default function ProfileSettings() {
  const { user, updateProfile, addToast } = useApp();
  const fileInputRef = useRef(null);

  const [displayName, setDisplayName] = useState(user.displayName);
  const [bio, setBio] = useState(user.bio);
  const [avatar, setAvatar] = useState(user.avatar);
  const [statusEmoji, setStatusEmoji] = useState(user.statusEmoji);
  const [statusText, setStatusText] = useState(user.statusText);
  const [presence, setPresence] = useState(user.presence);
  const [loginIdentifier, setLoginIdentifier] = useState(user.email || user.phone || '');
  const [identifierTouched, setIdentifierTouched] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [currentPasswordTouched, setCurrentPasswordTouched] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const currentLoginIdentifier = user.email || user.phone || '';
  const identifierChanged =
    normalizeLoginIdentifier(loginIdentifier) !== normalizeLoginIdentifier(currentLoginIdentifier);
  const identifierError = identifierTouched ? getIdentifierError(loginIdentifier) : '';
  const currentPasswordError = currentPasswordTouched && identifierChanged && !currentPassword;

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1_400_000) {
      addToast('Ảnh đại diện không được lớn hơn 1.4 MB.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAvatar(reader.result);
      addToast('Đã tải ảnh đại diện mới! Nhấn Lưu thay đổi để áp dụng.', 'info');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (isSaving) return;
    if (!displayName.trim()) {
      addToast('Tên hiển thị không được để trống.', 'error');
      return;
    }

    const validationError = getIdentifierError(loginIdentifier);
    if (validationError) {
      setIdentifierTouched(true);
      addToast(validationError, 'error');
      return;
    }

    if (identifierChanged && !currentPassword) {
      setCurrentPasswordTouched(true);
      addToast('Nhập mật khẩu hiện tại để xác nhận đổi thông tin đăng nhập.', 'error');
      return;
    }

    const updates = {
      fullName: displayName.trim(),
      bio: bio.trim(),
      avatar,
      statusEmoji,
      statusText: statusText.trim(),
      presence,
      ...(identifierChanged
        ? { loginIdentifier: loginIdentifier.trim(), currentPassword }
        : {}),
    };

    setIsSaving(true);
    try {
      const saved = await updateProfile(updates);
      if (saved && identifierChanged) {
        setCurrentPassword('');
        setCurrentPasswordTouched(false);
      }
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
          Cập nhật hồ sơ cá nhân
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Cập nhật thông tin cá nhân và trạng thái hiển thị của tài khoản.
        </p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Form Area */}
        <form onSubmit={handleSave} className="xl:col-span-2 space-y-6">
          {/* Avatar Selection */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
              Ảnh đại diện (Avatar)
            </h3>
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <div className="relative inline-block self-start">
                <Avatar src={avatar} name={displayName} size="2xl" presence={presence} />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center shadow-md border-2 border-white dark:border-slate-900 cursor-pointer transition"
                  title="Tải ảnh lên"
                >
                  <Camera className="w-4 h-4" />
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </div>

              <div className="flex-1 space-y-3">
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="px-3.5 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 text-xs font-semibold hover:bg-indigo-100 dark:hover:bg-indigo-900/60 transition cursor-pointer"
                  >
                    Tải ảnh từ thiết bị
                  </button>
                  <button
                    type="button"
                    onClick={() => setAvatar('')}
                    className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-800 transition cursor-pointer"
                  >
                    Dùng chữ cái tên
                  </button>
                </div>

              </div>
            </div>
          </div>

          {/* Basic Info */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Thông tin cơ bản
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Tên hiển thị
                </label>
                <input
                  type="text"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={80}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  ID tài khoản
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                    @
                  </span>
                  <input
                    type="text"
                    value={user.username}
                    readOnly
                    className="w-full pl-8 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 outline-none"
                  />
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Giới thiệu bản thân (Bio)
                </label>
                <span className="text-[11px] text-slate-400">{bio.length}/160</span>
              </div>
              <textarea
                rows={3}
                maxLength={160}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Viết vài dòng mô tả về công việc hoặc sở thích của bạn..."
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 outline-none resize-none"
              />
            </div>

            <div>
              <div>
                <label htmlFor="profile-login-identifier" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email hoặc số điện thoại đăng nhập
                </label>
                <input
                  id="profile-login-identifier"
                  type="text"
                  autoComplete="username"
                  autoCapitalize="none"
                  spellCheck="false"
                  maxLength={254}
                  value={loginIdentifier}
                  onChange={(event) => setLoginIdentifier(event.target.value)}
                  onBlur={() => setIdentifierTouched(true)}
                  aria-invalid={Boolean(identifierError)}
                  aria-describedby={identifierError ? 'profile-login-identifier-error' : 'profile-login-identifier-help'}
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white outline-none ${
                    identifierError
                      ? 'border-rose-500 focus:border-rose-500'
                      : 'border-slate-200 focus:border-indigo-500 dark:border-slate-700'
                  }`}
                />
                {identifierError ? (
                  <p id="profile-login-identifier-error" role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                    {identifierError}
                  </p>
                ) : (
                  <p id="profile-login-identifier-help" className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
                    Có thể đổi giữa email và số điện thoại. Tài khoản khác không được dùng thông tin này.
                  </p>
                )}
              </div>
            </div>

            {identifierChanged && (
              <div>
                <label htmlFor="profile-current-password" className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Mật khẩu hiện tại để xác nhận
                </label>
                <input
                  id="profile-current-password"
                  type="password"
                  autoComplete="current-password"
                  maxLength={128}
                  value={currentPassword}
                  onChange={(event) => setCurrentPassword(event.target.value)}
                  onBlur={() => setCurrentPasswordTouched(true)}
                  aria-invalid={currentPasswordError}
                  aria-describedby={currentPasswordError ? 'profile-current-password-error' : undefined}
                  className={`w-full px-3.5 py-2.5 rounded-xl border bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white outline-none ${
                    currentPasswordError
                      ? 'border-rose-500 focus:border-rose-500'
                      : 'border-slate-200 focus:border-indigo-500 dark:border-slate-700'
                  }`}
                />
                {currentPasswordError && (
                  <p id="profile-current-password-error" role="alert" className="mt-1.5 text-xs text-rose-600 dark:text-rose-400">
                    Nhập mật khẩu hiện tại để xác nhận thay đổi.
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Status Text & Presence */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                Trạng thái cá nhân (Status Text)
              </h3>
              {statusText && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusEmoji('');
                    setStatusText('');
                  }}
                  className="text-xs text-rose-500 hover:underline"
                >
                  Xóa trạng thái
                </button>
              )}
            </div>

            <div className="flex gap-2">
              <div className="relative">
                <input
                  type="text"
                  value={statusEmoji}
                  onChange={(e) => setStatusEmoji(e.target.value)}
                  maxLength={2}
                  placeholder="😊"
                  className="w-12 h-11 text-center text-xl rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 outline-none focus:border-indigo-500"
                />
              </div>
              <div className="relative flex-1">
                <Smile className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={statusText}
                  onChange={(e) => setStatusText(e.target.value)}
                  maxLength={80}
                  placeholder="Bạn đang làm gì hôm nay?"
                  className="w-full h-11 pl-10 pr-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 outline-none"
                />
              </div>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
                Chế độ hiển thị hoạt động
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {PRESENCE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setPresence(opt.value)}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-medium transition cursor-pointer ${
                      presence === opt.value
                        ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300'
                        : 'border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <span className={`w-2.5 h-2.5 rounded-full ${opt.dot}`} />
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm inline-flex items-center gap-2 shadow-sm shadow-indigo-600/25 transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Check className="w-4 h-4" />
              {isSaving ? 'Đang lưu...' : 'Lưu thay đổi hồ sơ'}
            </button>
          </div>
        </form>

        {/* Live Profile Preview Card */}
        <div className="space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden sticky top-6">
            <div className="h-24 bg-gradient-to-r from-indigo-500 via-violet-500 to-sky-500 relative">
              <span className="absolute top-3 right-3 px-2.5 py-1 rounded-full bg-black/30 backdrop-blur-sm text-[11px] font-medium text-white">
                Xem trước thẻ hồ sơ
              </span>
            </div>
            <div className="px-5 pb-5">
              <div className="-mt-10 mb-3">
                <Avatar
                  src={avatar}
                  name={displayName}
                  size="xl"
                  presence={presence}
                  className="ring-4 ring-white dark:ring-slate-900 rounded-full"
                />
              </div>
              <h4 className="text-lg font-bold font-display text-slate-900 dark:text-white">
                {displayName || 'Chưa đặt tên'}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                @{user.username}
              </p>

              {(statusEmoji || statusText) && (
                <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900 text-xs text-indigo-700 dark:text-indigo-300">
                  <span>{statusEmoji}</span>
                  <span>{statusText}</span>
                </div>
              )}

              <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800 space-y-2.5 text-xs">
                <div>
                  <p className="text-slate-400 uppercase font-semibold tracking-wider text-[10px] mb-1">
                    Bio
                  </p>
                  <p className="text-slate-700 dark:text-slate-300 leading-relaxed">
                    {bio || 'Chưa có giới thiệu.'}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400 pt-1">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-500" />
                  <span>Tham gia từ {user.joinedAt}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
