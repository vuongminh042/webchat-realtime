import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BarChart3,
  Check,
  CheckCheck,
  Clock,
  Download,
  Edit3,
  FileText,
  Forward,
  Image as ImageIcon,
  Mic,
  PanelRight,
  Phone,
  Pin,
  Play,
  Pause,
  Plus,
  Reply,
  Search,
  Send,
  ShieldAlert,
  Smile,
  Sparkles,
  Trash2,
  Video,
  X,
} from 'lucide-react';
import Avatar from '../common/Avatar';
import { useApp } from '../../context/AppContext';
import { CreatePollModal, ForwardModal } from './ChatModals';

const QUICK_EMOJIS = ['❤️', '👍', '😂', '😮', '😢', '🔥', '🎉', '💯'];
const COMPOSER_EMOJIS = ['😊', '😂', '❤️', '🔥', '👍', '🎉', '🚀', '✨', '😍', '🤔', '👏', '🙏'];
const STICKER_SET = ['🐱', '🐼', '🐸', '🐻', '🦊', '🐰', '🐵', '🐣', '🦄', '🐳', '🥳', '💖'];

function renderLinkedText(text, isMe) {
  const urlPattern = /(https?:\/\/[^\s<]+|www\.[^\s<]+)/gi;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = urlPattern.exec(text)) !== null) {
    const rawUrl = match[0];
    const trailingPunctuation = rawUrl.match(/[),.!?;:\]}]+$/)?.[0] || '';
    const url = trailingPunctuation ? rawUrl.slice(0, -trailingPunctuation.length) : rawUrl;
    if (!url) continue;

    parts.push(text.slice(lastIndex, match.index));
    const href = url.toLowerCase().startsWith('www.') ? `https://${url}` : url;
    parts.push(
      <a
        key={`${match.index}-${url}`}
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        className={`break-all underline underline-offset-2 hover:opacity-80 ${
          isMe ? 'text-white' : 'text-indigo-600 dark:text-indigo-400'
        }`}
      >
        {url}
      </a>
    );
    if (trailingPunctuation) parts.push(trailingPunctuation);
    lastIndex = match.index + rawUrl.length;
  }

  parts.push(text.slice(lastIndex));
  return parts;
}

function downloadAttachment(src, fileName) {
  if (!src) return;

  const triggerDownload = (url, shouldRevoke = false) => {
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.rel = 'noopener noreferrer';
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (shouldRevoke) window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  fetch(src)
    .then((response) => {
      if (!response.ok) throw new Error('Download failed');
      return response.blob();
    })
    .then((blob) => triggerDownload(URL.createObjectURL(blob), true))
    .catch(() => triggerDownload(src));
}

function DownloadButton({ src, fileName, className = '' }) {
  return (
    <button
      type="button"
      disabled={!src}
      onClick={() => downloadAttachment(src, fileName)}
      title={src ? 'Tải xuống' : 'Tệp mẫu chưa có dữ liệu để tải'}
      aria-label={src ? `Tải xuống ${fileName}` : 'Không có dữ liệu tải xuống'}
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
        src ? 'hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer' : 'opacity-40 cursor-not-allowed'
      } ${className}`}
    >
      <Download className="h-4 w-4" />
    </button>
  );
}

export default function ChatRoom({
  conversation,
  messages,
  onBackMobile,
  onToggleInfo,
  infoOpen,
  onPreviewImage,
}) {
  const {
    user,
    preferences,
    sendMessage,
    toggleReaction,
    editMessage,
    deleteMessage,
    togglePinMessage,
    votePoll,
    startCall,
    addToast,
    toggleConversationSpam,
  } = useApp();

  const [inputText, setInputText] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [editingMsg, setEditingMsg] = useState(null);
  const [forwardMsg, setForwardMsg] = useState(null);
  const [pollOpen, setPollOpen] = useState(false);
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showStickerPicker, setShowStickerPicker] = useState(false);
  const [showAttachMenu, setShowAttachMenu] = useState(false);
  const [inChatSearchOpen, setInChatSearchOpen] = useState(false);
  const [inChatQuery, setInChatQuery] = useState('');
  const [playingVoiceId, setPlayingVoiceId] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [mentionQuery, setMentionQuery] = useState('');
  const [reactionBarMsgId, setReactionBarMsgId] = useState(null);

  const feedEndRef = useRef(null);
  const fileUploadRef = useRef(null);
  const mediaUploadRef = useRef(null);

  useEffect(() => {
    feedEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [conversation.id, messages.length]);

  const pinnedMessages = messages.filter((m) => m.pinned && m.type !== 'recalled');
  const latestPinned = pinnedMessages[pinnedMessages.length - 1];

  const filteredMessages = inChatQuery.trim()
    ? messages.filter((m) =>
        (m.text || m.question || m.file?.name || '')
          .toLowerCase()
          .includes(inChatQuery.toLowerCase())
      )
    : messages;

  const handleInputChange = (e) => {
    const val = e.target.value;
    setInputText(val);
    if (conversation.type === 'group') {
      const match = val.match(/@([\w\sÀ-ỹ]*)$/);
      setMentionQuery(match ? match[1] : '');
    } else {
      setMentionQuery('');
    }
  };

  const handleSend = (e) => {
    e?.preventDefault();
    const trimmed = inputText.trim();
    if (!trimmed) return;

    if (editingMsg) {
      editMessage(conversation.id, editingMsg.id, trimmed);
      setEditingMsg(null);
      setInputText('');
      return;
    }

    sendMessage(conversation.id, {
      type: 'text',
      text: trimmed,
      replyTo: replyTo
        ? {
            id: replyTo.id,
            senderName: replyTo.senderName || 'Tin nhắn',
            text: replyTo.text || (replyTo.type === 'image' ? '[Hình ảnh]' : '[Đính kèm]'),
          }
        : undefined,
    });
    setInputText('');
    setReplyTo(null);
    setMentionQuery('');
    setShowEmojiPicker(false);
    setShowStickerPicker(false);
    setShowAttachMenu(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey && preferences.enterToSend) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleMediaUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isVideo = file.type.startsWith('video/');
    if (!isVideo && !file.type.startsWith('image/')) {
      addToast('Vui lòng chọn ảnh hoặc video.', 'error');
      e.target.value = '';
      return;
    }
    if (file.size > 20 * 1024 * 1024) {
      addToast('Ảnh hoặc video không được vượt quá 20 MB.', 'error');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      sendMessage(
        conversation.id,
        isVideo
          ? {
              type: 'video',
              text: '',
              videoUrl: reader.result,
              file: {
                name: file.name,
                size: `${(file.size / (1024 * 1024)).toFixed(2)} MB`,
                ext: file.name.split('.').pop()?.toUpperCase() || 'VIDEO',
              },
            }
          : {
              type: 'image',
              text: '',
              images: [reader.result],
              imageFiles: [{ name: file.name }],
            }
      );
    };
    reader.onerror = () => addToast('Không thể đọc tệp này. Vui lòng thử lại.', 'error');
    reader.readAsDataURL(file);
    e.target.value = '';
    setShowAttachMenu(false);
    setShowEmojiPicker(false);
    setShowStickerPicker(false);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 20 * 1024 * 1024) {
      addToast('Tệp không được vượt quá 20 MB.', 'error');
      e.target.value = '';
      return;
    }

    const ext = file.name.split('.').pop()?.toUpperCase() || 'FILE';
    const sizeMB = `${(file.size / (1024 * 1024)).toFixed(2)} MB`;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      sendMessage(conversation.id, {
        type: 'file',
        text: '',
        file: { name: file.name, size: sizeMB, ext, url: reader.result },
      });
    };
    reader.onerror = () => addToast('Không thể đọc tệp này. Vui lòng thử lại.', 'error');
    reader.readAsDataURL(file);
    e.target.value = '';
    setShowAttachMenu(false);
  };

  const handleSendMockVoice = () => {
    setIsRecording(false);
    setShowAttachMenu(false);
    sendMessage(conversation.id, {
      type: 'voice',
      duration: '0:12',
      text: '',
    });
    addToast('Đã gửi tin nhắn thoại.', 'success');
  };

  const handleSendSticker = (sticker) => {
    sendMessage(conversation.id, { type: 'sticker', sticker, text: sticker });
    setShowStickerPicker(false);
  };

  const renderStatusIcon = (status) => {
    if (status === 'sending') return <Clock className="w-3 h-3 text-slate-300" />;
    if (status === 'sent') return <Check className="w-3 h-3 text-indigo-200" />;
    if (status === 'delivered') return <CheckCheck className="w-3 h-3 text-indigo-200" />;
    return <CheckCheck className="w-3 h-3 text-emerald-300" />;
  };

  // Group mention suggestions
  const mentionCandidates =
    conversation.type === 'group' && mentionQuery !== ''
      ? (conversation.members || []).filter(
          (m) =>
            m.id !== user.id &&
            m.name.toLowerCase().includes(mentionQuery.toLowerCase())
        )
      : [];

  return (
    <div className="flex-1 flex flex-col h-full overflow-hidden relative">
      {/* Room Header */}
      <header className="px-4 py-3 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onBackMobile}
            className="lg:hidden p-1.5 -ml-1 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <Avatar
            src={conversation.avatar}
            name={conversation.name}
            size="md"
            presence={conversation.presence}
            isGroup={conversation.type === 'group'}
            isSaved={conversation.type === 'saved'}
          />

          <div className="min-w-0">
            <h2 className="text-sm sm:text-base font-bold text-slate-900 dark:text-white truncate">
              {conversation.name}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
              {conversation.isTyping ? (
                <span className="text-indigo-600 dark:text-indigo-400 font-medium">
                  {conversation.typingText}
                </span>
              ) : conversation.type === 'group' ? (
                `${conversation.members?.length || 0} thành viên • Nhóm realtime`
              ) : (
                conversation.lastSeen
              )}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
          {conversation.type !== 'saved' && (
            <button
              type="button"
              onClick={() => toggleConversationSpam(conversation.id)}
              aria-label={conversation.isSpam ? 'Bỏ đánh dấu Spam' : 'Đánh dấu Spam'}
              aria-pressed={Boolean(conversation.isSpam)}
              title={conversation.isSpam ? 'Bỏ đánh dấu Spam' : 'Đánh dấu Spam'}
              className={`p-2 rounded-xl transition cursor-pointer ${
                conversation.isSpam
                  ? 'bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400'
                  : 'text-slate-500 dark:text-slate-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 hover:text-rose-600 dark:hover:text-rose-400'
              }`}
            >
              <ShieldAlert className="w-5 h-5" />
            </button>
          )}
          {conversation.type !== 'saved' && (
            <>
              <button
                type="button"
                onClick={() =>
                  startCall({
                    name: conversation.name,
                    avatar: conversation.avatar,
                    type: 'audio',
                    isGroup: conversation.type === 'group',
                  })
                }
                title="Gọi thoại"
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 transition cursor-pointer"
              >
                <Phone className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  startCall({
                    name: conversation.name,
                    avatar: conversation.avatar,
                    type: 'video',
                    isGroup: conversation.type === 'group',
                  })
                }
                title="Gọi video"
                className="p-2 rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-indigo-600 transition cursor-pointer"
              >
                <Video className="w-5 h-5" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={() => setInChatSearchOpen(!inChatSearchOpen)}
            title="Tìm kiếm trong hội thoại"
            className={`p-2 rounded-xl transition cursor-pointer ${
              inChatSearchOpen
                ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <Search className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={onToggleInfo}
            title="Thông tin hội thoại"
            className={`p-2 rounded-xl transition cursor-pointer ${
              infoOpen
                ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            <PanelRight className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* In-chat Search Bar */}
      {inChatSearchOpen && (
        <div className="px-4 py-2 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0">
          <Search className="w-4 h-4 text-slate-400" />
          <input
            type="text"
            autoFocus
            value={inChatQuery}
            onChange={(e) => setInChatQuery(e.target.value)}
            placeholder="Tìm tin nhắn trong cuộc trò chuyện này..."
            className="flex-1 text-xs bg-transparent text-slate-800 dark:text-slate-200 outline-none"
          />
          {inChatQuery && (
            <span className="text-[11px] text-slate-400">
              {filteredMessages.length} kết quả
            </span>
          )}
          <button
            type="button"
            onClick={() => {
              setInChatSearchOpen(false);
              setInChatQuery('');
            }}
            className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Pinned Message Banner */}
      {latestPinned && (
        <div className="px-4 py-2 bg-indigo-50/80 dark:bg-indigo-950/40 border-b border-indigo-100 dark:border-indigo-900/60 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Pin className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
            <div className="min-w-0 text-xs">
              <span className="font-semibold text-indigo-700 dark:text-indigo-300 mr-1.5">
                Tin nhắn đã ghim ({pinnedMessages.length}):
              </span>
              <span className="text-slate-600 dark:text-slate-300 truncate">
                {latestPinned.text || latestPinned.file?.name || '[Đính kèm]'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => togglePinMessage(conversation.id, latestPinned.id)}
            className="text-[11px] text-slate-500 hover:text-rose-500 shrink-0 cursor-pointer"
          >
            Bỏ ghim
          </button>
        </div>
      )}

      {/* Message Feed */}
      <div className="flex-1 overflow-y-auto bg-slate-50 px-4 py-4 sm:px-6 dark:bg-slate-950">
        {filteredMessages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center text-slate-400 py-12">
            <p className="text-sm font-medium">Chưa có tin nhắn nào</p>
            <p className="text-xs mt-1">Hãy gửi lời chào để bắt đầu cuộc trò chuyện realtime!</p>
          </div>
        ) : (
          filteredMessages.map((msg, idx) => {
            const prevMsg = filteredMessages[idx - 1];
            const showDateDivider = !prevMsg || prevMsg.dateGroup !== msg.dateGroup;

            if (msg.type === 'system') {
              return (
                <div key={msg.id}>
                  {showDateDivider && (
                    <div className="flex justify-center my-3">
                      <span className="px-3 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                        {msg.dateGroup}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-center my-2">
                    <span className="px-3.5 py-1 rounded-full bg-slate-200/60 dark:bg-slate-800/80 text-xs text-slate-600 dark:text-slate-400">
                      {msg.text}
                    </span>
                  </div>
                </div>
              );
            }

            const isMe = msg.senderId === user.id;
            const totalPollVotes =
              msg.type === 'poll'
                ? msg.options.reduce((s, o) => s + o.votes, 0)
                : 0;

            return (
              <div key={msg.id}>
                {showDateDivider && (
                  <div className="flex justify-center my-3">
                    <span className="px-3 py-1 rounded-full bg-slate-200/70 dark:bg-slate-800 text-[11px] font-medium text-slate-600 dark:text-slate-400">
                      {msg.dateGroup}
                    </span>
                  </div>
                )}

                <div
                  className={`group flex items-end gap-2 ${
                    isMe ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {!isMe && (
                    <Avatar
                      src={msg.senderAvatar || conversation.avatar}
                      name={msg.senderName || conversation.name}
                      size="xs"
                      className="mb-1"
                    />
                  )}

                  {/* Hover Actions (Left side for my messages) */}
                  {isMe && msg.type !== 'recalled' && (
                    <div className="hidden group-hover:flex items-center gap-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-1.5 py-1 shadow-sm self-center">
                      <button
                        type="button"
                        onClick={() =>
                          setReactionBarMsgId(reactionBarMsgId === msg.id ? null : msg.id)
                        }
                        title="Thả cảm xúc"
                        className="p-1 text-slate-400 hover:text-amber-500 cursor-pointer"
                      >
                        <Smile className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setReplyTo(msg)}
                        title="Trả lời"
                        className="p-1 text-slate-400 hover:text-indigo-500 cursor-pointer"
                      >
                        <Reply className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingMsg(msg);
                          setInputText(msg.text || '');
                        }}
                        title="Chỉnh sửa"
                        className="p-1 text-slate-400 hover:text-indigo-500 cursor-pointer"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePinMessage(conversation.id, msg.id)}
                        title="Ghim"
                        className="p-1 text-slate-400 hover:text-indigo-500 cursor-pointer"
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMessage(conversation.id, msg.id, true)}
                        title="Thu hồi"
                        className="p-1 text-slate-400 hover:text-rose-500 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}

                  {/* Message Bubble */}
                  <div className="relative max-w-[78%] sm:max-w-[65%]">
                    {/* Quick Reaction Floating Picker */}
                    {reactionBarMsgId === msg.id && (
                      <div
                        className={`absolute -top-11 z-20 flex items-center gap-1 px-2 py-1.5 rounded-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 shadow-lg ${
                          isMe ? 'right-0' : 'left-0'
                        }`}
                      >
                        {QUICK_EMOJIS.map((em) => (
                          <button
                            key={em}
                            type="button"
                            onClick={() => {
                              toggleReaction(conversation.id, msg.id, em);
                              setReactionBarMsgId(null);
                            }}
                            className="hover:scale-125 transition text-base px-0.5 cursor-pointer"
                          >
                            {em}
                          </button>
                        ))}
                      </div>
                    )}

                    {!isMe && conversation.type === 'group' && (
                      <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1 ml-1">
                        {msg.senderName}
                      </p>
                    )}

                    <div
                      className={
                        ['sticker', 'image', 'video', 'file'].includes(msg.type)
                          ? 'bg-transparent p-0 shadow-none'
                          : `rounded-2xl px-3.5 py-2.5 text-sm shadow-xs ${
                              msg.type === 'recalled'
                                ? 'bg-slate-200/70 dark:bg-slate-800/70 text-slate-400 italic'
                                : isMe
                                  ? 'bg-indigo-600 text-white rounded-br-sm'
                                  : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200/80 dark:border-slate-800 rounded-bl-sm'
                            }`
                      }
                    >
                      {msg.forwardedFrom && (
                        <p className="text-[10px] opacity-75 italic mb-1 flex items-center gap-1">
                          <Forward className="w-3 h-3" /> Chuyển tiếp từ {msg.forwardedFrom}
                        </p>
                      )}

                      {/* Reply Quote */}
                      {msg.replyTo && (
                        <div
                          className={`mb-2 px-2.5 py-1.5 rounded-xl border-l-2 text-xs ${
                            isMe
                              ? 'bg-indigo-700/60 border-indigo-200 text-indigo-100'
                              : 'bg-slate-100 dark:bg-slate-800 border-indigo-500 text-slate-600 dark:text-slate-300'
                          }`}
                        >
                          <p className="font-semibold text-[11px]">{msg.replyTo.senderName}</p>
                          <p className="truncate opacity-85">{msg.replyTo.text}</p>
                        </div>
                      )}

                      {/* Images */}
                      {msg.images && msg.images.length > 0 && (
                        <div
                          className={`grid gap-1.5 mb-2 ${
                            msg.images.length > 1 ? 'grid-cols-2' : 'grid-cols-1'
                          }`}
                        >
                          {msg.images.map((img, i) => (
                            <div key={i} className="relative overflow-hidden rounded-xl">
                              <img
                                src={img}
                                alt=""
                                onClick={() => onPreviewImage(img)}
                                className="max-h-56 w-full object-cover cursor-pointer hover:opacity-95"
                              />
                              <DownloadButton
                                src={img}
                                fileName={msg.imageFiles?.[i]?.name || `image-${msg.id}-${i + 1}.jpg`}
                                className="absolute right-2 top-2 bg-slate-950/60 text-white hover:bg-slate-950/80"
                              />
                            </div>
                          ))}
                        </div>
                      )}

                      {msg.type === 'video' && msg.videoUrl && (
                        <div className="relative mb-2 w-fit max-w-full">
                          <video
                            src={msg.videoUrl}
                            controls
                            playsInline
                            preload="metadata"
                            aria-label={msg.file?.name || 'Video được chia sẻ'}
                            className="max-h-72 max-w-full rounded-xl bg-black"
                          />
                          <DownloadButton
                            src={msg.videoUrl}
                            fileName={msg.file?.name || `video-${msg.id}.mp4`}
                            className="absolute right-2 top-2 bg-slate-950/60 text-white hover:bg-slate-950/80"
                          />
                        </div>
                      )}

                      {/* File Attachment */}
                      {msg.type === 'file' && msg.file && (
                        <div
                          className={`flex items-center gap-3 p-2.5 rounded-xl mb-1.5 ${
                            isMe
                              ? 'bg-indigo-700/50'
                              : 'bg-slate-100 dark:bg-slate-800'
                          }`}
                        >
                          <div className="w-9 h-9 rounded-lg bg-white/20 dark:bg-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
                            <FileText className="w-4 h-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold truncate">{msg.file.name}</p>
                            <p className="text-[10px] opacity-75">
                              {msg.file.ext} • {msg.file.size}
                            </p>
                          </div>
                          <DownloadButton
                            src={msg.file.url}
                            fileName={msg.file.name}
                            className="text-current"
                          />
                        </div>
                      )}

                      {/* Voice Message */}
                      {msg.type === 'voice' && (
                        <div className="flex items-center gap-3 py-1 min-w-[190px]">
                          <button
                            type="button"
                            onClick={() =>
                              setPlayingVoiceId(playingVoiceId === msg.id ? null : msg.id)
                            }
                            className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer ${
                              isMe
                                ? 'bg-white text-indigo-600'
                                : 'bg-indigo-600 text-white'
                            }`}
                          >
                            {playingVoiceId === msg.id ? (
                              <Pause className="w-4 h-4" />
                            ) : (
                              <Play className="w-4 h-4 ml-0.5" />
                            )}
                          </button>
                          <div className="flex-1 flex items-center gap-0.5 h-6">
                            {[4, 8, 14, 10, 18, 12, 6, 16, 11, 7, 13, 9, 5, 11, 6].map(
                              (h, i) => (
                                <span
                                  key={i}
                                  style={{ height: `${h}px` }}
                                  className={`w-1 rounded-full ${
                                    isMe
                                      ? 'bg-indigo-200'
                                      : 'bg-indigo-400 dark:bg-indigo-500'
                                  } ${playingVoiceId === msg.id ? 'animate-pulse' : ''}`}
                                />
                              )
                            )}
                          </div>
                          <span className="text-[11px] font-mono opacity-85">{msg.duration}</span>
                        </div>
                      )}

                      {msg.type === 'sticker' && (
                        <div className="px-1 py-1 text-6xl leading-none drop-shadow-sm" aria-label="Sticker">
                          {msg.sticker || msg.text}
                        </div>
                      )}

                      {/* Poll Message */}
                      {msg.type === 'poll' && (
                        <div className="space-y-2.5 min-w-[230px]">
                          <p className="font-semibold text-sm">{msg.question}</p>
                          <div className="space-y-1.5">
                            {msg.options.map((opt) => {
                              const pct =
                                totalPollVotes > 0
                                  ? Math.round((opt.votes / totalPollVotes) * 100)
                                  : 0;
                              return (
                                <button
                                  key={opt.id}
                                  type="button"
                                  onClick={() => votePoll(conversation.id, msg.id, opt.id)}
                                  className={`relative w-full text-left px-3 py-2 rounded-xl border overflow-hidden transition cursor-pointer ${
                                    isMe
                                      ? 'border-indigo-400/50 bg-indigo-700/40'
                                      : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70'
                                  }`}
                                >
                                  <div
                                    style={{ width: `${pct}%` }}
                                    className={`absolute inset-y-0 left-0 transition-all ${
                                      isMe
                                        ? 'bg-white/20'
                                        : 'bg-indigo-500/15 dark:bg-indigo-500/25'
                                    }`}
                                  />
                                  <div className="relative flex items-center justify-between gap-2 text-xs">
                                    <span className="font-medium flex items-center gap-1.5">
                                      {opt.votedByMe && <Check className="w-3.5 h-3.5" />}
                                      {opt.text}
                                    </span>
                                    <span className="font-semibold opacity-80">
                                      {opt.votes} ({pct}%)
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                          <p className="text-[10px] opacity-75">
                            {totalPollVotes} lượt bình chọn • Nhấn để chọn
                          </p>
                        </div>
                      )}

                      {/* Text */}
                      {msg.text && msg.type !== 'sticker' && (
                        <p
                          className={`leading-relaxed whitespace-pre-wrap ${
                            ['image', 'video', 'file'].includes(msg.type)
                              ? 'mt-2 text-slate-700 dark:text-slate-200'
                              : ''
                          }`}
                        >
                          {renderLinkedText(msg.text, isMe)}
                        </p>
                      )}

                      {/* Meta Footer */}
                      <div
                        className={`flex items-center justify-end gap-1.5 mt-1 text-[10px] ${
                          ['image', 'video', 'sticker', 'file'].includes(msg.type)
                            ? 'text-slate-400 dark:text-slate-500'
                            : isMe
                              ? 'text-indigo-200'
                              : 'text-slate-400'
                        }`}
                      >
                        {msg.pinned && <Pin className="w-2.5 h-2.5" />}
                        {msg.edited && <span>Đã chỉnh sửa •</span>}
                        <span>{msg.time}</span>
                        {isMe && msg.type !== 'recalled' && renderStatusIcon(msg.status)}
                      </div>
                    </div>

                    {/* Reactions Row */}
                    {msg.reactions && msg.reactions.length > 0 && (
                      <div
                        className={`flex flex-wrap gap-1 mt-1 ${
                          isMe ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        {msg.reactions.map((r) => (
                          <button
                            key={r.emoji}
                            type="button"
                            onClick={() => toggleReaction(conversation.id, msg.id, r.emoji)}
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs border transition cursor-pointer ${
                              r.byMe
                                ? 'bg-indigo-50 dark:bg-indigo-950/60 border-indigo-300 dark:border-indigo-700 text-indigo-700 dark:text-indigo-300'
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            <span>{r.emoji}</span>
                            <span className="text-[10px] font-semibold">{r.count}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Hover Actions (Right side for incoming messages) */}
                  {!isMe && msg.type !== 'recalled' && (
                    <div className="hidden group-hover:flex items-center gap-0.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-1.5 py-1 shadow-sm self-center">
                      <button
                        type="button"
                        onClick={() =>
                          setReactionBarMsgId(reactionBarMsgId === msg.id ? null : msg.id)
                        }
                        title="Thả cảm xúc"
                        className="p-1 text-slate-400 hover:text-amber-500 cursor-pointer"
                      >
                        <Smile className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setReplyTo(msg)}
                        title="Trả lời"
                        className="p-1 text-slate-400 hover:text-indigo-500 cursor-pointer"
                      >
                        <Reply className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setForwardMsg(msg)}
                        title="Chuyển tiếp"
                        className="p-1 text-slate-400 hover:text-indigo-500 cursor-pointer"
                      >
                        <Forward className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => togglePinMessage(conversation.id, msg.id)}
                        title="Ghim"
                        className="p-1 text-slate-400 hover:text-indigo-500 cursor-pointer"
                      >
                        <Pin className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}

        {/* Typing Bubble */}
        {conversation.isTyping && (
          <div className="flex items-end gap-2">
            <Avatar src={conversation.avatar} name={conversation.name} size="xs" />
            <div className="px-4 py-3 rounded-2xl rounded-bl-sm bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-400 typing-dot-1" />
              <span className="w-2 h-2 rounded-full bg-slate-400 typing-dot-2" />
              <span className="w-2 h-2 rounded-full bg-slate-400 typing-dot-3" />
            </div>
          </div>
        )}

        <div ref={feedEndRef} />
      </div>

      {/* Composer Area */}
      <div className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 p-3 sm:px-5 relative shrink-0">
        {/* Mention Dropdown */}
        {mentionCandidates.length > 0 && (
          <div className="absolute bottom-full left-4 mb-2 w-64 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl shadow-xl p-1.5 z-30">
            {mentionCandidates.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setInputText((prev) => prev.replace(/@[\w\sÀ-ỹ]*$/, `@${m.name} `));
                  setMentionQuery('');
                }}
                className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-indigo-50 dark:hover:bg-indigo-950/50 text-left text-xs font-medium text-slate-800 dark:text-slate-200 cursor-pointer"
              >
                <Avatar src={m.avatar} name={m.name} size="xs" />
                <span>{m.name}</span>
              </button>
            ))}
          </div>
        )}

        {/* Emoji Picker */}
        {showEmojiPicker && (
          <div className="absolute bottom-full left-4 mb-2 p-2.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl flex flex-wrap gap-1.5 w-64 z-30">
            {COMPOSER_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setInputText((prev) => prev + em)}
                className="w-8 h-8 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-lg flex items-center justify-center cursor-pointer"
              >
                {em}
              </button>
            ))}
          </div>
        )}

        {/* Sticker Picker */}
        {showStickerPicker && (
          <div className="absolute bottom-full left-4 mb-2 w-64 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-800 dark:bg-slate-900 z-30">
            <p className="mb-2 text-xs font-semibold text-slate-500 dark:text-slate-400">Chọn sticker</p>
            <div className="grid grid-cols-4 gap-1">
              {STICKER_SET.map((sticker) => (
                <button
                  key={sticker}
                  type="button"
                  onClick={() => handleSendSticker(sticker)}
                  aria-label={`Gửi sticker ${sticker}`}
                  className="flex h-12 items-center justify-center rounded-xl text-3xl transition hover:bg-indigo-50 hover:scale-110 dark:hover:bg-slate-800 cursor-pointer"
                >
                  {sticker}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Attachment Menu */}
        {showAttachMenu && (
          <div className="absolute bottom-full left-4 mb-2 p-2 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl space-y-1 w-56 z-30 text-xs font-medium">
            <button
              type="button"
              onClick={() => {
                setShowAttachMenu(false);
                mediaUploadRef.current?.click();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <ImageIcon className="w-4 h-4 text-sky-500" />
              Ảnh hoặc video
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAttachMenu(false);
                fileUploadRef.current?.click();
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <FileText className="w-4 h-4 text-indigo-500" />
              Tệp / tài liệu
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAttachMenu(false);
                setShowStickerPicker(false);
                setShowEmojiPicker(true);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Smile className="w-4 h-4 text-amber-500" />
              Emoji
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAttachMenu(false);
                setShowEmojiPicker(false);
                setShowStickerPicker(true);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-fuchsia-500" />
              Sticker
            </button>
            <button
              type="button"
              onClick={() => {
                setShowAttachMenu(false);
                setShowEmojiPicker(false);
                setShowStickerPicker(false);
                setIsRecording(true);
              }}
              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Mic className="w-4 h-4 text-rose-500" />
              Tin nhắn thoại
            </button>
            {conversation.type === 'group' && (
              <button
                type="button"
                onClick={() => {
                  setShowAttachMenu(false);
                  setPollOpen(true);
                }}
                className="w-full flex items-center gap-2.5 px-3 py-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 cursor-pointer"
              >
                <BarChart3 className="w-4 h-4 text-emerald-500" />
                Tạo Bình chọn (Poll)
              </button>
            )}
          </div>
        )}

        <input
          ref={mediaUploadRef}
          type="file"
          accept="image/*,video/*"
          onChange={handleMediaUpload}
          className="hidden"
        />
        <input
          ref={fileUploadRef}
          type="file"
          onChange={handleFileUpload}
          className="hidden"
        />

        {/* Reply / Edit Bar */}
        {(replyTo || editingMsg) && (
          <div className="mb-2 px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-between gap-2 text-xs">
            <div className="border-l-2 border-indigo-500 pl-2.5 min-w-0">
              <p className="font-semibold text-indigo-600 dark:text-indigo-400">
                {editingMsg ? 'Đang chỉnh sửa tin nhắn' : `Đang trả lời ${replyTo.senderName}`}
              </p>
              <p className="text-slate-500 dark:text-slate-400 truncate">
                {(editingMsg || replyTo).text || '[Tệp đính kèm]'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                setReplyTo(null);
                setEditingMsg(null);
                if (editingMsg) setInputText('');
              }}
              className="p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Main Input Row */}
        {isRecording ? (
          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900">
            <div className="flex items-center gap-2.5 text-rose-600 dark:text-rose-400 text-sm font-semibold">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping" />
              Đang ghi âm tin nhắn thoại... (0:12)
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setIsRecording(false)}
                className="px-3 py-1.5 rounded-xl text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-white/60 cursor-pointer"
              >
                Hủy
              </button>
              <button
                type="button"
                onClick={handleSendMockVoice}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600 text-white text-xs font-semibold cursor-pointer"
              >
                Gửi Voice
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSend} className="flex items-end gap-2">
            <button
              type="button"
              onClick={() => {
                setShowAttachMenu(!showAttachMenu);
                setShowEmojiPicker(false);
                setShowStickerPicker(false);
              }}
              className="p-2.5 rounded-xl text-slate-500 hover:bg-indigo-50 dark:hover:bg-slate-800 hover:text-indigo-600 transition cursor-pointer"
              title={showAttachMenu ? 'Đóng mục gửi tin nhắn' : 'Thêm nội dung'}
              aria-label={showAttachMenu ? 'Đóng mục gửi tin nhắn' : 'Mở mục gửi tin nhắn'}
              aria-expanded={showAttachMenu}
            >
              <Plus className={`w-5 h-5 transition-transform ${showAttachMenu ? 'rotate-45' : ''}`} />
            </button>

            <div className="flex-1 flex items-end bg-slate-100 dark:bg-slate-800/80 rounded-2xl px-3.5 py-2 border border-transparent focus-within:border-indigo-500 transition">
              <textarea
                rows={1}
                value={inputText}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={`Nhắn tin tới ${conversation.name}...`}
                className="flex-1 bg-transparent text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none resize-none max-h-28 py-0.5"
              />
            </div>

            <button
              type="submit"
              disabled={!inputText.trim()}
              className={`p-2.5 rounded-xl text-white transition ${
                inputText.trim()
                  ? 'bg-indigo-600 hover:bg-indigo-700 shadow-sm shadow-indigo-600/25 cursor-pointer'
                  : 'bg-slate-300 dark:bg-slate-700 opacity-70 cursor-not-allowed'
              }`}
              title={inputText.trim() ? 'Gửi tin nhắn' : 'Nhập tin nhắn để gửi'}
              aria-label="Gửi tin nhắn"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        )}
      </div>

      {pollOpen && (
        <CreatePollModal convId={conversation.id} onClose={() => setPollOpen(false)} />
      )}
      {forwardMsg && (
        <ForwardModal message={forwardMsg} onClose={() => setForwardMsg(null)} />
      )}
    </div>
  );
}
