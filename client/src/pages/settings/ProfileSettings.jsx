import { useRef, useState } from 'react';
import { Camera, Check, Smile, Sparkles, UserCheck } from 'lucide-react';
import Avatar from '../../components/common/Avatar';
import { useApp } from '../../context/AppContext';
import { AVATAR_PRESETS, STATUS_PRESETS } from '../../data/mockData';

const PRESENCE_OPTIONS = [
  { value: 'online', label: 'Đang hoạt động', dot: 'bg-emerald-500' },
  { value: 'busy', label: 'Đang bận', dot: 'bg-rose-500' },
  { value: 'away', label: 'Tạm vắng', dot: 'bg-amber-400' },
  { value: 'invisible', label: 'Ẩn trạng thái', dot: 'bg-slate-400' },
];

export default function ProfileSettings() {
  const { user, updateProfile, addToast } = useApp();
  const fileInputRef = useRef(null);

  const [displayName, setDisplayName] = useState(user.displayName);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio);
  const [avatar, setAvatar] = useState(user.avatar);
  const [statusEmoji, setStatusEmoji] = useState(user.statusEmoji);
  const [statusText, setStatusText] = useState(user.statusText);
  const [presence, setPresence] = useState(user.presence);
  const [email, setEmail] = useState(user.email);
  const [phone, setPhone] = useState(user.phone);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAvatar(reader.result);
      addToast('Đã tải ảnh đại diện mới! Nhấn Lưu thay đổi để áp dụng.', 'info');
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!displayName.trim()) {
      addToast('Tên hiển thị không được để trống.', 'error');
      return;
    }
    updateProfile({
      displayName: displayName.trim(),
      username: username.trim().replace(/^@/, ''),
      bio: bio.trim(),
      avatar,
      statusEmoji,
      statusText: statusText.trim(),
      presence,
      email: email.trim(),
      phone: phone.trim(),
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold font-display text-slate-900 dark:text-white">
          Cập nhật hồ sơ cá nhân
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
          Thông tin Avatar, tên hiển thị, bio và trạng thái sẽ đồng bộ tức thì tới bạn bè trên cả
          Web và Mobile App.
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

                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-2">
                    Hoặc chọn nhanh avatar mẫu:
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {AVATAR_PRESETS.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setAvatar(preset)}
                        className={`relative rounded-full p-0.5 transition cursor-pointer ${
                          avatar === preset
                            ? 'ring-2 ring-indigo-600'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      >
                        <img
                          src={preset}
                          alt={`Preset ${idx + 1}`}
                          className="w-9 h-9 rounded-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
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
                  maxLength={50}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Username (ID tìm kiếm)
                </label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
                    @
                  </span>
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Email liên kết
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-sm text-slate-900 dark:text-white focus:border-indigo-500 outline-none"
                />
              </div>
            </div>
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

            <div className="flex flex-wrap gap-2">
              {STATUS_PRESETS.map((st, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => {
                    setStatusEmoji(st.emoji);
                    setStatusText(st.text);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70 hover:border-indigo-400 text-slate-700 dark:text-slate-300 transition cursor-pointer"
                >
                  <span>{st.emoji}</span>
                  <span>{st.text}</span>
                </button>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2.5">
                Chế độ hiển thị hoạt động
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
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
              className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-semibold text-sm inline-flex items-center gap-2 shadow-sm shadow-indigo-600/25 transition cursor-pointer"
            >
              <Check className="w-4 h-4" />
              Lưu thay đổi hồ sơ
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
                @{username || 'username'}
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
