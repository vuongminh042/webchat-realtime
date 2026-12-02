import { useState } from 'react';
import {
  Archive,
  Ban,
  Bell,
  BellOff,
  Crown,
  FileText,
  Image as ImageIcon,
  Link2,
  Pin,
  QrCode,
  Shield,
  Users,
  X,
} from 'lucide-react';
import Avatar from '../common/Avatar';
import { useApp } from '../../context/AppContext';
import { InviteGroupModal } from './ChatModals';

export default function ChatInfoDrawer({ conversation, messages, onClose, onPreviewImage }) {
  const { contacts, toggleConversationProp, toggleBlockContact, setConversations, addToast } = useApp();
  const [mediaTab, setMediaTab] = useState('media'); // media | files | links
  const [inviteOpen, setInviteOpen] = useState(false);

  const contact =
    conversation.type === 'direct'
      ? contacts.find((c) => c.id === conversation.participantId)
      : null;

  const sharedMedia = messages.flatMap((message) => [
    ...(message.images || []).map((src, index) => ({
      id: `${message.id}-image-${index}`,
      type: 'image',
      src,
    })),
    ...(message.type === 'video' && message.videoUrl
      ? [{ id: `${message.id}-video`, type: 'video', src: message.videoUrl }]
      : []),
  ]);
  const sharedFiles = messages.filter((m) => m.type === 'file' && m.file);
  const sharedLinks = messages.flatMap((message) => {
    const matches = (message.text || '').match(/https?:\/\/[^\s]+/gi) || [];
    return matches.map((match) => ({
      url: match.replace(/[),.!?;:]+$/, ''),
      senderName: message.senderName || conversation.name,
      time: message.time,
      id: message.id,
    }));
  }).filter((link, index, links) => links.findIndex((item) => item.url === link.url) === index);

  return (
    <aside className="w-80 xl:w-84 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col h-full shrink-0 overflow-y-auto">
      <div className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
        <h3 className="text-sm font-bold text-slate-900 dark:text-white">
          {conversation.type === 'group' ? 'Thông tin nhóm' : 'Thông tin hội thoại'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Profile Header */}
      <div className="p-5 text-center border-b border-slate-100 dark:border-slate-800">
        <div className="flex justify-center mb-3">
          <Avatar
            src={conversation.avatar}
            name={conversation.name}
            size="xl"
            presence={conversation.presence}
            isGroup={conversation.type === 'group'}
            isSaved={conversation.type === 'saved'}
          />
        </div>
        <h4 className="text-base font-bold text-slate-900 dark:text-white">
          {conversation.name}
        </h4>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
          {conversation.type === 'group'
            ? `${conversation.members?.length || 0} thành viên`
            : contact?.statusText
              ? `${contact.statusEmoji || ''} ${contact.statusText}`
              : conversation.lastSeen}
        </p>

        {/* Quick Action Buttons */}
        <div className="flex items-center justify-center gap-4 mt-4">
          <button
            type="button"
            onClick={() => toggleConversationProp(conversation.id, 'muted')}
            className="flex flex-col items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <span className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center hover:bg-indigo-50 dark:hover:bg-indigo-950/60">
              {conversation.muted ? <Bell className="w-4 h-4" /> : <BellOff className="w-4 h-4" />}
            </span>
            {conversation.muted ? 'Bật TB' : 'Tắt TB'}
          </button>

          <button
            type="button"
            onClick={() => toggleConversationProp(conversation.id, 'pinned')}
            className="flex flex-col items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <span
              className={`w-9 h-9 rounded-full flex items-center justify-center ${conversation.pinned
                ? 'bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400'
                : 'bg-slate-100 dark:bg-slate-800'
                }`}
            >
              <Pin className="w-4 h-4" />
            </span>
            {conversation.pinned ? 'Bỏ ghim' : 'Ghim chat'}
          </button>

          <button
            type="button"
            onClick={() => toggleConversationProp(conversation.id, 'archived')}
            className="flex flex-col items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer"
          >
            <span className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center hover:bg-indigo-50 dark:hover:bg-indigo-950/60">
              <Archive className="w-4 h-4" />
            </span>
            {conversation.archived ? 'Bỏ lưu trữ' : 'Lưu trữ'}
          </button>

          {conversation.type === 'group' && (
            <button
              type="button"
              onClick={() => setInviteOpen(true)}
              className="flex flex-col items-center gap-1 text-[11px] text-slate-600 dark:text-slate-300 cursor-pointer"
            >
              <span className="w-9 h-9 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center hover:bg-indigo-50 dark:hover:bg-indigo-950/60">
                <QrCode className="w-4 h-4" />
              </span>
              Link mời
            </button>
          )}
        </div>
      </div>

      {/* Group Members & Permissions */}
      {conversation.type === 'group' && (
        <div className="p-4 border-b border-slate-100 dark:border-slate-800 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              Thành viên ({conversation.members?.length || 0})
            </span>
          </div>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {(conversation.members || []).map((m) => (
              <div key={m.id} className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5 min-w-0">
                  <Avatar src={m.avatar} name={m.name} size="xs" presence={m.presence} />
                  <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate">
                    {m.name}
                  </span>
                </div>
                {m.role === 'owner' && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 text-[10px] font-semibold">
                    <Crown className="w-2.5 h-2.5" /> Trưởng nhóm
                  </span>
                )}
                {m.role === 'admin' && (
                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 text-[10px] font-semibold">
                    <Shield className="w-2.5 h-2.5" /> Phó nhóm
                  </span>
                )}
              </div>
            ))}
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs">
            <span className="text-slate-600 dark:text-slate-300">Chỉ quản trị viên gửi được tin nhắn</span>
            <button
              type="button"
              onClick={() => {
                setConversations((prev) =>
                  prev.map((c) =>
                    c.id === conversation.id
                      ? { ...c, onlyAdminCanSend: !c.onlyAdminCanSend }
                      : c
                  )
                );
                addToast('Đã cập nhật quyền nhắn tin nhóm.', 'success');
              }}
              className={`relative inline-flex h-5 w-9 rounded-full transition cursor-pointer ${conversation.onlyAdminCanSend ? 'bg-indigo-600' : 'bg-slate-300 dark:bg-slate-700'
                }`}
            >
              <span
                className={`inline-block h-4 w-4 m-0.5 rounded-full bg-white transition ${conversation.onlyAdminCanSend ? 'translate-x-4' : 'translate-x-0'
                  }`}
              />
            </button>
          </div>
        </div>
      )}

      {/* Shared Media / Files / Links */}
      <div className="p-4 flex-1 space-y-3">
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-semibold">
          {[
            { id: 'media', label: 'Ảnh', icon: ImageIcon },
            { id: 'files', label: 'File', icon: FileText },
            { id: 'links', label: 'Link', icon: Link2 },
          ].map((t) => {
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setMediaTab(t.id)}
                className={`flex items-center justify-center gap-1 py-1.5 rounded-lg cursor-pointer transition ${mediaTab === t.id
                  ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-400 shadow-sm'
                  : 'text-slate-500 dark:text-slate-400'
                  }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {t.label}
              </button>
            );
          })}
        </div>

        {mediaTab === 'media' && (
          <div className="grid grid-cols-3 gap-1.5">
            {sharedMedia.length === 0 ? (
              <p className="col-span-3 text-center text-xs text-slate-400 py-6">
                Chưa có ảnh/video nào
              </p>
            ) : (
              sharedMedia.map((media) => (
                <div
                  key={media.id}
                  className="aspect-square rounded-lg overflow-hidden bg-slate-100 dark:bg-slate-800"
                >
                  {media.type === 'video' ? (
                    <video
                      src={media.src}
                      controls
                      playsInline
                      preload="metadata"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <button
                      type="button"
                      onClick={() => onPreviewImage(media.src)}
                      aria-label="Xem ảnh đã chia sẻ"
                      className="w-full h-full hover:opacity-90 cursor-pointer"
                    >
                      <img src={media.src} alt="" className="w-full h-full object-cover" />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        )}

        {mediaTab === 'files' && (
          <div className="space-y-2">
            {sharedFiles.length === 0 ? (
              <p className="text-center text-xs text-slate-400 py-6">Chưa có tệp tài liệu</p>
            ) : (
              sharedFiles.map((f) => (
                <div
                  key={f.id}
                  className="flex items-center gap-2.5 p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40"
                >
                  <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 text-[10px] font-bold flex items-center justify-center shrink-0">
                    {f.file.ext}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 truncate">
                      {f.file.name}
                    </p>
                    <p className="text-[10px] text-slate-400">{f.file.size}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {mediaTab === 'links' && (
          sharedLinks.length === 0 ? (
            <div className="text-center text-xs text-slate-400 py-6">
              Chưa có liên kết nào được chia sẻ.
            </div>
          ) : (
            <div className="space-y-2">
              {sharedLinks.map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                  className="block rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 p-3 hover:border-indigo-300 dark:hover:border-indigo-700"
                >
                  <span className="block truncate text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    {link.url}
                  </span>
                  <span className="mt-1 block text-[10px] text-slate-400">
                    {link.senderName} · {link.time}
                  </span>
                </a>
              ))}
            </div>
          )
        )}
      </div>

      {/* Block action for 1-1 */}
      {contact && (
        <div className="p-4 border-t border-slate-100 dark:border-slate-800">
          <button
            type="button"
            onClick={() => toggleBlockContact(contact.id)}
            className="w-full py-2.5 px-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
          >
            <Ban className="w-4 h-4" />
            {contact.isBlocked ? 'Bỏ chặn người dùng này' : 'Chặn người dùng này'}
          </button>
        </div>
      )}

      {inviteOpen && (
        <InviteGroupModal conversation={conversation} onClose={() => setInviteOpen(false)} />
      )}
    </aside>
  );
}
