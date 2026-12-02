import { Check, MessageSquare, Moon, ShieldCheck, Smartphone, Sun, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export function GoogleIcon() {
  return (
    <svg className="w-5 h-5" viewBox="0 0 24 24">
      <path
        fill="#EA4335"
        d="M12 5.04c1.94 0 3.51.68 4.6 1.71l3.43-3.43C17.95 1.38 15.22 0 12 0 7.31 0 3.25 2.69 1.28 6.6l4.02 3.12C6.24 6.86 8.88 5.04 12 5.04z"
      />
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58l3.88 3.01c2.26-2.09 3.54-5.17 3.54-8.83z"
      />
      <path
        fill="#FBBC05"
        d="M5.3 14.28c-.24-.71-.38-1.48-.38-2.28s.14-1.57.38-2.28L1.28 6.6C.47 8.23 0 10.06 0 12s.47 3.77 1.28 5.4l4.02-3.12z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.01c-1.07.72-2.45 1.16-4.05 1.16-3.12 0-5.76-1.82-6.7-4.44l-4.02 3.12C3.25 21.31 7.31 24 12 24z"
      />
    </svg>
  );
}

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

        {/* Interactive Mock Chat Card */}
        <div className="relative z-10 my-auto py-8">
          <h2 className="text-3xl xl:text-4xl font-bold font-display leading-tight mb-4">
            Kết nối tức thì 1-1 & Nhóm mọi lúc, mọi thiết bị.
          </h2>
          <p className="text-slate-200 text-base max-w-lg mb-8 leading-relaxed">
            Nhắn tin siêu mượt qua WebSocket, đồng bộ tin nhắn tức thời giữa trình duyệt Web và
            ứng dụng di động, bảo mật phiên đăng nhập đa thiết bị.
          </p>

          <div className="bg-slate-950/20 backdrop-blur-xl border border-white/15 rounded-2xl p-5 max-w-md shadow-2xl shadow-slate-950/20 space-y-3.5">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-sm font-semibold">Team MERN PulseChat 🚀</span>
              </div>
              <span className="text-[11px] px-2 py-0.5 rounded-full bg-emerald-300/15 text-emerald-200 font-medium">
                Realtime Active
              </span>
            </div>
            <div className="space-y-2.5 text-sm">
              <div className="bg-white/10 border border-white/10 rounded-2xl rounded-tl-sm px-3.5 py-2.5 max-w-[85%]">
                <p className="text-[11px] text-sky-100/75 font-medium mb-0.5">Thùy Linh Trần</p>
                <p>Mình vừa cập nhật trạng thái & đồng bộ iOS + Web rồi nè!</p>
              </div>
              <div className="bg-sky-400/20 border border-sky-100/20 rounded-2xl rounded-tr-sm px-3.5 py-2.5 max-w-[85%] ml-auto">
                <p>Quá mượt luôn, kiểm tra tab Thiết bị là thấy cả 2 phiên online tức thì ⚡</p>
                <div className="flex items-center justify-end gap-1 text-[10px] text-sky-100 mt-1">
                  <span>22:05</span>
                  <Check className="w-3 h-3" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Auth Form Area */}
      <div className="flex-1 flex flex-col justify-between p-5 sm:p-8 lg:p-12 overflow-y-auto">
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

        <div className="w-full max-w-md mx-auto my-8">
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

        <p className="text-center text-xs text-slate-400 dark:text-slate-500">

        </p>
      </div>
    </div>
  );
}
