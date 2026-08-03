export const createChatSlice = (set, get) => ({
  selectedChatType: undefined,
  selectedChatData: undefined,
  selectedChatMessages: [],
  directMessagesContacts: [],
  channels: [],
  isUploading: false,
  fileUploadProgress: 0,
  isDownloading: false,
  downloadProgress: 0,
  hasMoreMessages: false,
  onlineUsers: {},
  typingUsers: {},
  recordingUsers: {},
  notifications: [],
  unreadNotifications: 0,
  friends: [],
  friendRequests: [],
  replyTo: null,
  incomingCall: null,
  activeCall: null,
  settings: null,

  setIsUploading: (isUploading) => set({ isUploading }),
  setFileUploadProgress: (fileUploadProgress) => set({ fileUploadProgress }),
  setIsDownloading: (isDownloading) => set({ isDownloading }),
  setDownloadProgress: (downloadProgress) => set({ downloadProgress }),
  setSelectedChatType: (selectedChatType) => set({ selectedChatType }),
  setSelectedChatData: (selectedChatData) => set({ selectedChatData }),
  setChannels: (channels) => set({ channels }),
  setSelectedChatMessages: (selectedChatMessages) =>
    set({ selectedChatMessages }),
  setDirectMessagesContacts: (directMessagesContacts) =>
    set({ directMessagesContacts }),
  setHasMoreMessages: (hasMoreMessages) => set({ hasMoreMessages }),
  setReplyTo: (replyTo) => set({ replyTo }),
  setFriends: (friends) => set({ friends }),
  setFriendRequests: (friendRequests) => set({ friendRequests }),
  setNotifications: (notifications) => set({ notifications }),
  setUnreadNotifications: (unreadNotifications) => set({ unreadNotifications }),
  setIncomingCall: (incomingCall) => set({ incomingCall }),
  setActiveCall: (activeCall) => set({ activeCall }),
  setSettings: (settings) => set({ settings }),

  closeChat: () =>
    set({
      selectedChatData: undefined,
      selectedChatType: undefined,
      selectedChatMessages: [],
      replyTo: null,
      hasMoreMessages: false,
    }),

  prependMessages: (messages) => {
    const existing = get().selectedChatMessages;
    const ids = new Set(existing.map((m) => m._id));
    const fresh = messages.filter((m) => !ids.has(m._id));
    set({ selectedChatMessages: [...fresh, ...existing] });
  },

  addMessage: (message) => {
    const selectedChatMessages = get().selectedChatMessages;
    const selectedChatType = get().selectedChatType;
    if (selectedChatMessages.some((m) => m._id === message._id)) return;

    const normalized = {
      ...message,
      recipient:
        selectedChatType === "channel"
          ? message.recipient
          : message.recipient?._id || message.recipient,
      sender:
        selectedChatType === "channel"
          ? message.sender
          : message.sender?._id || message.sender,
    };

    set({ selectedChatMessages: [...selectedChatMessages, normalized] });
  },

  updateMessage: (messageId, updates) => {
    set({
      selectedChatMessages: get().selectedChatMessages.map((m) =>
        m._id === messageId ? { ...m, ...updates } : m
      ),
    });
  },

  removeMessage: (messageId, forEveryone = false) => {
    if (forEveryone) {
      set({
        selectedChatMessages: get().selectedChatMessages.map((m) =>
          m._id === messageId
            ? {
                ...m,
                deletedForEveryone: true,
                content: "This message was deleted",
                fileUrl: undefined,
                audioUrl: undefined,
              }
            : m
        ),
      });
    } else {
      set({
        selectedChatMessages: get().selectedChatMessages.filter(
          (m) => m._id !== messageId
        ),
      });
    }
  },

  setMessageReactions: (messageId, reactions) => {
    set({
      selectedChatMessages: get().selectedChatMessages.map((m) =>
        m._id === messageId ? { ...m, reactions } : m
      ),
    });
  },

  setPresence: (userId, isOnline, lastSeen) => {
    set({
      onlineUsers: {
        ...get().onlineUsers,
        [userId]: { isOnline, lastSeen },
      },
    });
  },

  setTyping: (chatId, userId, isTyping) => {
    const key = `${chatId}`;
    const current = { ...get().typingUsers };
    if (isTyping) current[key] = userId;
    else delete current[key];
    set({ typingUsers: current });
  },

  setRecording: (chatId, userId, isRecording) => {
    const key = `${chatId}`;
    const current = { ...get().recordingUsers };
    if (isRecording) current[key] = userId;
    else delete current[key];
    set({ recordingUsers: current });
  },

  addChannel: (channel) => {
    const channels = get().channels;
    if (channels.some((c) => c._id === channel._id)) return;
    set({ channels: [channel, ...channels] });
  },

  addContactInDMContacts: (message) => {
    const userId = get().userInfo?.id;
    if (!userId || !message.sender || !message.recipient) return;

    const senderId = message.sender._id || message.sender;
    const recipientId = message.recipient._id || message.recipient;
    const fromId = senderId === userId ? recipientId : senderId;
    const fromData = senderId === userId ? message.recipient : message.sender;

    const dmContacts = [...get().directMessagesContacts];
    const index = dmContacts.findIndex((contact) => contact._id === fromId);

    if (index !== -1) {
      const data = dmContacts[index];
      dmContacts.splice(index, 1);
      dmContacts.unshift({
        ...data,
        lastMessage: message.content,
        lastMessageTime: message.timestamp,
      });
    } else {
      dmContacts.unshift({
        ...fromData,
        _id: fromData._id || fromId,
        lastMessage: message.content,
        lastMessageTime: message.timestamp,
      });
    }
    set({ directMessagesContacts: dmContacts });
  },

  addChannelInChannelLists: (message) => {
    const channels = [...get().channels];
    const index = channels.findIndex(
      (channel) => channel._id === message.channelId
    );
    if (index !== -1) {
      const data = channels[index];
      channels.splice(index, 1);
      channels.unshift(data);
      set({ channels });
    }
  },
});
