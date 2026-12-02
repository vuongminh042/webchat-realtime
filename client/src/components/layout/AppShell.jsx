import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  Bookmark,
  KeyRound,
  LogOut,
  MessageCircle,
  Moon,
  Phone,
  Settings,
  Sun,
  User,
  Users,
} from 'lucide-react';
import Avatar from '../common/Avatar';
import { useApp } from '../../context/AppContext';
import ActiveCallModal from '../calls/ActiveCallModal';

export default function AppShell() {
  const navigate = useNavigate();
  const {
    user,
    updateProfile,
    darkMode,
    setDarkMode,
    logout,
    conversations,
    friendRequests,
    selectConversation,
    activeCall,
  } = useApp();

  const [profileMenuOpen, setProfileMenuOpen] = useState(false);

  const totalUnread = conversations.reduce(
    (sum, conversation) => sum + (conversation.isSpam ? 0 : conversation.unreadCount || 0),
    0
  );
  const pendingReqCount = friendRequests.received.length;

  const navItems = [
    { to: '/chats', label: 'Tin nhắn', icon: MessageCircle, badge: totalUnread },
    { to: '/contacts', label: 'Danh bạ', icon: Users, badge: pendingReqCount },
    { to: '/calls', label: 'Cuộc gọi', icon: Phone, badge: 0 },
    { to: '/settings', label: 'Cài đặt', icon: Settings, badge: 0 },
  ];

  const handleOpenSaved = () => {
    selectConversation('conv_saved');
    navigate('/chats');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col bg-slate-50 dark:bg-slate-950">
      <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
        {/* Desktop Left Navigation Rail */}
        <aside className="hidden md:flex flex-col items-center justify-between w-[72px] py-4 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 shrink-0 z-30">
          <div className="flex flex-col items-center gap-4 w-full">
            {/* User Avatar + Quick Popover */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setProfileMenuOpen(!profileMenuOpen)}
                className="rounded-full p-0.5 hover:ring-2 hover:ring-indigo-500 transition cursor-pointer"
                title={`${user.displayName} (${user.statusText || 'Cập nhật trạng thái'})`}
              >
                <Avatar src={user.avatar} name={user.displayName} size="md" presence={user.presence} />
              </button>

              {profileMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setProfileMenuOpen(false)}
                  />
                  <div className="absolute left-14 top-0 z-50 w-72 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl p-4 space-y-3">
                    <div className="flex items-center gap-3 pb-3 border-b border-slate-100 dark:border-slate-800">
                      <Avatar src={user.avatar} name={user.displayName} size="md" presence={user.presence} />
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                          {user.displayName}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                          {user.statusEmoji} {user.statusText || `@${user.username}`}
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-1.5">
                      {[
                        { val: 'online', label: 'Đang hoạt động', dot: 'bg-emerald-500' },
                        { val: 'busy', label: 'Đang bận', dot: 'bg-rose-500' },
                        { val: 'away', label: 'Tạm vắng', dot: 'bg-amber-400' },
                      ].map((st) => (
                        <button
                          key={st.val}
                          type="button"
                          onClick={() => updateProfile({ presence: st.val })}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer ${
                            user.presence === st.val
                              ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
                              : 'hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <span className={`w-2 h-2 rounded-full ${st.dot}`} />
                          {st.label}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-1 pt-1 border-t border-slate-100 dark:border-slate-800 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          navigate('/settings/profile');
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        <User className="w-4 h-4 text-indigo-500" />
                        Cập nhật hồ sơ & Trạng thái
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          navigate('/settings/security');
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
                      >
                        <KeyRound className="w-4 h-4 text-emerald-500" />
                        Đổi mật khẩu & Bảo mật
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setProfileMenuOpen(false);
                          void handleLogout();
                        }}
                        className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-600 dark:text-rose-400 font-semibold cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Đăng xuất
                      </button>
                    </div>
                  </div>
                </>
              )}
            </div>

            <div className="w-8 h-px bg-slate-200 dark:bg-slate-800" />

            {/* Primary Nav */}
            <nav className="flex flex-col items-center gap-2 w-full px-2.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    title={item.label}
                    className={({ isActive }) =>
                      `relative w-12 h-12 rounded-2xl flex items-center justify-center transition ${
                        isActive
                          ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/25'
                          : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-white'
                      }`
                    }
                  >
                    <Icon className="w-5 h-5" />
                    {item.badge > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center border-2 border-white dark:border-slate-900">
                        {item.badge > 99 ? '99+' : item.badge}
                      </span>
                    )}
                  </NavLink>
                );
              })}

              <button
                type="button"
                onClick={handleOpenSaved}
                title="Cloud của tôi (Saved Messages)"
                className="w-12 h-12 rounded-2xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 transition cursor-pointer"
              >
                <Bookmark className="w-5 h-5" />
              </button>
            </nav>
          </div>

          {/* Bottom Utility Actions */}
          <div className="flex flex-col items-center gap-2">
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              title={darkMode ? 'Chế độ Sáng' : 'Chế độ Tối'}
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition cursor-pointer"
            >
              {darkMode ? <Sun className="w-5 h-5 text-amber-400" /> : <Moon className="w-5 h-5" />}
            </button>
            <button
              type="button"
              onClick={() => void handleLogout()}
              title="Đăng xuất"
              className="w-11 h-11 rounded-2xl flex items-center justify-center text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-500 transition cursor-pointer"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </aside>

        {/* Main Content View */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <Outlet />
        </div>

        {/* Mobile Bottom Tab Bar */}
        <nav className="md:hidden flex items-center justify-around py-2 px-2 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 shrink-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative flex flex-col items-center gap-0.5 px-3 py-1 rounded-xl text-[11px] font-medium transition ${
                    isActive
                      ? 'text-indigo-600 dark:text-indigo-400'
                      : 'text-slate-500 dark:text-slate-400'
                  }`
                }
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
                {item.badge > 0 && (
                  <span className="absolute top-0 right-1.5 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 text-white text-[9px] font-bold flex items-center justify-center">
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
          <button
            type="button"
            onClick={() => setProfileMenuOpen(true)}
            aria-label="Mở menu tài khoản"
            aria-expanded={profileMenuOpen}
            className={`flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl text-[11px] font-medium transition ${
              profileMenuOpen
                ? 'text-indigo-600 dark:text-indigo-400'
                : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            <Avatar src={user.avatar} name={user.displayName} size="xs" presence={user.presence} />
            <span>Tài khoản</span>
          </button>
        </nav>

        {profileMenuOpen && (
          <div className="fixed inset-0 z-[70] md:hidden">
            <button
              type="button"
              aria-label="Đóng menu tài khoản"
              onClick={() => setProfileMenuOpen(false)}
              className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
            />
            <section className="absolute inset-x-3 bottom-[4.75rem] max-h-[calc(100vh-6rem)] overflow-y-auto rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 shadow-2xl">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100 dark:border-slate-800">
                <Avatar src={user.avatar} name={user.displayName} size="md" presence={user.presence} />
                <div className="min-w-0">
                  <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                    {user.displayName}
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    @{user.username}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 py-3">
                {[
                  { label: 'Hồ sơ cá nhân', to: '/settings/profile', icon: User },
                  { label: 'Bảo mật', to: '/settings/security', icon: KeyRound },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.to}
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate(item.to);
                      }}
                      className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Icon className="w-4 h-4 text-indigo-500" />
                      {item.label}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    handleOpenSaved();
                  }}
                  className="flex items-center gap-2.5 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-3 text-left text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800"
                >
                  <Bookmark className="w-4 h-4 text-amber-500" />
                  Tin đã lưu
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setDarkMode(!darkMode)}
                  className="flex items-center justify-center gap-2 rounded-xl bg-slate-100 dark:bg-slate-800 px-3 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4" />}
                  {darkMode ? 'Chế độ sáng' : 'Chế độ tối'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setProfileMenuOpen(false);
                    void handleLogout();
                  }}
                  className="flex items-center justify-center gap-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 px-3 py-2.5 text-xs font-semibold text-rose-600 dark:text-rose-400"
                >
                  <LogOut className="w-4 h-4" />
                  Đăng xuất
                </button>
              </div>
            </section>
          </div>
        )}
      </div>

      {/* Active Call Overlay */}
      {activeCall && <ActiveCallModal />}
    </div>
  );
}
