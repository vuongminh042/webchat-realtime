import { useState } from 'react';
import { BellOff, Check, CheckCheck, Edit, MessageSquarePlus, Pin, Search } from 'lucide-react';
import Avatar from '../../components/common/Avatar';
import ChatInfoDrawer from '../../components/chat/ChatInfoDrawer';
import { MediaLightbox } from '../../components/chat/ChatModals';
import ChatRoom from '../../components/chat/ChatRoom';
import { useApp } from '../../context/AppContext';

export default function ChatsPage() {
  const { conversations, messagesByConv, activeConvId, selectConversation } = useApp();

  const [filterTab, setFilterTab] = useState('all'); // all | unread | group | archived | spam
  const [searchQuery, setSearchQuery] = useState('');
  const [infoOpen, setInfoOpen] = useState(true);
  const [mobileInfoOpen, setMobileInfoOpen] = useState(false);
  const [mobileRoomOpen, setMobileRoomOpen] = useState(false);
  const [lightboxImage, setLightboxImage] = useState(null);

  const spamCount = conversations.filter((conversation) => conversation.isSpam).length;
  const filteredConversations = conversations
    .filter((c) => {
      if (filterTab === 'spam') return c.isSpam;
      if (filterTab === 'archived') return c.archived && !c.isSpam;
      if (c.archived || c.isSpam) return false;
      if (filterTab === 'unread') return c.unreadCount > 0;
      if (filterTab === 'group') return c.type === 'group';
      return true;
    })
    .filter((c) => c.name.toLowerCase().includes(searchQuery.toLowerCase()))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));

  const activeConversation =
    conversations.find((c) => c.id === activeConvId) || conversations[0];
  const activeMessages = messagesByConv[activeConversation?.id] || [];

  return (
    <div className="relative flex-1 flex h-full overflow-hidden">
      {/* Left Column: Conversation List */}
      <section
        className={`${
          mobileRoomOpen ? 'hidden lg:flex' : 'flex'
        } w-full lg:w-80 xl:w-96 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0`}
      >
        {/* Header & Search */}
        <div className="p-4 space-y-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between">
            <h1 className="text-xl font-bold font-display text-slate-900 dark:text-white">
              Tin nhắn
            </h1>
            <span className="text-[11px] text-slate-400">Tin nhắn đang được hoàn thiện</span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm cuộc trò chuyện, nhóm..."
              className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs sm:text-sm text-slate-900 dark:text-white placeholder:text-slate-400 outline-none focus:ring-2 focus:ring-indigo-500/30"
            />
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-1 text-xs font-semibold overflow-x-auto pb-0.5">
            {[
              { id: 'all', label: 'Tất cả' },
              { id: 'unread', label: 'Chưa đọc' },
              { id: 'group', label: 'Nhóm' },
              { id: 'archived', label: 'Lưu trữ' },
              { id: 'spam', label: 'Spam' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilterTab(tab.id)}
                className={`px-3 py-1.5 rounded-lg transition whitespace-nowrap cursor-pointer ${
                  filterTab === tab.id
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                {tab.label}
                {tab.id === 'spam' && spamCount > 0 && (
                  <span className="min-w-4 h-4 px-1 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-600 dark:text-rose-300 text-[10px] flex items-center justify-center">
                    {spamCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Conversations Feed */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {filteredConversations.length === 0 ? (
            <div className="text-center py-12 text-xs text-slate-400">
              {filterTab === 'spam'
                ? 'Chưa có hội thoại nào trong mục Spam.'
                : 'Không tìm thấy cuộc trò chuyện nào.'}
            </div>
          ) : (
            filteredConversations.map((conv) => {
              const isActive = conv.id === activeConversation?.id;
              return (
                <button
                  key={conv.id}
                  type="button"
                  onClick={() => {
                    selectConversation(conv.id);
                    setMobileRoomOpen(true);
                  }}
                  className={`w-full flex items-center gap-3 p-3 rounded-2xl text-left transition cursor-pointer ${
                    isActive
                      ? 'bg-indigo-50 dark:bg-indigo-950/50'
                      : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                  }`}
                >
                  <Avatar
                    src={conv.avatar}
                    name={conv.name}
                    size="md"
                    presence={conv.presence}
                    isGroup={conv.type === 'group'}
                    isSaved={conv.type === 'saved'}
                  />

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white truncate flex items-center gap-1">
                        {conv.name}
                        {conv.muted && <BellOff className="w-3 h-3 text-slate-400 shrink-0" />}
                      </span>
                      <span className="text-[11px] text-slate-400 shrink-0 flex items-center gap-1">
                        {conv.pinned && <Pin className="w-3 h-3 text-indigo-500" />}
                        {conv.lastMessageTime}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 mt-0.5">
                      <p className="text-xs truncate text-slate-500 dark:text-slate-400">
                        {conv.isTyping ? (
                          <span className="text-indigo-600 dark:text-indigo-400 font-medium">
                            {conv.typingText}
                          </span>
                        ) : conv.draft ? (
                          <span className="text-rose-500">
                            <Edit className="w-3 h-3 inline mr-1" />
                            Nháp: {conv.draft}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1">
                            {conv.lastSenderIsMe &&
                              (conv.lastMessageStatus === 'seen' ? (
                                <CheckCheck className="w-3.5 h-3.5 text-emerald-500 inline shrink-0" />
                              ) : (
                                <Check className="w-3.5 h-3.5 text-slate-400 inline shrink-0" />
                              ))}
                            {conv.lastMessagePreview}
                          </span>
                        )}
                      </p>

                      {conv.unreadCount > 0 && (
                        <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-indigo-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              );
            })
          )}
        </div>
      </section>

      {/* Center Column: Active Chat Room */}
      <main className={`${mobileRoomOpen ? 'flex' : 'hidden lg:flex'} flex-1 flex-col overflow-hidden`}>
        {activeConversation && (
          <ChatRoom
            conversation={activeConversation}
            messages={activeMessages}
            onBackMobile={() => setMobileRoomOpen(false)}
          onToggleInfo={() => {
            if (window.matchMedia('(min-width: 1280px)').matches) {
              setInfoOpen((open) => !open);
            } else {
              setMobileInfoOpen(true);
            }
          }}
          infoOpen={infoOpen || mobileInfoOpen}
            onPreviewImage={setLightboxImage}
          />
        )}
        {!activeConversation && (
          <div className="flex flex-1 flex-col items-center justify-center px-6 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-300">
              <MessageSquarePlus className="h-7 w-7" />
            </span>
            <h2 className="mt-4 text-base font-semibold text-slate-800 dark:text-slate-100">
              Chưa có cuộc trò chuyện
            </h2>
            <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
              Tin nhắn và danh bạ chưa được kết nối với máy chủ. Không có dữ liệu mẫu để hiển thị.
            </p>
          </div>
        )}
      </main>

      {/* Right Column: Info Drawer */}
      {infoOpen && activeConversation && (
        <div className="hidden xl:block h-full">
          <ChatInfoDrawer
            conversation={activeConversation}
            messages={activeMessages}
            onClose={() => setInfoOpen(false)}
            onPreviewImage={setLightboxImage}
          />
        </div>
      )}

      {mobileInfoOpen && activeConversation && (
        <div className="absolute inset-0 z-40 xl:hidden">
          <button
            type="button"
            aria-label="Đóng thông tin hội thoại"
            onClick={() => setMobileInfoOpen(false)}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-[1px]"
          />
          <div className="absolute inset-y-0 right-0 z-10 w-full max-w-sm shadow-2xl">
            <ChatInfoDrawer
              conversation={activeConversation}
              messages={activeMessages}
              onClose={() => setMobileInfoOpen(false)}
              onPreviewImage={setLightboxImage}
            />
          </div>
        </div>
      )}

      {lightboxImage && (
        <MediaLightbox imageUrl={lightboxImage} onClose={() => setLightboxImage(null)} />
      )}
    </div>
  );
}
