import { Search, Trash2, Users, X } from 'lucide-react';
import { useState } from 'react';
import { useOutletContext } from 'react-router-dom';
import { useApp } from '../../context/AppContext';
import Avatar from '../../components/common/Avatar';

const PRESENCE_LABELS = {
  online: 'Đang hoạt động',
  busy: 'Đang bận',
  away: 'Tạm vắng',
};

const PRESENCE_STYLES = {
  online: {
    badge: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
    dot: 'bg-emerald-500',
  },
  busy: {
    badge: 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300',
    dot: 'bg-rose-500',
  },
  away: {
    badge: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
    dot: 'bg-amber-400',
  },
};

export default function AdminUsersPage() {
  const { users, totalUsers, deleteUser } = useOutletContext();
  const { addToast } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [userToDelete, setUserToDelete] = useState(null);

  const filteredUsers = users.filter((user) => {
    const matchesSearch = `${user.name} ${user.email} ${user.phone || ''}`.toLocaleLowerCase('vi-VN').includes(search.toLocaleLowerCase('vi-VN'));
    return matchesSearch && (statusFilter === 'all' || user.status === statusFilter);
  });

  const handleDelete = async () => {
    const deleted = await deleteUser(userToDelete.id);
    if (deleted) {
      addToast(`Đã xóa tài khoản ${userToDelete.name}.`, 'success');
      setUserToDelete(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tài khoản người dùng</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Tìm kiếm, theo dõi trạng thái và xóa tài khoản.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900">
          <Users className="h-4 w-4 text-indigo-500" />
          {totalUsers} tài khoản
        </div>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:flex-row dark:border-slate-800">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Tìm theo tên hoặc email..."
              aria-label="Tìm tài khoản theo tên hoặc email"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            aria-label="Lọc theo trạng thái tài khoản"
            className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-slate-700 dark:bg-slate-800"
          >
            <option value="all">Tất cả trạng thái</option>
            <option value="active">Hoạt động</option>
            <option value="suspended">Tạm khóa</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left">
            <thead>
              <tr className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-400 dark:bg-slate-800/50">
                <th className="px-5 py-3">Người dùng</th>
                <th className="px-5 py-3">Ảnh đại diện</th>
                <th className="px-5 py-3">Ngày tham gia</th>
                <th className="px-5 py-3">Trạng thái</th>
                <th className="px-5 py-3">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/30">
                  <td className="px-5 py-4">
                    <p className="text-sm font-semibold">{user.name}</p>
                    <p className="mt-0.5 text-xs text-slate-400">{user.email || user.phone}</p>
                  </td>
                  <td className="px-5 py-4">
                    <Avatar src={user.avatar} name={user.name} size="sm" />
                  </td>
                  <td className="px-5 py-4 text-sm text-slate-500 dark:text-slate-400">
                    {new Date(user.joinedAt).toLocaleDateString('vi-VN')}
                  </td>
                  <td className="px-5 py-4">
                    <div className="space-y-1">
                      <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${PRESENCE_STYLES[user.presence]?.badge || PRESENCE_STYLES.online.badge}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${PRESENCE_STYLES[user.presence]?.dot || PRESENCE_STYLES.online.dot}`} />
                        {PRESENCE_LABELS[user.presence] || PRESENCE_LABELS.online}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    {user.isSystemAdmin ? (
                      <span className="text-[11px] font-semibold text-slate-400">Quản trị hệ thống</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setUserToDelete(user)}
                        aria-label={`Xóa tài khoản ${user.name}`}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/70 dark:text-rose-400 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Xóa tài khoản
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {filteredUsers.length === 0 && (
                <tr>
                  <td colSpan="5" className="px-5 py-12 text-center text-sm text-slate-400">
                    Không tìm thấy tài khoản phù hợp.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {userToDelete && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-user-title"
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 id="delete-user-title" className="text-lg font-bold">Xóa tài khoản?</h2>
                <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                  Tài khoản <strong className="text-slate-800 dark:text-slate-100">{userToDelete.name}</strong> sẽ bị xóa khỏi cơ sở dữ liệu.
                </p>
              </div>
              <button
                type="button"
                aria-label="Đóng hộp thoại"
                onClick={() => setUserToDelete(null)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setUserToDelete(null)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Xóa tài khoản
              </button>
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
