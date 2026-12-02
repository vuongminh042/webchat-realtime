import { useState } from 'react';
import { ArrowDownLeft, ArrowUpRight, Phone, PhoneMissed, Search, Video } from 'lucide-react';
import Avatar from '../../components/common/Avatar';
import { useApp } from '../../context/AppContext';

export default function CallsPage() {
  const { callHistory, startCall } = useApp();
  const [filter, setFilter] = useState('all'); // all | missed | video
  const [query, setQuery] = useState('');

  const filtered = callHistory
    .filter((c) => {
      if (filter === 'missed') return c.status === 'missed';
      if (filter === 'video') return c.type === 'video';
      return true;
    })
    .filter((c) => c.name.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 lg:p-8">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
              Lịch sử cuộc gọi
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Cuộc gọi thoại & video 1-1 hoặc nhóm đồng bộ giữa Web và Mobile App.
            </p>
          </div>
          <div className="flex items-center gap-1.5 p-1 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 self-start">
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'missed', label: 'Cuộc gọi nhỡ' },
              { id: 'video', label: 'Video Call' },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setFilter(t.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
                  filter === t.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm theo tên người gọi hoặc nhóm..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm outline-none focus:border-indigo-500"
          />
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-100 dark:divide-slate-800">
          {filtered.length === 0 ? (
            <p className="text-center py-12 text-sm text-slate-400">
              Không có lịch sử cuộc gọi phù hợp.
            </p>
          ) : (
            filtered.map((call) => (
              <div
                key={call.id}
                className="p-4 flex items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <Avatar
                    src={call.avatar}
                    name={call.name}
                    size="md"
                    isGroup={call.isGroup}
                  />
                  <div className="min-w-0">
                    <h3
                      className={`text-sm font-semibold truncate ${
                        call.status === 'missed'
                          ? 'text-rose-600 dark:text-rose-400'
                          : 'text-slate-900 dark:text-white'
                      }`}
                    >
                      {call.name}
                    </h3>
                    <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      {call.status === 'missed' ? (
                        <PhoneMissed className="w-3.5 h-3.5 text-rose-500" />
                      ) : call.direction === 'incoming' ? (
                        <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-500" />
                      ) : (
                        <ArrowUpRight className="w-3.5 h-3.5 text-indigo-500" />
                      )}
                      <span>{call.duration}</span>
                      <span>•</span>
                      <span>{call.time}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      startCall({
                        name: call.name,
                        avatar: call.avatar,
                        type: 'audio',
                        isGroup: call.isGroup,
                      })
                    }
                    className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-indigo-50 hover:text-indigo-600 transition cursor-pointer"
                    title="Gọi thoại"
                  >
                    <Phone className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      startCall({
                        name: call.name,
                        avatar: call.avatar,
                        type: 'video',
                        isGroup: call.isGroup,
                      })
                    }
                    className="p-2.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 transition cursor-pointer"
                    title="Gọi video"
                  >
                    <Video className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
