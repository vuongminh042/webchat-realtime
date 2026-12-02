import { LockKeyhole, MessageSquare, Moon, ShieldCheck, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export default function AuthLayout({ title, subtitle, children }) {
  const { darkMode, setDarkMode } = useApp();

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 transition-colors">
      {/* Left Brand Showcase */}
      <div className="hidden lg:flex lg:w-[48%] xl:w-[50%] relative overflow-hidden bg-gradient-to-br from-slate-950 via-[#163653] to-[#102a43] text-white p-10 xl:p-14 flex-col justify-between isolate">
        <div className="absolute -top-28 -left-24 w-[30rem] h-[30rem] bg-sky-400/15 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-40 -right-20 w-[34rem] h-[34rem] bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-1/3 -right-28 w-80 h-80 bg-teal-300/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute inset-0 pointer-events-none opacity-[0.14] bg-[radial-gradient(rgba(191,219,254,0.45)_1px,transparent_1px)] [background-size:26px_26px]" />

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/chats" className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-sky-300/15 backdrop-blur-md border border-sky-100/25 flex items-center justify-center shadow-lg shadow-slate-950/20">
              <MessageSquare className="w-6 h-6 text-sky-100" />
            </div>
            <div>
              <span className="text-xl font-bold font-display tracking-tight">PulseChat</span>
            </div>
          </Link>
        </div>

        <div className="relative z-10 my-auto py-8">
          <h2 className="text-3xl xl:text-4xl font-bold font-display leading-tight mb-4">
            Đăng nhập an toàn để tiếp tục với PulseChat.
          </h2>
          <p className="text-slate-200 text-base max-w-lg mb-8 leading-relaxed">
            Tài khoản được xác thực trên máy chủ. Mật khẩu được băm trước khi lưu và phiên đăng nhập
            được cấp bằng cookie HttpOnly.
          </p>

          <div className="max-w-md space-y-4 rounded-2xl border border-white/15 bg-slate-950/20 p-5 backdrop-blur-xl">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" />
              <div>
                <p className="text-sm font-semibold">Phân quyền phía máy chủ</p>
                <p className="mt-1 text-xs leading-5 text-slate-200">
                  Khu vực quản trị chỉ dành cho tài khoản có vai trò quản trị viên.
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 border-t border-white/10 pt-4">
              <LockKeyhole className="mt-0.5 h-5 w-5 shrink-0 text-sky-200" />
              <div>
                <p className="text-sm font-semibold">Phiên đăng nhập có thời hạn</p>
                <p className="mt-1 text-xs leading-5 text-slate-200">
                  Bạn có thể đăng xuất hoặc đổi mật khẩu để thu hồi các phiên hiện tại.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Auth Form Area */}
      <div className="flex-1 flex flex-col p-5 sm:p-8 lg:p-12 overflow-y-auto">
        <div className="flex items-center justify-between">
          <Link to="/chats" className="lg:hidden flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center">
              <MessageSquare className="w-5 h-5" />
            </div>
            <span className="font-bold font-display text-lg text-slate-900 dark:text-white">
              PulseChat
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
              title="Đổi giao diện Sáng / Tối"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="flex w-full flex-1 items-center justify-center py-8">
          <div className="w-full max-w-md">
            <div className="mb-6">
              <h1 className="text-2xl sm:text-3xl font-bold font-display text-slate-900 dark:text-white">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">{subtitle}</p>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-sm p-6 sm:p-7">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
