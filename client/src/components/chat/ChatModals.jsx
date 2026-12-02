import { useRef, useState } from 'react';
import { BarChart3, Camera, Check, Copy, ImagePlus, Plus, Send, Trash2, Users, X } from 'lucide-react';
import Avatar from '../common/Avatar';
import QrCodeSvg from '../common/QrCodeSvg';
import { useApp } from '../../context/AppContext';

export function CreateGroupModal({ onClose }) {
  const { contacts, createGroup, addToast } = useApp();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [avatar, setAvatar] = useState('');
  const [selectedIds, setSelectedIds] = useState([]);
  const avatarInputRef = useRef(null);

  const availableContacts = contacts.filter((c) => !c.isBlocked);

  const toggleMember = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      addToast('Vui lòng chọn một tệp hình ảnh.', 'error');
      e.target.value = '';
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      addToast('Ảnh đại diện không được vượt quá 5 MB.', 'error');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setAvatar(reader.result);
    };
    reader.onerror = () => addToast('Không thể đọc ảnh này. Vui lòng thử ảnh khác.', 'error');
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      addToast('Vui lòng nhập tên nhóm.', 'error');
      return;
    }
    if (selectedIds.length === 0) {
      addToast('Hãy chọn ít nhất 1 thành viên.', 'error');
      return;
    }
    createGroup({
      name: name.trim(),
      description: description.trim(),
      memberIds: selectedIds,
      avatar,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-500" />
            Tạo nhóm trò chuyện mới
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto">
          <div className="flex flex-col items-center text-center">
            <button
              type="button"
              onClick={() => avatarInputRef.current?.click()}
              aria-label={avatar ? 'Đổi ảnh đại diện nhóm' : 'Tải ảnh đại diện nhóm lên'}
              className="relative rounded-full focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-indigo-500/25"
            >
              <Avatar src={avatar} name={name || 'Nhóm mới'} size="lg" isGroup />
              <span className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-indigo-600 text-white shadow-md dark:border-slate-900">
                <Camera className="h-3.5 w-3.5" />
              </span>
            </button>
            <p className="mt-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
              Ảnh đại diện nhóm
            </p>
            <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
              Tùy chọn · PNG, JPG hoặc ảnh khác · tối đa 5 MB
            </p>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => avatarInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/50"
              >
                {avatar ? <Camera className="h-3.5 w-3.5" /> : <ImagePlus className="h-3.5 w-3.5" />}
                {avatar ? 'Đổi ảnh' : 'Tải ảnh lên'}
              </button>
              {avatar && (
                <button
                  type="button"
                  onClick={() => setAvatar('')}
                  className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-3.5 w-3.5" /> Gỡ ảnh
                </button>
              )}
            </div>
            <input
              ref={avatarInputRef}
              type="file"
              accept="image/*"
              onChange={handleAvatarChange}
              className="hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Tên nhóm
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="VD: Dự án React Native 2026"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Mô tả nhóm (tuỳ chọn)
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Mục đích của nhóm..."
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
              Chọn thành viên ({selectedIds.length} đã chọn)
            </label>
            <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
              {availableContacts.map((c) => {
                const selected = selectedIds.includes(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => toggleMember(c.id)}
                    className={`w-full flex items-center justify-between p-2.5 rounded-xl border text-left transition cursor-pointer ${
                      selected
                        ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Avatar src={c.avatar} name={c.displayName} size="sm" presence={c.presence} />
                      <div>
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">
                          {c.displayName}
                        </p>
                        <p className="text-[11px] text-slate-400">@{c.username}</p>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                        selected
                          ? 'bg-indigo-600 border-indigo-600 text-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
          >
            Tạo nhóm ngay
          </button>
        </div>
      </form>
    </div>
  );
}

export function CreatePollModal({ convId, onClose }) {
  const { sendMessage, addToast } = useApp();
  const [question, setQuestion] = useState('');
  const [options, setOptions] = useState(['', '']);
  const [multiSelect, setMultiSelect] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    const validOpts = options.map((o) => o.trim()).filter(Boolean);
    if (!question.trim() || validOpts.length < 2) {
      addToast('Cần nhập câu hỏi và ít nhất 2 lựa chọn.', 'error');
      return;
    }
    sendMessage(convId, {
      type: 'poll',
      question: question.trim(),
      multiSelect,
      options: validOpts.map((text, idx) => ({
        id: `opt_${Date.now()}_${idx}`,
        text,
        votes: 0,
        votedByMe: false,
      })),
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold font-display text-slate-900 dark:text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-500" />
            Tạo bình chọn nhóm
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
              Câu hỏi bình chọn
            </label>
            <input
              type="text"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="VD: Cuối tuần team mình đi ăn ở đâu?"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-indigo-500"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
              Các lựa chọn
            </label>
            {options.map((opt, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={opt}
                  onChange={(e) =>
                    setOptions((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                  }
                  placeholder={`Phương án ${idx + 1}`}
                  className="flex-1 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-indigo-500"
                />
                {options.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setOptions((prev) => prev.filter((_, i) => i !== idx))}
                    className="p-2 text-slate-400 hover:text-rose-500 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
            {options.length < 5 && (
              <button
                type="button"
                onClick={() => setOptions((prev) => [...prev, ''])}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline pt-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                Thêm lựa chọn
              </button>
            )}
          </div>

          <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={multiSelect}
              onChange={(e) => setMultiSelect(e.target.checked)}
              className="rounded border-slate-300 text-indigo-600"
            />
            Cho phép thành viên chọn nhiều đáp án
          </label>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-100 dark:border-slate-800 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
          >
            Gửi bình chọn
          </button>
        </div>
      </form>
    </div>
  );
}

export function ForwardModal({ message, onClose }) {
  const { conversations, sendMessage, addToast } = useApp();
  const [sentIds, setSentIds] = useState([]);

  const handleForward = (convId, convName) => {
    sendMessage(convId, {
      type: message.type === 'poll' ? 'text' : message.type,
      text:
        message.text ||
        (message.type === 'poll' ? `📊 Bình chọn: ${message.question}` : ''),
      images: message.images,
      imageFiles: message.imageFiles,
      videoUrl: message.videoUrl,
      file: message.file,
      sticker: message.sticker,
      forwardedFrom: message.senderName,
    });
    setSentIds((prev) => [...prev, convId]);
    addToast(`Đã chuyển tiếp tới ${convName}.`, 'success');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-md w-full overflow-hidden shadow-2xl">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100 dark:border-slate-800">
          <h3 className="text-base font-bold font-display text-slate-900 dark:text-white">
            Chuyển tiếp tin nhắn
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="p-4 space-y-2 max-h-80 overflow-y-auto">
          {conversations.map((conv) => {
            const isSent = sentIds.includes(conv.id);
            return (
              <div
                key={conv.id}
                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <Avatar
                    src={conv.avatar}
                    name={conv.name}
                    size="sm"
                    isGroup={conv.type === 'group'}
                    isSaved={conv.type === 'saved'}
                  />
                  <span className="text-sm font-medium text-slate-900 dark:text-white truncate">
                    {conv.name}
                  </span>
                </div>
                <button
                  type="button"
                  disabled={isSent}
                  onClick={() => handleForward(conv.id, conv.name)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 cursor-pointer ${
                    isSent
                      ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400'
                      : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                  }`}
                >
                  {isSent ? (
                    <>
                      <Check className="w-3.5 h-3.5" /> Đã gửi
                    </>
                  ) : (
                    <>
                      <Send className="w-3 h-3" /> Gửi
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function MediaLightbox({ imageUrl, onClose }) {
  return (
    <div
      className="fixed inset-0 z-[80] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
      onClick={onClose}
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-white/20 text-white cursor-pointer"
      >
        <X className="w-6 h-6" />
      </button>
      <img
        src={imageUrl}
        alt="Preview"
        onClick={(e) => e.stopPropagation()}
        className="max-w-full max-h-[88vh] rounded-2xl shadow-2xl object-contain"
      />
    </div>
  );
}

export function InviteGroupModal({ conversation, onClose }) {
  const { addToast } = useApp();
  const link = `https://${conversation.inviteCode || 'pulse.chat/g/team'}`;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full p-6 text-center space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-slate-900 dark:text-white">
            Mời tham gia nhóm
          </h3>
          <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          Quét mã QR hoặc gửi đường dẫn bên dưới để bạn bè tham gia{' '}
          <strong className="text-slate-800 dark:text-slate-200">{conversation.name}</strong>.
        </p>
        <QrCodeSvg seed={link} size={156} />
        <div className="flex items-center gap-2 p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
          <span className="text-xs font-mono text-slate-700 dark:text-slate-200 truncate flex-1 text-left px-1">
            {link}
          </span>
          <button
            type="button"
            onClick={() => {
              navigator.clipboard?.writeText(link);
              addToast('Đã sao chép liên kết mời nhóm!', 'success');
            }}
            className="px-2.5 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
          >
            <Copy className="w-3.5 h-3.5" />
            Copy
          </button>
        </div>
      </div>
    </div>
  );
}
