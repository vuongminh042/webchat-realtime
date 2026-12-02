import { ArrowDownRight, ArrowUpRight, CircleCheck, Clock3, Users } from 'lucide-react';
import { Link, useOutletContext } from 'react-router-dom';
import { MONTHLY_SIGNUPS } from '../../data/adminData';
import { useApp } from '../../context/AppContext';

const STATUS_COLORS = {
  'Hoạt động': '#10b981',
  'Tạm khóa': '#f43f5e',
  'Chờ xác minh': '#f59e0b',
};

function SignupChart({ darkMode }) {
  const maxValue = Math.max(...MONTHLY_SIGNUPS.map((item) => item.value));
  const labelColor = darkMode ? '#cbd5e1' : '#475569';

  return (
    <div className="mt-5">
      <svg
        viewBox="0 0 680 250"
        role="img"
        aria-label="Biểu đồ số tài khoản đăng ký mới theo tháng"
        className="h-56 w-full overflow-visible"
      >
        {[35, 75, 115, 155, 195].map((y) => (
          <line
            key={y}
            x1="42"
            x2="660"
            y1={y}
            y2={y}
            stroke="currentColor"
            strokeDasharray="4 6"
            className="text-slate-200 dark:text-slate-800"
          />
        ))}
        {MONTHLY_SIGNUPS.map((item, index) => {
          const height = (item.value / maxValue) * 145;
          const x = 70 + index * 100;
          const y = 195 - height;
          return (
            <g key={item.label}>
              <rect
                x={x}
                y={y}
                width="42"
                height={height}
                rx="8"
                fill={index === MONTHLY_SIGNUPS.length - 1 ? '#4f46e5' : '#a5b4fc'}
              >
                <title>{`${item.label}: ${item.value} tài khoản`}</title>
              </rect>
              <text
                x={x + 21}
                y={y - 9}
                textAnchor="middle"
                fill={labelColor}
                className="text-[11px]"
              >
                {item.value}
              </text>
              <text
                x={x + 21}
                y="220"
                textAnchor="middle"
                fill={darkMode ? '#94a3b8' : '#64748b'}
                className="text-[11px]"
              >
                {item.label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function AccountStatusChart({ users, darkMode }) {
  const statuses = Object.keys(STATUS_COLORS).map((label) => ({
    label,
    count: users.filter((user) => user.status === label).length,
    color: STATUS_COLORS[label],
  }));
  const total = users.length;
  const circumference = 2 * Math.PI * 45;
  let offset = 0;

  return (
    <div className="flex flex-col items-center gap-6 py-3 sm:flex-row sm:justify-center">
      <svg viewBox="0 0 120 120" role="img" aria-label="Biểu đồ tình trạng tài khoản" className="h-36 w-36">
        <circle cx="60" cy="60" r="45" fill="none" stroke="#e2e8f0" strokeWidth="14" className="dark:stroke-slate-800" />
        {statuses.map((status) => {
          const segment = total ? (status.count / total) * circumference : 0;
          const currentOffset = offset;
          offset += segment;
          return (
            <circle
              key={status.label}
              cx="60"
              cy="60"
              r="45"
              fill="none"
              stroke={status.color}
              strokeWidth="14"
              strokeDasharray={`${segment} ${circumference - segment}`}
              strokeDashoffset={-currentOffset}
              transform="rotate(-90 60 60)"
            />
          );
        })}
        <text
          x="60"
          y="57"
          textAnchor="middle"
          fill={darkMode ? '#f8fafc' : '#0f172a'}
          className="text-lg font-bold"
        >
          {total}
        </text>
        <text
          x="60"
          y="73"
          textAnchor="middle"
          fill={darkMode ? '#94a3b8' : '#64748b'}
          fontSize="6"
          textLength="44"
          lengthAdjust="spacingAndGlyphs"
        >
          TÀI KHOẢN
        </text>
      </svg>
      <div className="w-full space-y-3 sm:w-auto">
        {statuses.map((status) => (
          <div key={status.label} className="flex min-w-44 items-center justify-between gap-6 text-xs">
            <span className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: status.color }} />
              {status.label}
            </span>
            <span className="font-bold text-slate-800 dark:text-slate-100">{status.count}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  const { users } = useOutletContext();
  const { darkMode } = useApp();
  const activeCount = users.filter((user) => user.status === 'Hoạt động').length;
  const pendingCount = users.filter((user) => user.status === 'Chờ xác minh').length;
  const lockedCount = users.filter((user) => user.status === 'Tạm khóa').length;
  const latestUsers = [...users].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)).slice(0, 4);

  const cards = [
    { title: 'Tổng tài khoản', value: users.length, note: 'Tài khoản trong hệ thống', icon: Users, tone: 'indigo' },
    { title: 'Đang hoạt động', value: activeCount, note: 'Có thể sử dụng dịch vụ', icon: CircleCheck, tone: 'emerald' },
    { title: 'Chờ xác minh', value: pendingCount, note: 'Cần hoàn tất xác minh', icon: Clock3, tone: 'amber' },
    { title: 'Tạm khóa', value: lockedCount, note: 'Đang bị hạn chế truy cập', icon: ArrowDownRight, tone: 'rose' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tổng quan</h1>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Theo dõi hoạt động và tình trạng tài khoản PulseChat.
          </p>
        </div>
        <Link
          to="/admin/users"
          className="inline-flex items-center gap-2 self-start rounded-xl bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700"
        >
          <Users className="h-4 w-4" /> Quản lý tài khoản
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          const toneClasses = {
            indigo: 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-300',
            emerald: 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-300',
            amber: 'bg-amber-50 text-amber-600 dark:bg-amber-950/50 dark:text-amber-300',
            rose: 'bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300',
          };
          return (
            <section key={card.title} className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{card.title}</p>
                  <p className="mt-2 text-3xl font-bold tracking-tight">{card.value}</p>
                </div>
                <span className={`flex h-10 w-10 items-center justify-center rounded-xl ${toneClasses[card.tone]}`}>
                  <Icon className="h-5 w-5" />
                </span>
              </div>
              <p className="mt-3 flex items-center gap-1 text-[11px] text-slate-400">
                <ArrowUpRight className="h-3 w-3 text-emerald-500" />
                {card.note}
              </p>
            </section>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 xl:col-span-2 sm:p-6">
          <div>
            <h2 className="font-semibold">Tăng trưởng tài khoản</h2>
            <p className="mt-1 text-xs text-slate-400">Số tài khoản đăng ký mới theo tháng · dữ liệu minh họa</p>
          </div>
          <SignupChart darkMode={darkMode} />
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:p-6">
          <h2 className="font-semibold">Tình trạng tài khoản</h2>
          <p className="mt-1 text-xs text-slate-400">Phân loại tài khoản hiện có</p>
          <AccountStatusChart users={users} darkMode={darkMode} />
        </section>
      </div>

      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h2 className="font-semibold">Tài khoản mới</h2>
            <p className="mt-1 text-xs text-slate-400">Những người dùng vừa tham gia gần đây</p>
          </div>
          <Link to="/admin/users" className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400">
            Xem tất cả
          </Link>
        </div>
        <div className="divide-y divide-slate-100 dark:divide-slate-800">
          {latestUsers.map((user) => (
            <div key={user.id} className="flex items-center justify-between gap-4 px-5 py-3.5">
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold">{user.name}</p>
                <p className="truncate text-xs text-slate-400">{user.email}</p>
              </div>
              <span className="shrink-0 text-xs text-slate-400">{user.joinedAt}</span>
            </div>
          ))}
          {latestUsers.length === 0 && (
            <p className="px-5 py-8 text-center text-sm text-slate-400">Chưa có tài khoản nào.</p>
          )}
        </div>
      </section>
    </div>
  );
}
