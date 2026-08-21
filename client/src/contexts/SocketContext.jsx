import { SOCKET_HOST, SOCKET_TOKEN_ROUTE } from "@/lib/constants";
import { useAppStore } from "@/store";
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { io } from "socket.io-client";
import { toast } from "sonner";
import apiClient from "@/lib/api-client";

const SocketContext = createContext(null);

export const useSocket = () => useContext(SocketContext);

export const SocketProvider = ({ children }) => {
  const socket = useRef(null);
  const [socketInstance, setSocketInstance] = useState(null);
  const { userInfo } = useAppStore();

  useEffect(() => {
    if (!userInfo) {
      if (socket.current) {
        socket.current.disconnect();
        socket.current = null;
        setSocketInstance(null);
      }
      return;
    }

    const s = io(SOCKET_HOST || undefined, {
      withCredentials: true,
      transports: ["websocket"],
      auth: (cb) => {
        apiClient
          .get(SOCKET_TOKEN_ROUTE)
          .then(({ data }) => cb({ token: data?.token }))
          .catch(() => cb({}));
      },
    });
    socket.current = s;
    setSocketInstance(s);

    s.on("connect", () => console.log("Connected to socket server"));

    s.on("receiveMessage", (message) => {
      const {
        selectedChatData,
        selectedChatType,
        addMessage,
        addContactInDMContacts,
      } = useAppStore.getState();

      if (
        selectedChatType === "contact" &&
        selectedChatData &&
        (selectedChatData._id === message.sender?._id ||
          selectedChatData._id === message.recipient?._id)
      ) {
        addMessage(message);
        s.emit("message-read", {
          messageIds: [message._id],
          chatId: message.sender._id,
        });
      }
      addContactInDMContacts(message);
    });

    s.on("recieve-channel-message", (message) => {
      const {
        selectedChatData,
        selectedChatType,
        addMessage,
        addChannelInChannelLists,
      } = useAppStore.getState();

      if (
        selectedChatType === "channel" &&
        selectedChatData?._id === message.channelId
      ) {
        addMessage(message);
      }
      addChannelInChannelLists(message);
    });

    s.on("new-channel-added", (channel) => {
      useAppStore.getState().addChannel(channel);
    });

    s.on("presence-update", ({ userId, isOnline, lastSeen }) => {
      useAppStore.getState().setPresence(userId, isOnline, lastSeen);
    });

    s.on("typing", ({ chatId, userId, isTyping }) => {
      useAppStore.getState().setTyping(chatId, userId, isTyping);
    });

    s.on("recording", ({ chatId, userId, isRecording }) => {
      useAppStore.getState().setRecording(chatId, userId, isRecording);
    });

    s.on("message-delivered", ({ messageId }) => {
      useAppStore.getState().updateMessage(messageId, {
        deliveredTo: [useAppStore.getState().selectedChatData?._id],
      });
    });

    s.on("messages-read", ({ messageIds, readBy }) => {
      messageIds?.forEach((id) => {
        useAppStore.getState().updateMessage(id, {
          readBy: [{ user: readBy, readAt: new Date() }],
        });
      });
    });

    s.on("message-reaction", ({ messageId, reactions }) => {
      useAppStore.getState().setMessageReactions(messageId, reactions);
    });

    s.on("message-edited", ({ message }) => {
      if (message?._id) {
        useAppStore.getState().updateMessage(message._id, message);
      }
    });

    s.on("message-deleted", ({ messageId, forEveryone }) => {
      useAppStore.getState().removeMessage(messageId, forEveryone);
    });

    s.on("incoming-call", (data) => {
      useAppStore.getState().setIncomingCall(data);
      toast.info("Incoming call…");
    });

    s.on("call-accepted", (data) => {
      const prev = useAppStore.getState().activeCall;
      useAppStore.getState().setActiveCall({
        ...(prev || {}),
        ...data,
        status: "active",
      });
    });

    s.on("call-ended", () => {
      useAppStore.getState().setIncomingCall(null);
      useAppStore.getState().setActiveCall(null);
      toast.message("Call ended");
    });

    s.on("call-rejected", () => {
      useAppStore.getState().setActiveCall(null);
      toast.message("Call rejected");
    });

    s.on("notification", (data) => {
      toast(data.title || "Notification", { description: data.body });
      const { notifications, unreadNotifications } = useAppStore.getState();
      useAppStore.getState().setNotifications([data, ...notifications]);
      useAppStore.getState().setUnreadNotifications(unreadNotifications + 1);
    });

    s.on("error-message", ({ message }) => {
      toast.error(message || "Something went wrong");
    });

    return () => {
      s.disconnect();
      socket.current = null;
      setSocketInstance(null);
    };
  }, [userInfo?.id, userInfo]);

  return (
    <SocketContext.Provider value={socketInstance}>
      {children}
    </SocketContext.Provider>
  );
};

export default SocketProvider;
