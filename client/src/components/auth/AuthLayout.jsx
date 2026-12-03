import { Gift, MessageSquare, Moon, Snowflake, Sparkles, Sun } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useApp } from '../../context/AppContext';

export default function AuthLayout({ title, subtitle, children }) {
  const { darkMode, setDarkMode } = useApp();

  return (
    <div className="min-h-screen flex bg-slate-50 dark:bg-slate-950 transition-colors">
      {/* Left Brand Showcase */}
      <div className="relative isolate hidden min-h-screen w-[48%] flex-col overflow-hidden bg-[#3a0b13] p-10 text-white lg:flex xl:w-1/2 xl:p-14">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_18%_20%,rgba(239,68,82,0.24),transparent_34%),radial-gradient(ellipse_at_82%_72%,rgba(255,255,255,0.12),transparent_36%),linear-gradient(145deg,#29070e_0%,#761826_52%,#400b14_100%)]" />
        <div className="pointer-events-none absolute inset-0 opacity-20 [background-image:radial-gradient(rgba(255,255,255,0.7)_0.7px,transparent_0.7px)] [background-size:25px_25px]" />
        <div className="pointer-events-none absolute -left-32 top-1/3 h-80 w-80 rounded-full bg-rose-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -right-24 h-96 w-96 rounded-full bg-white/10 blur-3xl" />

        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {Array.from({ length: 10 }, (_, index) => (
            <span
              key={index}
              className="christmas-snowflake absolute text-white/50"
              style={{ left: `${7 + index * 10}%`, animationDelay: `${-index * 1.7}s` }}
            >
              <Snowflake size={index % 3 === 0 ? 13 : 9} strokeWidth={1.4} />
            </span>
          ))}
          <div className="absolute inset-x-8 top-0 flex justify-around sm:inset-x-14">
            {['bg-rose-100', 'bg-white', 'bg-red-300', 'bg-white', 'bg-rose-200', 'bg-white'].map(
              (color, index) => (
                <span key={index} className="flex flex-col items-center">
                  <span className="h-5 w-px bg-white/25" />
                  <span
                    className={`christmas-light h-2.5 w-2.5 rounded-full ${color}`}
                    style={{ animationDelay: `${index * -0.43}s` }}
                  />
                </span>
              )
            )}
          </div>
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <Link to="/chats" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/25 bg-white/10 shadow-lg shadow-black/20 backdrop-blur-md">
              <MessageSquare className="h-6 w-6 text-rose-50" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight">PulseChat</span>
          </Link>
        </div>

        <div className="relative z-10 my-auto flex w-full flex-col items-center py-10 text-center">
          <div className="relative w-full max-w-[520px]">
            <div className="absolute inset-8 rounded-full bg-rose-200/10 blur-3xl" />
            <div className="relative overflow-hidden rounded-[2rem] border border-white/20 bg-white/[0.075] px-5 pb-3 pt-8 shadow-2xl shadow-black/20 backdrop-blur-sm sm:px-8">
              <div className="absolute left-6 top-5 flex items-center gap-2 text-rose-50/90">
                <Sparkles className="h-4 w-4" />
                <span className="text-[10px] font-semibold uppercase tracking-[0.24em]">Holiday season</span>
              </div>
              <div className="absolute right-7 top-6 text-white/60">
                <Snowflake className="h-5 w-5" />
              </div>

              <svg
                viewBox="0 0 520 340"
                role="img"
                aria-label="Cây thông Noel trang trí cùng những hộp quà"
                className="mx-auto mt-5 w-full max-w-[440px]"
              >
                <defs>
                  <linearGradient id="treeGreen" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0" stopColor="#3f9a70" />
                    <stop offset="1" stopColor="#14553d" />
                  </linearGradient>
                  <linearGradient id="giftRed" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0" stopColor="#ff8793" />
                    <stop offset="1" stopColor="#bc2638" />
                  </linearGradient>
                  <linearGradient id="giftWhite" x1="0" x2="1" y1="0" y2="1">
                    <stop offset="0" stopColor="#fff" />
                    <stop offset="1" stopColor="#eadde0" />
                  </linearGradient>
                </defs>
                <circle cx="405" cy="73" r="31" fill="#fff" opacity=".12" />
                <circle cx="405" cy="73" r="19" fill="#fff" opacity=".85" />
                <circle cx="96" cy="88" r="2" fill="#fff" opacity=".8" />
                <circle cx="140" cy="54" r="1.8" fill="#ffb5bd" />
                <circle cx="445" cy="143" r="2" fill="#fff" opacity=".75" />
                <circle cx="365" cy="39" r="1.6" fill="#fff" opacity=".7" />
                <path d="M260 30l7.5 16 17.5 2-13 12 3.5 17L260 68l-15.5 9 3.5-17-13-12 17.5-2z" fill="#fff" />
                <path d="M260 75 207 150h31l-68 86h57l-82 85h230l-82-85h57l-68-86h31z" fill="url(#treeGreen)" />
                <path d="M260 92c-8 39-30 65-59 83m59-83c8 39 30 65 59 83m-59-4c-9 37-34 61-70 82m70-82c9 37 34 61 70 82m-70-2c-12 35-39 59-85 82m85-82c12 35 39 59 85 82" fill="none" stroke="#a9e3bd" strokeLinecap="round" strokeOpacity=".55" strokeWidth="3" />
                <path d="M245 307h30v30h-30z" fill="#bc2638" />
                <path d="M255 307h10v30h-10z" fill="#f7e9eb" />
                <circle cx="226" cy="153" r="7" fill="#c82d40" />
                <circle cx="291" cy="166" r="7" fill="#fff" />
                <circle cx="198" cy="230" r="8" fill="#e84d5f" />
                <circle cx="316" cy="230" r="8" fill="#fff" />
                <circle cx="239" cy="246" r="7" fill="#c82d40" />
                <circle cx="283" cy="257" r="7" fill="#fff" />
                <circle cx="211" cy="283" r="7" fill="#fff" />
                <circle cx="304" cy="286" r="7" fill="#e84d5f" />
                <ellipse cx="258" cy="326" rx="157" ry="12" fill="#fff" opacity=".2" />
                <g transform="translate(104 258)">
                  <rect x="0" y="27" width="70" height="48" rx="5" fill="url(#giftRed)" />
                  <path d="M29 27h13v48H29z" fill="#fff" />
                  <path d="M0 39h70" stroke="#fff" strokeWidth="8" />
                  <path d="M35 28c-25-3-24-25-10-24 9 1 11 13 10 24zm1 0c2-24 20-29 23-17 2 9-10 15-23 17z" fill="none" stroke="#fff" strokeWidth="5" />
                </g>
                <g transform="translate(342 271)">
                  <rect x="0" y="18" width="68" height="48" rx="5" fill="url(#giftWhite)" />
                  <path d="M28 18h12v48H28z" fill="#bc2638" />
                  <path d="M0 31h68" stroke="#bc2638" strokeWidth="8" />
                  <path d="M34 19c-23-3-22-23-9-23 8 1 10 12 9 23zm1 0c2-22 19-26 21-15 2 8-9 14-21 15z" fill="none" stroke="#bc2638" strokeWidth="5" />
                </g>
              </svg>
            </div>
          </div>

          <div className="mt-8 max-w-lg">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-[10px] font-bold uppercase tracking-[0.25em] text-rose-50">
              <Sparkles className="h-3.5 w-3.5" />
              PulseChat · Mùa lễ hội
            </div>
            <h2 className="font-display text-3xl font-bold leading-tight sm:text-4xl xl:text-[2.7rem]">
              Giáng Sinh
              <span className="mt-1 block text-rose-100">an lành & ấm áp</span>
            </h2>
            <p className="mx-auto mt-4 max-w-md text-sm leading-6 text-rose-50/80">
              Gửi một lời chúc, kết nối những trái tim — để mùa đông thêm gần nhau.
            </p>
            <div className="mt-6 inline-flex items-center gap-2 text-xs font-medium tracking-wide text-white/65">
              <Gift className="h-4 w-4 text-rose-200" />
              <span>Chúc bạn một mùa lễ hội thật diệu kỳ</span>
              <Sparkles className="h-3.5 w-3.5 text-rose-100" />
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
