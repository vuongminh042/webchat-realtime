import { ArrowLeft, MessageSquareOff } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 p-4">
      <div className="text-center max-w-md space-y-4">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
          <MessageSquareOff className="w-8 h-8" />
        </div>
        <h1 className="text-4xl font-extrabold font-display text-slate-900 dark:text-white">
          404
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          Trang hoặc cuộc trò chuyện bạn đang tìm kiếm không tồn tại hoặc đã bị di chuyển.
        </p>
        <Link
          to="/chats"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition"
        >
          <ArrowLeft className="w-4 h-4" />
          Quay về Tin nhắn
        </Link>
      </div>
    </div>
  );
}
