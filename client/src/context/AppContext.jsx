import { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_CALL_HISTORY,
  INITIAL_CONTACTS,
  INITIAL_CONVERSATIONS,
  INITIAL_FRIEND_REQUESTS,
  INITIAL_MESSAGES,
  INITIAL_USER,
  SUGGESTED_USERS,
} from '../data/mockData';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('pulsechat_theme');
    return saved === 'dark';
  });

  const [isAuthenticated, setIsAuthenticated] = useState(() => {
    const savedLocal = localStorage.getItem('pulsechat_auth');
    const savedSession = sessionStorage.getItem('pulsechat_auth');
    if (savedLocal !== null) return savedLocal === 'true';
    if (savedSession !== null) return savedSession === 'true';
    return true; // Keep the demo workspace available on a fresh browser.
  });

  const [isOfflineSimulated, setIsOfflineSimulated] = useState(false);
  const [appLocked, setAppLocked] = useState(false);
  const [appLockPin, setAppLockPin] = useState('2026');

  const [user, setUser] = useState(INITIAL_USER);
  const [contacts, setContacts] = useState(INITIAL_CONTACTS);
  const [friendRequests, setFriendRequests] = useState(INITIAL_FRIEND_REQUESTS);
  const [suggestedUsers, setSuggestedUsers] = useState(SUGGESTED_USERS);
  const [conversations, setConversations] = useState(INITIAL_CONVERSATIONS);
  const [messagesByConv, setMessagesByConv] = useState(INITIAL_MESSAGES);
  const [activeConvId, setActiveConvId] = useState('conv_linh');
  const [callHistory, setCallHistory] = useState(INITIAL_CALL_HISTORY);
  const [activeCall, setActiveCall] = useState(null);
  const [toasts, setToasts] = useState([]);

  // Privacy & Notification preferences
  const [preferences, setPreferences] = useState({
    readReceipts: true,
    showLastSeen: true,
    whoCanMessage: 'everyone', // everyone | friends
    whoCanAddGroup: 'friends',
    soundEnabled: true,
    desktopNotifications: true,
    hideLockPreview: false,
    dndEnabled: false,
    dndStart: '23:00',
    dndEnd: '07:00',
    enterToSend: true,
  });

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('pulsechat_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('pulsechat_theme', 'light');
    }
  }, [darkMode]);

  const addToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const authenticate = (customUserPartial, rememberMe = true) => {
    if (Object.keys(customUserPartial).length > 0) {
      setUser((prev) => ({ ...prev, ...customUserPartial }));
    }
    setIsAuthenticated(true);
    if (rememberMe) {
      localStorage.setItem('pulsechat_auth', 'true');
      sessionStorage.removeItem('pulsechat_auth');
    } else {
      localStorage.removeItem('pulsechat_auth');
      sessionStorage.setItem('pulsechat_auth', 'true');
    }
  };

  const login = (customUserPartial = {}, { rememberMe = true } = {}) => {
    authenticate(customUserPartial, rememberMe);
    addToast('Đăng nhập thành công!', 'success');
  };

  const register = (customUserPartial = {}) => {
    authenticate(customUserPartial);
    addToast('Đăng ký thành công!', 'success');
  };

  const logout = () => {
    setIsAuthenticated(false);
    localStorage.setItem('pulsechat_auth', 'false');
    sessionStorage.removeItem('pulsechat_auth');
    addToast('Đăng xuất thành công!', 'success');
  };

  const updateProfile = (updates) => {
    setUser((prev) => ({ ...prev, ...updates }));
    addToast('Cập nhật hồ sơ thành công & đã đồng bộ tới các thiết bị!', 'success');
  };

  const changePassword = () => {
    setUser((prev) => ({ ...prev, passwordUpdatedAt: 'Vừa xong' }));
    addToast('Đổi mật khẩu thành công!', 'success');
  };

  // Messaging actions
  const selectConversation = (convId) => {
    setActiveConvId(convId);
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, unreadCount: 0 } : c))
    );
  };

  const sendMessage = (convId, payload) => {
    const now = new Date();
    const timeStr = now.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
    const newMsg = {
      id: `m_${Date.now()}`,
      senderId: user.id,
      senderName: user.displayName,
      senderAvatar: user.avatar,
      time: timeStr,
      dateGroup: 'Hôm nay',
      status: isOfflineSimulated ? 'sending' : 'sent',
      reactions: [],
      pinned: false,
      ...payload,
    };

    setMessagesByConv((prev) => ({
      ...prev,
      [convId]: [...(prev[convId] || []), newMsg],
    }));

    const previewText =
      payload.type === 'image'
        ? '📷 Đã gửi hình ảnh'
        : payload.type === 'video'
          ? `🎥 ${payload.file?.name || 'Đã gửi video'}`
        : payload.type === 'file'
          ? `📎 ${payload.file?.name || 'Tệp đính kèm'}`
          : payload.type === 'voice'
            ? `🎤 Tin nhắn thoại (${payload.duration || '0:08'})`
            : payload.type === 'sticker'
              ? '✨ Đã gửi sticker'
            : payload.type === 'poll'
              ? `📊 Bình chọn: ${payload.question}`
              : payload.text;

    setConversations((prev) =>
      prev.map((c) =>
        c.id === convId
          ? {
            ...c,
            lastMessageTime: timeStr,
            lastMessagePreview: previewText,
            lastMessageStatus: isOfflineSimulated ? 'sending' : 'sent',
            lastSenderIsMe: true,
            draft: '',
          }
          : c
      )
    );

    if (!isOfflineSimulated) {
      setTimeout(() => {
        setMessagesByConv((prev) => ({
          ...prev,
          [convId]: (prev[convId] || []).map((m) =>
            m.id === newMsg.id ? { ...m, status: 'delivered' } : m
          ),
        }));
      }, 600);
    }
  };

  const toggleReaction = (convId, msgId, emoji) => {
    setMessagesByConv((prev) => ({
      ...prev,
      [convId]: (prev[convId] || []).map((m) => {
        if (m.id !== msgId) return m;
        const existing = (m.reactions || []).find((r) => r.emoji === emoji);
        let nextReactions;
        if (existing) {
          if (existing.byMe) {
            nextReactions =
              existing.count <= 1
                ? m.reactions.filter((r) => r.emoji !== emoji)
                : m.reactions.map((r) =>
                  r.emoji === emoji ? { ...r, count: r.count - 1, byMe: false } : r
                );
          } else {
            nextReactions = m.reactions.map((r) =>
              r.emoji === emoji ? { ...r, count: r.count + 1, byMe: true } : r
            );
          }
        } else {
          nextReactions = [...(m.reactions || []), { emoji, count: 1, byMe: true }];
        }
        return { ...m, reactions: nextReactions };
      }),
    }));
  };

  const editMessage = (convId, msgId, newText) => {
    setMessagesByConv((prev) => ({
      ...prev,
      [convId]: (prev[convId] || []).map((m) =>
        m.id === msgId ? { ...m, text: newText, edited: true } : m
      ),
    }));
    addToast('Đã chỉnh sửa tin nhắn.', 'success');
  };

  const deleteMessage = (convId, msgId, forEveryone = false) => {
    setMessagesByConv((prev) => ({
      ...prev,
      [convId]: forEveryone
        ? (prev[convId] || []).map((m) =>
          m.id === msgId ? { ...m, type: 'recalled', text: 'Tin nhắn đã được thu hồi', reactions: [] } : m
        )
        : (prev[convId] || []).filter((m) => m.id !== msgId),
    }));
    addToast(forEveryone ? 'Đã thu hồi tin nhắn cho mọi người.' : 'Đã xóa tin nhắn ở phía bạn.', 'info');
  };

  const togglePinMessage = (convId, msgId) => {
    setMessagesByConv((prev) => ({
      ...prev,
      [convId]: (prev[convId] || []).map((m) =>
        m.id === msgId ? { ...m, pinned: !m.pinned } : m
      ),
    }));
    addToast('Đã cập nhật trạng thái ghim tin nhắn.', 'success');
  };

  const votePoll = (convId, msgId, optionId) => {
    setMessagesByConv((prev) => ({
      ...prev,
      [convId]: (prev[convId] || []).map((m) => {
        if (m.id !== msgId || m.type !== 'poll') return m;
        return {
          ...m,
          options: m.options.map((opt) => {
            if (opt.id === optionId) {
              const nextVoted = !opt.votedByMe;
              return {
                ...opt,
                votedByMe: nextVoted,
                votes: nextVoted ? opt.votes + 1 : Math.max(0, opt.votes - 1),
              };
            }
            if (!m.multiSelect && opt.votedByMe) {
              return { ...opt, votedByMe: false, votes: Math.max(0, opt.votes - 1) };
            }
            return opt;
          }),
        };
      }),
    }));
  };

  const toggleConversationProp = (convId, prop) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === convId ? { ...c, [prop]: !c[prop] } : c))
    );
  };

  const toggleConversationSpam = (convId) => {
    const target = conversations.find((conversation) => conversation.id === convId);
    if (!target) return;
    setConversations((prev) =>
      prev.map((conversation) =>
        conversation.id === convId
          ? { ...conversation, isSpam: !conversation.isSpam }
          : conversation
      )
    );
    addToast(
      target.isSpam ? 'Đã bỏ hội thoại khỏi mục Spam.' : 'Đã chuyển hội thoại vào mục Spam.',
      target.isSpam ? 'success' : 'info'
    );
  };

  const createGroup = ({ name, memberIds, description, avatar }) => {
    const selectedContacts = contacts.filter((c) => memberIds.includes(c.id));
    const newGroupId = `conv_grp_${Date.now()}`;
    const newGroup = {
      id: newGroupId,
      type: 'group',
      name,
      avatar: avatar || 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=256&q=80',
      description: description || 'Nhóm trò chuyện mới trên PulseChat.',
      inviteCode: `pulse.chat/g/${Math.random().toString(36).substring(2, 8)}`,
      pinned: false,
      muted: false,
      archived: false,
      unreadCount: 0,
      isTyping: false,
      typingText: '',
      draft: '',
      lastMessageTime: 'Vừa xong',
      lastMessagePreview: `${user.displayName} đã tạo nhóm`,
      lastMessageStatus: 'seen',
      lastSenderIsMe: true,
      onlyAdminCanSend: false,
      approveNewMembers: false,
      members: [
        { id: user.id, role: 'owner', name: user.displayName, avatar: user.avatar, presence: user.presence },
        ...selectedContacts.map((c) => ({
          id: c.id,
          role: 'member',
          name: c.displayName,
          avatar: c.avatar,
          presence: c.presence,
        })),
      ],
    };

    setConversations((prev) => [newGroup, ...prev]);
    setMessagesByConv((prev) => ({
      ...prev,
      [newGroupId]: [
        {
          id: `msys_${Date.now()}`,
          senderId: 'system',
          type: 'system',
          text: `${user.displayName} đã tạo nhóm "${name}" với ${selectedContacts.length + 1} thành viên.`,
          time: 'Vừa xong',
          dateGroup: 'Hôm nay',
        },
      ],
    }));
    setActiveConvId(newGroupId);
    addToast(`Đã tạo nhóm "${name}" thành công!`, 'success');
    return newGroupId;
  };

  const openOrCreateDirectChat = (contact) => {
    const existing = conversations.find(
      (c) => c.type === 'direct' && c.participantId === contact.id
    );
    if (existing) {
      setActiveConvId(existing.id);
      return existing.id;
    }
    const newId = `conv_${contact.id}`;
    const newConv = {
      id: newId,
      type: 'direct',
      participantId: contact.id,
      name: contact.nickname || contact.displayName,
      avatar: contact.avatar,
      presence: contact.presence || 'online',
      lastSeen: contact.lastSeen || 'Đang hoạt động',
      pinned: false,
      muted: false,
      archived: false,
      unreadCount: 0,
      isTyping: false,
      typingText: '',
      draft: '',
      lastMessageTime: 'Mới',
      lastMessagePreview: 'Hãy gửi lời chào đầu tiên!',
      lastMessageStatus: 'seen',
      lastSenderIsMe: false,
    };
    setConversations((prev) => [newConv, ...prev]);
    setMessagesByConv((prev) => ({ ...prev, [newId]: [] }));
    setActiveConvId(newId);
    return newId;
  };

  // Contact actions
  const acceptFriendRequest = (reqId) => {
    const req = friendRequests.received.find((r) => r.id === reqId);
    if (!req) return;
    setFriendRequests((prev) => ({
      ...prev,
      received: prev.received.filter((r) => r.id !== reqId),
    }));
    setContacts((prev) => [
      {
        id: req.userId,
        displayName: req.displayName,
        username: req.username,
        phone: '+84 901 234 567',
        email: `${req.username}@pulsechat.vn`,
        avatar: req.avatar,
        bio: req.note,
        statusEmoji: '👋',
        statusText: 'Vừa kết bạn trên PulseChat',
        presence: 'online',
        lastSeen: 'Đang hoạt động',
        nickname: '',
        mutualGroups: 0,
        isBlocked: false,
      },
      ...prev,
    ]);
    addToast(`Bạn và ${req.displayName} đã trở thành bạn bè!`, 'success');
  };

  const declineFriendRequest = (reqId) => {
    setFriendRequests((prev) => ({
      ...prev,
      received: prev.received.filter((r) => r.id !== reqId),
      sent: prev.sent.filter((r) => r.id !== reqId),
    }));
    addToast('Đã xóa lời mời kết bạn.', 'info');
  };

  const sendFriendRequest = (targetUser) => {
    setSuggestedUsers((prev) => prev.filter((u) => u.id !== targetUser.id));
    setFriendRequests((prev) => ({
      ...prev,
      sent: [
        {
          id: `req_${Date.now()}`,
          userId: targetUser.id,
          displayName: targetUser.displayName,
          username: targetUser.username,
          avatar: targetUser.avatar,
          note: `Xin chào ${targetUser.displayName}, kết bạn với mình nhé!`,
          mutualFriends: targetUser.mutualFriends || 0,
          time: 'Vừa xong',
        },
        ...prev.sent,
      ],
    }));
    addToast(`Đã gửi lời mời kết bạn tới ${targetUser.displayName}.`, 'success');
  };

  const toggleBlockContact = (contactId) => {
    setContacts((prev) =>
      prev.map((c) => (c.id === contactId ? { ...c, isBlocked: !c.isBlocked } : c))
    );
    const target = contacts.find((c) => c.id === contactId);
    if (target) {
      addToast(
        target.isBlocked
          ? `Đã bỏ chặn ${target.displayName}.`
          : `Đã chặn ${target.displayName}.`,
        'info'
      );
    }
  };

  const startCall = ({ name, avatar, type = 'audio', isGroup = false }) => {
    setActiveCall({
      id: `call_live_${Date.now()}`,
      name,
      avatar,
      type,
      isGroup,
      status: 'connected',
      startedAt: Date.now(),
    });
    setCallHistory((prev) => [
      {
        id: `call_${Date.now()}`,
        targetId: activeConvId,
        name,
        avatar,
        type,
        direction: 'outgoing',
        status: 'completed',
        duration: 'Đang gọi...',
        time: 'Vừa xong',
        isGroup,
      },
      ...prev,
    ]);
  };

  const endCall = () => {
    setActiveCall(null);
    addToast('Cuộc gọi đã kết thúc.', 'info');
  };

  return (
    <AppContext.Provider
      value={{
        darkMode,
        setDarkMode,
        isAuthenticated,
        login,
        register,
        logout,
        isOfflineSimulated,
        setIsOfflineSimulated,
        appLocked,
        setAppLocked,
        appLockPin,
        setAppLockPin,
        user,
        updateProfile,
        changePassword,
        contacts,
        friendRequests,
        suggestedUsers,
        acceptFriendRequest,
        declineFriendRequest,
        sendFriendRequest,
        toggleBlockContact,
        conversations,
        setConversations,
        messagesByConv,
        activeConvId,
        selectConversation,
        sendMessage,
        toggleReaction,
        editMessage,
        deleteMessage,
        togglePinMessage,
        votePoll,
        toggleConversationProp,
        toggleConversationSpam,
        createGroup,
        openOrCreateDirectChat,
        callHistory,
        activeCall,
        startCall,
        endCall,
        preferences,
        setPreferences,
        toasts,
        addToast,
        removeToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
