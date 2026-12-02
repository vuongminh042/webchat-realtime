import { useEffect, useState } from 'react';
import { Maximize2, Mic, MicOff, Minimize2, MonitorUp, PhoneOff, Video, VideoOff } from 'lucide-react';
import Avatar from '../common/Avatar';
import { useApp } from '../../context/AppContext';

export default function ActiveCallModal() {
  const { activeCall, endCall, addToast } = useApp();
  const [micOn, setMicOn] = useState(true);
  const [camOn, setCamOn] = useState(activeCall?.type === 'video');
  const [minimized, setMinimized] = useState(false);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, []);

  if (!activeCall) return null;

  const mins = String(Math.floor(seconds / 60)).padStart(2, '0');
  const secs = String(seconds % 60).padStart(2, '0');

  if (minimized) {
    return (
      <div className="fixed bottom-20 md:bottom-6 right-4 z-[85] w-64 bg-slate-900 text-white rounded-2xl border border-slate-700 shadow-2xl p-3 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <Avatar src={activeCall.avatar} name={activeCall.name} size="sm" isGroup={activeCall.isGroup} />
          <div className="min-w-0">
            <p className="text-xs font-bold truncate">{activeCall.name}</p>
            <p className="text-[11px] text-emerald-400 font-mono">
              {mins}:{secs}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setMinimized(false)}
            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 cursor-pointer"
          >
            <Maximize2 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={endCall}
            className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 cursor-pointer"
          >
            <PhoneOff className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[85] bg-slate-950/95 backdrop-blur-xl flex flex-col justify-between p-6 text-white">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-slate-300">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>Mã hóa đầu cuối • WebRTC</span>
        </div>
        <button
          type="button"
          onClick={() => setMinimized(true)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-medium cursor-pointer"
        >
          <Minimize2 className="w-4 h-4" />
          Thu nhỏ (PiP)
        </button>
      </div>

      <div className="flex flex-col items-center justify-center text-center space-y-4 my-auto">
        <div className="relative">
          <div className="absolute -inset-4 rounded-full bg-indigo-500/20 animate-ping" />
          <Avatar
            src={activeCall.avatar}
            name={activeCall.name}
            size="2xl"
            isGroup={activeCall.isGroup}
            className="relative ring-4 ring-indigo-500/40 rounded-full"
          />
        </div>
        <div>
          <h2 className="text-2xl font-bold font-display">{activeCall.name}</h2>
          <p className="text-sm text-emerald-400 font-mono mt-1">
            {activeCall.type === 'video' ? 'Video Call' : 'Voice Call'} • {mins}:{secs}
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center gap-4 pb-4">
        <button
          type="button"
          onClick={() => setMicOn(!micOn)}
          className={`w-13 h-13 rounded-full flex items-center justify-center transition cursor-pointer ${
            micOn ? 'bg-white/15 hover:bg-white/25' : 'bg-rose-500/90'
          }`}
          title={micOn ? 'Tắt Mic' : 'Bật Mic'}
        >
          {micOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
        </button>

        <button
          type="button"
          onClick={() => setCamOn(!camOn)}
          className={`w-13 h-13 rounded-full flex items-center justify-center transition cursor-pointer ${
            camOn ? 'bg-white/15 hover:bg-white/25' : 'bg-slate-800'
          }`}
          title={camOn ? 'Tắt Camera' : 'Bật Camera'}
        >
          {camOn ? <Video className="w-5 h-5" /> : <VideoOff className="w-5 h-5" />}
        </button>

        <button
          type="button"
          onClick={() => addToast('Đã bật chế độ chia sẻ màn hình (Demo UI).', 'info')}
          className="w-13 h-13 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition cursor-pointer"
          title="Chia sẻ màn hình"
        >
          <MonitorUp className="w-5 h-5" />
        </button>

        <button
          type="button"
          onClick={endCall}
          className="w-14 h-14 rounded-full bg-rose-600 hover:bg-rose-700 flex items-center justify-center shadow-lg shadow-rose-600/40 transition cursor-pointer"
          title="Kết thúc cuộc gọi"
        >
          <PhoneOff className="w-6 h-6" />
        </button>
      </div>
    </div>
  );
}
