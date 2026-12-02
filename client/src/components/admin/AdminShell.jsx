import { BarChart3, LayoutDashboard, Moon, Settings, ShieldCheck, Sun, Users } from 'lucide-react';
import { NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { useApp } from '../../context/AppContext';
import { apiRequest } from '../../lib/api';

const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/admin/users', label: 'Tài khoản người dùng', icon: Users },
  { to: '/admin/settings', label: 'Cài đặt', icon: Settings },
];

export default function AdminShell() {
  const { darkMode, setDarkMode, addToast, user, logout } = useApp();
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const knownUserIds = useRef(new Set());
  const receivedDuringLoad = useRef(new Map());
  const initialLoadComplete = useRef(false);
  const location = useLocation();
  const navigate = useNavigate();
  const currentPage = ADMIN_NAV.find((item) => location.pathname === item.to);
  const pageTitle = currentPage?.label || 'Dashboard';

  useEffect(() => {
    let active = true;
    const refreshStats = async () => {
      const nextStats = await apiRequest('/admin/stats');
      if (active) setStats(nextStats);
    };

    Promise.all([apiRequest('/admin/users'), apiRequest('/admin/stats')])
      .then(([userData, statsData]) => {
        if (!active) return;
        const initialIds = new Set(userData.users.map((account) => account.id));
        userData.users.forEach((account) => knownUserIds.current.add(account.id));
        const newEvents = [...receivedDuringLoad.current.values()].filter(
          (account) => !initialIds.has(account.id)
        );
        setUsers((currentUsers) => {
          const mergedUsers = new Map(userData.users.map((account) => [account.id, account]));
          currentUsers.forEach((account) => mergedUsers.set(account.id, account));
          return [...mergedUsers.values()].slice(0, 250);
        });
        setTotalUsers(userData.total + newEvents.length);
        setStats(statsData);
        initialLoadComplete.current = true;
      })
      .catch((error) => {
        if (active) addToast(error.message, 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    const socket = io({ withCredentials: true });
    socket.on('users:registered', (newUser) => {
      if (knownUserIds.current.has(newUser.id)) return;
      knownUserIds.current.add(newUser.id);
      if (!initialLoadComplete.current) {
        receivedDuringLoad.current.set(newUser.id, newUser);
      }
      setUsers((currentUsers) => {
        return [{ ...newUser, name: newUser.displayName, joinedAt: newUser.joinedAt }, ...currentUsers].slice(0, 250);
      });
      setTotalUsers((count) => count + 1);
      addToast(`Tài khoản mới: ${newUser.displayName}`, 'info');
      refreshStats().catch((error) => addToast(error.message, 'error'));
    });
    socket.on('users:profile-updated', (updatedUser) => {
      setUsers((currentUsers) =>
        currentUsers.map((account) =>
          account.id === updatedUser.id
            ? {
                ...account,
                ...updatedUser,
                name: updatedUser.displayName,
                email: updatedUser.email || updatedUser.phone || '',
                joinedAt: updatedUser.joinedAt,
              }
            : account
        )
      );
    });
    let realtimeErrorShown = false;
    socket.on('connect_error', () => {
      if (realtimeErrorShown) return;
      realtimeErrorShown = true;
      addToast('Không kết nối được kênh cập nhật tài khoản trực tiếp.', 'error');
    });

    return () => {
      active = false;
      socket.disconnect();
    };
  }, [addToast]);

  const deleteUser = async (id) => {
    try {
      await apiRequest(`/admin/users/${id}`, { method: 'DELETE' });
      knownUserIds.current.delete(id);
      receivedDuringLoad.current.delete(id);
      setUsers((currentUsers) => currentUsers.filter((currentUser) => currentUser.id !== id));
      setTotalUsers((count) => Math.max(0, count - 1));
      const nextStats = await apiRequest('/admin/stats');
      setStats(nextStats);
      return true;
    } catch (error) {
      addToast(error.message, 'error');
      return false;
    }
  };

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
            <span className="hidden max-w-48 truncate text-xs text-slate-500 sm:inline dark:text-slate-400">
              {user.email || user.phone}
            </span>
            <button
              type="button"
              onClick={async () => {
                await logout();
                navigate('/login', { replace: true });
              }}
              className="rounded-lg px-2.5 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
            >
              Đăng xuất
            </button>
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
            {loading ? (
              <p className="py-16 text-center text-sm text-slate-500">Đang tải dữ liệu quản trị...</p>
            ) : !stats ? (
              <p className="py-16 text-center text-sm text-rose-500">
                Không tải được dữ liệu quản trị. Hãy tải lại trang để thử lại.
              </p>
            ) : (
              <Outlet context={{ users, totalUsers, stats, deleteUser }} />
            )}
          </div>
        </main>

        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-slate-200 bg-white px-3 py-2 dark:border-slate-800 dark:bg-slate-900 md:hidden">
          {renderNavigation(true)}
        </div>
      </div>
    </div>
  );
}
