import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { apiRequest } from '../lib/api';

const AppContext = createContext(null);

function getAuthErrorNotification(error, action) {
  if (error.status === 401 && action === 'login') {
    return 'Email hoặc mật khẩu không chính xác.';
  }
  if (error.status === 409 && action === 'register') {
    return 'Email này đã được sử dụng hoặc không thể đăng ký.';
  }
  if (error.status === 429) {
    const actionName = {
      register: 'đăng ký hoặc yêu cầu mã xác minh',
      login: 'đăng nhập',
      'forgot-password': 'yêu cầu đặt lại mật khẩu',
    }[action] || 'yêu cầu mã xác minh';
    return `Bạn đã ${actionName} quá nhiều lần. Vui lòng thử lại sau.`;
  }
  if (error.status === 503 && action !== 'login') {
    return 'Máy chủ hiện không gửi được email. Vui lòng kiểm tra cấu hình SMTP hoặc thử lại sau.';
  }
  if (error.status === 503) {
    return 'Máy chủ hiện tạm thời không khả dụng. Vui lòng thử lại sau.';
  }
  if (error.status === 400) {
    if (action === 'forgot-password') {
      return 'Email chưa hợp lệ. Vui lòng kiểm tra lại địa chỉ email.';
    }
    return action === 'register'
      ? 'Thông tin đăng ký chưa hợp lệ. Vui lòng kiểm tra lại các trường.'
      : 'Thông tin đăng nhập chưa hợp lệ. Vui lòng kiểm tra lại email và mật khẩu.';
  }
  if (!Number.isInteger(error.status)) {
    return 'Không thể kết nối đến máy chủ. Vui lòng kiểm tra kết nối mạng và thử lại.';
  }
  return action === 'register'
    ? 'Không thể đăng ký lúc này. Vui lòng thử lại sau.'
    : 'Không thể đăng nhập lúc này. Vui lòng thử lại sau.';
}

export function AppProvider({ children }) {
  const [darkMode, setDarkMode] = useState(() => {
    const saved = localStorage.getItem('pulsechat_theme');
    return saved === 'dark';
  });

  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const [user, setUser] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [friendRequests, setFriendRequests] = useState({ received: [], sent: [] });
  const [suggestedUsers, setSuggestedUsers] = useState([]);
  const [conversations, setConversations] = useState([]);
  const [messagesByConv, setMessagesByConv] = useState({});
  const [activeConvId, setActiveConvId] = useState(null);
  const [callHistory, setCallHistory] = useState([]);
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

  const addToast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3500);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  useEffect(() => {
    let active = true;
    apiRequest('/auth/me')
      .then(({ user: currentUser }) => {
        if (!active) return;
        setUser(currentUser);
        setIsAuthenticated(Boolean(currentUser));
      })
      .catch(() => {
        if (!active) return;
        addToast('Không thể kiểm tra phiên đăng nhập. Vui lòng thử lại sau.', 'error');
      })
      .finally(() => {
        if (active) setIsAuthLoading(false);
      });
    return () => {
      active = false;
    };
  }, [addToast]);

  useEffect(() => {
    if (!user?.id) return undefined;

    const socket = io({ withCredentials: true });
    socket.on('auth:account-deleted', () => {
      setUser(null);
      setIsAuthenticated(false);
    });

    return () => socket.disconnect();
  }, [user?.id]);

  const register = async (account) => {
    try {
      const { email } = await apiRequest('/auth/register', { method: 'POST', body: account });
      addToast('Mã xác minh đã được gửi tới email.', 'success');
      return { success: true, email, error: null };
    } catch (error) {
      addToast(getAuthErrorNotification(error, 'register'), 'error');
      return { success: false, error };
    }
  };

  const verifyRegistration = async (verification) => {
    try {
      await apiRequest('/auth/register/verify', { method: 'POST', body: verification });
      addToast('Email đã được xác minh. Bạn có thể đăng nhập.', 'success');
      return { success: true, error: null };
    } catch (error) {
      return { success: false, error };
    }
  };

  const resendRegistrationCode = async (email) => {
    try {
      await apiRequest('/auth/register/resend', { method: 'POST', body: { email } });
      return { success: true, error: null };
    } catch (error) {
      return {
        success: false,
        error: { status: error.status, message: getAuthErrorNotification(error, 'register') },
      };
    }
  };

  const requestPasswordReset = async (email) => {
    try {
      const { message } = await apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: { email },
      });
      return { success: true, message, error: null };
    } catch (error) {
      return {
        success: false,
        error: { status: error.status, message: getAuthErrorNotification(error, 'forgot-password') },
      };
    }
  };

  const resetPasswordWithCode = async (resetRequest) => {
    try {
      await apiRequest('/auth/reset-password', { method: 'POST', body: resetRequest });
      addToast('Đặt lại mật khẩu thành công. Hãy đăng nhập bằng mật khẩu mới.', 'success');
      setUser(null);
      setIsAuthenticated(false);
      return { success: true, error: null };
    } catch (error) {
      return { success: false, error };
    }
  };

  const login = async (credentials) => {
    try {
      const { user: currentUser } = await apiRequest('/auth/login', {
        method: 'POST',
        body: credentials,
      });
      setUser(currentUser);
      setIsAuthenticated(true);
      addToast('Đăng nhập thành công!', 'success');
      return { user: currentUser, error: null };
    } catch (error) {
      addToast(getAuthErrorNotification(error, 'login'), 'error');
      return { user: null, error };
    }
  };

  const loginWithGoogle = async (credential, rememberMe) => {
    try {
      const { user: currentUser } = await apiRequest('/auth/google', {
        method: 'POST',
        body: { credential, rememberMe },
      });
      setUser(currentUser);
      setIsAuthenticated(true);
      addToast('Đăng nhập Google thành công!', 'success');
      return { user: currentUser, error: null };
    } catch (error) {
      return { user: null, error };
    }
  };

  const logout = async () => {
    try {
      await apiRequest('/auth/logout', { method: 'POST' });
      addToast('Đăng xuất thành công!', 'success');
    } catch (error) {
      addToast(error.message, 'error');
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const updateProfile = async (updates) => {
    try {
      const { user: currentUser } = await apiRequest('/auth/profile', {
        method: 'PATCH',
        body: updates,
      });
      setUser(currentUser);
      addToast('Cập nhật hồ sơ thành công.', 'success');
      return true;
    } catch (error) {
      addToast(error.message, 'error');
      return false;
    }
  };

  const changePassword = async (currentPassword, newPassword) => {
    try {
      await apiRequest('/auth/change-password', {
        method: 'POST',
        body: { currentPassword, newPassword },
      });
      addToast('Đổi mật khẩu thành công. Vui lòng đăng nhập lại.', 'success');
      setUser(null);
      setIsAuthenticated(false);
      return true;
    } catch (error) {
      addToast(error.message, 'error');
      return false;
    }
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
      status: 'sent',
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
            lastMessageStatus: 'sent',
            lastSenderIsMe: true,
            draft: '',
          }
          : c
      )
    );

    setTimeout(() => {
      setMessagesByConv((prev) => ({
        ...prev,
        [convId]: (prev[convId] || []).map((m) =>
          m.id === newMsg.id ? { ...m, status: 'delivered' } : m
        ),
      }));
    }, 600);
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
      avatar: avatar || '',
      description: description || 'Nhóm trò chuyện mới trên PulseChat.',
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
        email: req.email || '',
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
        isAuthLoading,
        login,
        loginWithGoogle,
        register,
        verifyRegistration,
        resendRegistrationCode,
        requestPasswordReset,
        resetPasswordWithCode,
        logout,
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
