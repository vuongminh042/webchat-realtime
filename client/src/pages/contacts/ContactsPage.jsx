import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Ban,
  Check,
  MessageCircle,
  Phone,
  QrCode,
  Search,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import Avatar from '../../components/common/Avatar';
import QrCodeSvg from '../../components/common/QrCodeSvg';
import { useApp } from '../../context/AppContext';

export default function ContactsPage() {
  const navigate = useNavigate();
  const {
    user,
    contacts,
    friendRequests,
    suggestedUsers,
    acceptFriendRequest,
    declineFriendRequest,
    sendFriendRequest,
    toggleBlockContact,
    openOrCreateDirectChat,
    startCall,
  } = useApp();

  const [tab, setTab] = useState('friends'); // friends | requests | add | qr | blocked
  const [search, setSearch] = useState('');
  const [directoryQuery, setDirectoryQuery] = useState('');
  const [selectedContact, setSelectedContact] = useState(null);

  const activeFriends = contacts
    .filter((c) => !c.isBlocked)
    .filter(
      (c) =>
        c.displayName.toLowerCase().includes(search.toLowerCase()) ||
        c.username.toLowerCase().includes(search.toLowerCase())
    );

  const blockedFriends = contacts.filter((c) => c.isBlocked);
  const directoryCandidates = [
    ...contacts.filter((c) => !c.isBlocked),
    ...suggestedUsers,
    ...friendRequests.sent.map((request) => ({ ...request, id: request.userId })),
  ].filter((person, index, people) => people.findIndex((item) => item.id === person.id) === index);
  const normalizedDirectoryQuery = directoryQuery.trim().replace(/^@/, '').toLocaleLowerCase('vi-VN');
  const directoryResults = normalizedDirectoryQuery
    ? directoryCandidates.filter((person) => {
        const searchable = [person.displayName, person.username, person.email, person.phone]
          .filter(Boolean)
          .join(' ')
          .toLocaleLowerCase('vi-VN');
        const digits = directoryQuery.replace(/\D/g, '');
        return searchable.includes(normalizedDirectoryQuery) || (digits && (person.phone || '').replace(/\D/g, '').includes(digits));
      })
    : [];

  const handleMessage = (contact) => {
    openOrCreateDirectChat(contact);
    navigate('/chats');
  };

  return (
    <div className="flex-1 overflow-y-auto bg-slate-50 dark:bg-slate-950 p-4 sm:p-6 lg:p-8">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold font-display text-slate-900 dark:text-white">
              Danh bạ & Kết nối
            </h1>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
              Quản lý bạn bè, lời mời kết bạn, tìm kiếm người dùng mới và mã QR cá nhân.
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'friends', label: `Bạn bè (${activeFriends.length})`, icon: Users },
            {
              id: 'requests',
              label: `Lời mời (${friendRequests.received.length})`,
              icon: UserCheck,
            },
            { id: 'add', label: 'Thêm bạn mới', icon: UserPlus },
            { id: 'qr', label: 'Mã QR của tôi', icon: QrCode },
            { id: 'blocked', label: `Đã chặn (${blockedFriends.length})`, icon: Ban },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                  tab === item.id
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            );
          })}
        </div>

        {/* Tab 1: Friends List */}
        {tab === 'friends' && (
          <div className="space-y-4">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm bạn bè theo tên hoặc @username..."
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-sm outline-none focus:border-indigo-500"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {activeFriends.map((c) => (
                <div
                  key={c.id}
                  onClick={() => setSelectedContact(c)}
                  className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-4 flex items-center justify-between gap-3 hover:border-indigo-300 dark:hover:border-indigo-700 transition cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <Avatar src={c.avatar} name={c.displayName} size="md" presence={c.presence} />
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                        {c.nickname || c.displayName}
                      </h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {c.statusEmoji} {c.statusText || `@${c.username}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => handleMessage(c)}
                      className="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 cursor-pointer"
                      title="Nhắn tin"
                    >
                      <MessageCircle className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        startCall({ name: c.displayName, avatar: c.avatar, type: 'audio' })
                      }
                      className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 cursor-pointer"
                      title="Gọi thoại"
                    >
                      <Phone className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
              {activeFriends.length === 0 && (
                <div className="col-span-full rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-slate-900/60 px-5 py-10 text-center">
                  <Users className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-600" />
                  <p className="mt-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Không tìm thấy bạn bè phù hợp
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Thử tên hoặc username khác, hoặc tìm người mới trong mục Thêm bạn mới.
                  </p>
                  <button
                    type="button"
                    onClick={() => setTab('add')}
                    className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    <UserPlus className="w-3.5 h-3.5" /> Tìm người dùng
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: Friend Requests */}
        {tab === 'requests' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Lời mời đã nhận ({friendRequests.received.length})
              </h3>
              {friendRequests.received.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">
                  Không có lời mời kết bạn nào đang chờ.
                </p>
              ) : (
                <div className="space-y-3">
                  {friendRequests.received.map((req) => (
                    <div
                      key={req.id}
                      className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/40 space-y-3"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar src={req.avatar} name={req.displayName} size="md" />
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {req.displayName}
                          </h4>
                          <p className="text-xs text-slate-400">
                            {req.mutualFriends} bạn chung • {req.time}
                          </p>
                        </div>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800">
                        "{req.note}"
                      </p>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => acceptFriendRequest(req.id)}
                          className="flex-1 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Check className="w-3.5 h-3.5" /> Chấp nhận
                        </button>
                        <button
                          type="button"
                          onClick={() => declineFriendRequest(req.id)}
                          className="flex-1 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                        >
                          Từ chối
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 space-y-4">
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                Lời mời đã gửi ({friendRequests.sent.length})
              </h3>
              {friendRequests.sent.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">
                  Bạn chưa gửi lời mời kết bạn nào.
                </p>
              ) : (
                <div className="space-y-3">
                  {friendRequests.sent.map((req) => (
                    <div
                      key={req.id}
                      className="p-3.5 rounded-xl border border-slate-100 dark:border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <Avatar src={req.avatar} name={req.displayName} size="md" />
                        <div>
                          <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                            {req.displayName}
                          </h4>
                          <p className="text-xs text-slate-400">Đã gửi • {req.time}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => declineFriendRequest(req.id)}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-500 cursor-pointer"
                      >
                        Thu hồi
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 3: Add Friend & Suggestions */}
        {tab === 'add' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 sm:p-6 space-y-5">
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white mb-2">
                Tìm người dùng mới qua SĐT, Email hoặc @username
              </h3>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setDirectoryQuery((value) => value.trim());
                }}
                className="flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  value={directoryQuery}
                  onChange={(e) => setDirectoryQuery(e.target.value)}
                  placeholder="Nhập số điện thoại, email hoặc @username..."
                  aria-label="Tìm người dùng theo số điện thoại, email hoặc username"
                  className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-sm outline-none focus:border-indigo-500"
                />
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold cursor-pointer"
                >
                  Tìm kiếm
                </button>
              </form>
            </div>

            <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                {normalizedDirectoryQuery ? `Kết quả tìm kiếm (${directoryResults.length})` : 'Gợi ý kết bạn'}
              </h4>
              {normalizedDirectoryQuery && directoryResults.length === 0 ? (
                <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-700 px-4 py-8 text-center">
                  <Search className="w-6 h-6 mx-auto text-slate-300 dark:text-slate-600" />
                  <p className="mt-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Chưa tìm thấy người dùng
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Kiểm tra lại số điện thoại, email hoặc username rồi thử lại.
                  </p>
                </div>
              ) : !normalizedDirectoryQuery && suggestedUsers.length === 0 ? (
                <p className="text-xs text-slate-400">Đã gửi kết bạn tới tất cả gợi ý hiện có.</p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {(normalizedDirectoryQuery ? directoryResults : suggestedUsers).map((u) => {
                    const isFriend = contacts.some((contact) => contact.id === u.id && !contact.isBlocked);
                    const requestPending = friendRequests.sent.some((request) => request.userId === u.id);
                    return (
                    <div
                      key={u.id}
                      className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <Avatar src={u.avatar} name={u.displayName} size="md" />
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                            {u.displayName}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {u.bio}
                          </p>
                        </div>
                      </div>
                      {isFriend ? (
                        <button
                          type="button"
                          onClick={() => handleMessage(u)}
                          className="px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 text-xs font-semibold shrink-0 cursor-pointer"
                        >
                          Nhắn tin
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={requestPending}
                          onClick={() => sendFriendRequest(u)}
                          className={`px-3 py-1.5 rounded-xl text-xs font-semibold shrink-0 ${
                            requestPending
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 cursor-default'
                              : 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 cursor-pointer'
                          }`}
                        >
                          {requestPending ? 'Đã gửi' : 'Kết bạn'}
                        </button>
                      )}
                    </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 4: My QR Code */}
        {tab === 'qr' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center max-w-md mx-auto space-y-4">
            <div className="flex justify-center">
              <Avatar src={user.avatar} name={user.displayName} size="lg" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {user.displayName}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">@{user.username}</p>
            </div>
            <QrCodeSvg seed={`pulsechat-user-${user.username}`} size={180} />
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Bạn bè có thể mở ứng dụng PulseChat và quét mã QR này để kết bạn với bạn ngay lập
              tức.
            </p>
          </div>
        )}

        {/* Tab 5: Blocked */}
        {tab === 'blocked' && (
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 divide-y divide-slate-100 dark:divide-slate-800">
            {blockedFriends.length === 0 ? (
              <p className="text-center py-8 text-xs text-slate-400">
                Danh sách chặn đang trống.
              </p>
            ) : (
              blockedFriends.map((c) => (
                <div key={c.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <Avatar src={c.avatar} name={c.displayName} size="sm" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900 dark:text-white">
                        {c.displayName}
                      </p>
                      <p className="text-xs text-slate-400">@{c.username}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleBlockContact(c.id)}
                    className="px-3.5 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Bỏ chặn
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Contact Profile Modal */}
      {selectedContact && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelectedContact(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl max-w-sm w-full overflow-hidden shadow-2xl"
          >
            <div className="h-20 bg-gradient-to-r from-indigo-500 to-sky-500 relative">
              <button
                type="button"
                onClick={() => setSelectedContact(null)}
                className="absolute top-3 right-3 p-1.5 rounded-full bg-black/30 text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 pb-5">
              <div className="-mt-10 mb-3">
                <Avatar
                  src={selectedContact.avatar}
                  name={selectedContact.displayName}
                  size="xl"
                  presence={selectedContact.presence}
                  className="ring-4 ring-white dark:ring-slate-900 rounded-full"
                />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                {selectedContact.displayName}
              </h3>
              <p className="text-xs text-slate-500">@{selectedContact.username}</p>
              {selectedContact.statusText && (
                <p className="mt-2.5 text-xs px-3 py-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 inline-block">
                  {selectedContact.statusEmoji} {selectedContact.statusText}
                </p>
              )}
              <p className="mt-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                {selectedContact.bio}
              </p>

              <div className="grid grid-cols-2 gap-2.5 mt-5">
                <button
                  type="button"
                  onClick={() => handleMessage(selectedContact)}
                  className="py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" /> Nhắn tin
                </button>
                <button
                  type="button"
                  onClick={() => {
                    toggleBlockContact(selectedContact.id);
                    setSelectedContact(null);
                  }}
                  className="py-2.5 rounded-xl border border-rose-200 dark:border-rose-900 text-rose-600 dark:text-rose-400 text-xs font-semibold flex items-center justify-center gap-1.5 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                >
                  <Ban className="w-4 h-4" /> Chặn
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
