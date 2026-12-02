import { Bookmark, Users } from 'lucide-react';

const SIZE_MAP = {
  xs: 'w-7 h-7 text-xs',
  sm: 'w-9 h-9 text-xs',
  md: 'w-11 h-11 text-sm',
  lg: 'w-14 h-14 text-base',
  xl: 'w-20 h-20 text-xl',
  '2xl': 'w-24 h-24 text-2xl',
};

const DOT_MAP = {
  xs: 'w-2 h-2 border',
  sm: 'w-2.5 h-2.5 border-[1.5px]',
  md: 'w-3 h-3 border-2',
  lg: 'w-3.5 h-3.5 border-2',
  xl: 'w-4 h-4 border-2',
  '2xl': 'w-5 h-5 border-2',
};

const PRESENCE_COLOR = {
  online: 'bg-emerald-500',
  busy: 'bg-rose-500',
  away: 'bg-amber-400',
  invisible: 'bg-slate-400',
};

export default function Avatar({
  src,
  name = 'User',
  size = 'md',
  presence,
  isGroup = false,
  isSaved = false,
  className = '',
}) {
  const sizeClass = SIZE_MAP[size] || SIZE_MAP.md;
  const dotClass = DOT_MAP[size] || DOT_MAP.md;
  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(-2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();

  return (
    <div className={`relative inline-flex shrink-0 ${className}`}>
      {isSaved ? (
        <div
          className={`${sizeClass} rounded-full bg-gradient-to-br from-indigo-500 to-violet-600 text-white flex items-center justify-center shadow-sm`}
        >
          <Bookmark className="w-1/2 h-1/2" />
        </div>
      ) : src ? (
        <img
          src={src}
          alt={name}
          className={`${sizeClass} rounded-full object-cover ring-1 ring-slate-200 dark:ring-slate-700 bg-slate-200 dark:bg-slate-800`}
        />
      ) : (
        <div
          className={`${sizeClass} rounded-full bg-gradient-to-br from-indigo-500 to-sky-500 text-white font-semibold flex items-center justify-center`}
        >
          {isGroup ? <Users className="w-1/2 h-1/2" /> : initials}
        </div>
      )}

      {presence && presence !== 'invisible' && !isSaved && (
        <span
          title={presence}
          className={`absolute bottom-0 right-0 ${dotClass} rounded-full border-white dark:border-slate-900 ${
            PRESENCE_COLOR[presence] || PRESENCE_COLOR.online
          }`}
        />
      )}
    </div>
  );
}
