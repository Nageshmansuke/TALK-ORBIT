import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import apiClient from "@/lib/api-client";
import {
  FETCH_ALL_MESSAGES_ROUTE,
  GET_CHANNEL_MESSAGES,
  HOST,
  MESSAGE_TYPES,
  READ_MESSAGES_ROUTE,
} from "@/lib/constants";
import { getColor, cn } from "@/lib/utils";
import { useAppStore } from "@/store";
import { useSocket } from "@/contexts/SocketContext";
import moment from "moment";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  CheckCheck,
  Download,
  FileArchive,
  MoreHorizontal,
  Reply,
  Trash2,
  Pencil,
  Pin,
  Star,
  Flag,
  X,
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "sonner";
import { t } from "@/lib/i18n";

const QUICK_EMOJIS = ["👍", "❤️", "😂", "😮", "😢", "🔥"];

const MessageContainer = () => {
  const [showImage, setShowImage] = useState(false);
  const [imageURL, setImageURL] = useState(null);
  const [menuMsg, setMenuMsg] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editText, setEditText] = useState("");
  const {
    selectedChatData,
    setSelectedChatMessages,
    selectedChatMessages,
    selectedChatType,
    userInfo,
    setDownloadProgress,
    setIsDownloading,
    setHasMoreMessages,
    hasMoreMessages,
    prependMessages,
    setReplyTo,
    updateMessage,
    removeMessage,
  } = useAppStore();
  const messageEndRef = useRef(null);
  const topSentinel = useRef(null);
  const socket = useSocket();
  const lang = userInfo?.language || "en";

  const loadMessages = useCallback(async (before) => {
    if (!selectedChatData?._id) return;
    if (selectedChatType === "contact") {
      const response = await apiClient.post(
        FETCH_ALL_MESSAGES_ROUTE,
        { id: selectedChatData._id, before, limit: 40 },
        { withCredentials: true }
      );
      if (before) prependMessages(response.data.messages || []);
      else setSelectedChatMessages(response.data.messages || []);
      setHasMoreMessages(!!response.data.hasMore);

      const unread = (response.data.messages || [])
        .filter(
          (m) =>
            (m.sender?._id || m.sender) === selectedChatData._id &&
            !m.readBy?.some((r) => (r.user?._id || r.user) === userInfo.id)
        )
        .map((m) => m._id);
      if (unread.length) {
        await apiClient.post(READ_MESSAGES_ROUTE, {
          messageIds: unread,
          chatId: selectedChatData._id,
          chatType: "contact",
        });
        socket?.emit("message-read", {
          messageIds: unread,
          chatId: selectedChatData._id,
        });
      }
    } else if (selectedChatType === "channel") {
      const response = await apiClient.get(
        `${GET_CHANNEL_MESSAGES}/${selectedChatData._id}`,
        { params: { before, limit: 40 }, withCredentials: true }
      );
      if (before) prependMessages(response.data.messages || []);
      else setSelectedChatMessages(response.data.messages || []);
      setHasMoreMessages(!!response.data.hasMore);
    }
  }, [
    selectedChatData?._id,
    selectedChatType,
    prependMessages,
    setSelectedChatMessages,
    setHasMoreMessages,
    socket,
    userInfo.id,
  ]);

  useEffect(() => {
    loadMessages();
  }, [loadMessages]);

  useEffect(() => {
    if (messageEndRef.current && !editingId) {
      messageEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [editingId, selectedChatMessages.length]);

  useEffect(() => {
    const el = topSentinel.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMoreMessages && selectedChatMessages[0]) {
          loadMessages(selectedChatMessages[0].timestamp);
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [hasMoreMessages, loadMessages, selectedChatMessages]);

  const checkIfImage = (filePath) =>
    /\.(jpg|jpeg|png|gif|bmp|tiff|tif|webp|svg|ico|heic|heif)$/i.test(filePath || "");

  const downloadFile = async (url) => {
    setIsDownloading(true);
    setDownloadProgress(0);
    const response = await apiClient.get(`${HOST}/${url}`, {
      responseType: "blob",
      onDownloadProgress: (progressEvent) => {
        const { loaded, total } = progressEvent;
        setDownloadProgress(Math.round((loaded * 100) / total));
      },
    });
    const urlBlob = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement("a");
    link.href = urlBlob;
    link.setAttribute("download", url.split("/").pop());
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(urlBlob);
    setIsDownloading(false);
    setDownloadProgress(0);
  };

  const isOutgoing = (message) => {
    if (selectedChatType === "contact") {
      const senderId = message.sender?._id || message.sender;
      return senderId !== selectedChatData._id;
    }
    const senderId = message.sender?._id || message.sender;
    return senderId === userInfo.id;
  };

  const react = (message, emoji) => {
    socket?.emit("react-message", {
      messageId: message._id,
      emoji,
      recipientId:
        selectedChatType === "contact" ? selectedChatData._id : undefined,
      channelId: selectedChatType === "channel" ? selectedChatData._id : undefined,
    });
    setMenuMsg(null);
  };

  const deleteMsg = (message, forEveryone) => {
    socket?.emit("delete-message", {
      messageId: message._id,
      forEveryone,
      recipientId:
        selectedChatType === "contact" ? selectedChatData._id : undefined,
      channelId: selectedChatType === "channel" ? selectedChatData._id : undefined,
    });
    removeMessage(message._id, forEveryone);
    setMenuMsg(null);
  };

  const saveEdit = (message) => {
    if (!editText.trim()) return;
    socket?.emit("edit-message", {
      messageId: message._id,
      content: editText.trim(),
      recipientId:
        selectedChatType === "contact" ? selectedChatData._id : undefined,
      channelId: selectedChatType === "channel" ? selectedChatData._id : undefined,
    });
    updateMessage(message._id, {
      content: editText.trim(),
      edited: true,
      editedAt: new Date(),
    });
    setEditingId(null);
  };

  const bubbleClass = (outgoing) =>
    cn(
      "group relative inline-block max-w-[75%] break-words rounded-2xl px-4 py-2.5 text-sm leading-relaxed sm:max-w-[55%]",
      outgoing
        ? "rounded-br-md bg-gradient-to-br from-primary/90 to-cyan-500/80 text-primary-foreground shadow-glow"
        : "rounded-bl-md border border-white/[0.06] bg-white/[0.06] text-foreground/90"
    );

  const renderContent = (message) => {
    if (message.deletedForEveryone) {
      return <em className="opacity-70">This message was deleted</em>;
    }
    if (editingId === message._id) {
      return (
        <div className="flex flex-col gap-2">
          <input
            className="rounded-lg bg-black/20 px-2 py-1 text-sm outline-none"
            value={editText}
            onChange={(e) => setEditText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && saveEdit(message)}
          />
          <div className="flex gap-2 text-xs">
            <button type="button" onClick={() => saveEdit(message)}>Save</button>
            <button type="button" onClick={() => setEditingId(null)}>Cancel</button>
          </div>
        </div>
      );
    }
    if (message.messageType === MESSAGE_TYPES.AUDIO || message.audioUrl) {
      return (
        <audio controls className="max-w-[240px]" src={`${HOST}/${message.audioUrl}`}>
          Voice message
        </audio>
      );
    }
    if (message.messageType === MESSAGE_TYPES.FILE) {
      if (checkIfImage(message.fileUrl)) {
        return (
          <button
            type="button"
            onClick={() => {
              setShowImage(true);
              setImageURL(message.fileUrl);
            }}
          >
            <img
              src={`${HOST}/${message.fileUrl}`}
              alt="Shared"
              className="max-h-[240px] rounded-xl object-cover"
            />
          </button>
        );
      }
      return (
        <div className="flex items-center gap-3">
          <FileArchive className="h-5 w-5" />
          <span className="max-w-[160px] truncate">
            {message.fileName || message.fileUrl?.split("/").pop()}
          </span>
          <button type="button" onClick={() => downloadFile(message.fileUrl)} aria-label="Download">
            <Download className="h-4 w-4" />
          </button>
        </div>
      );
    }
    return (
      <>
        {message.replyTo && (
          <div className="mb-1 rounded-lg border-l-2 border-white/30 bg-black/10 px-2 py-1 text-xs opacity-80">
            {message.replyTo.content || "Attachment"}
          </div>
        )}
        {message.content}
        {message.edited && <span className="ml-2 text-[10px] opacity-60">(edited)</span>}
      </>
    );
  };

  const receipt = (message, outgoing) => {
    if (!outgoing) return null;
    const read = message.readBy?.length > 0;
    const delivered = message.deliveredTo?.length > 0 || read;
    if (read) return <CheckCheck className="inline h-3.5 w-3.5 text-sky-300" />;
    if (delivered) return <CheckCheck className="inline h-3.5 w-3.5 opacity-70" />;
    return <Check className="inline h-3.5 w-3.5 opacity-70" />;
  };

  const renderMessage = (message, index) => {
    const outgoing = isOutgoing(message);
    return (
      <motion.div
        key={message._id || index}
        className={cn("mb-3 flex flex-col", outgoing ? "items-end" : "items-start")}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
      >
        {selectedChatType === "channel" && !outgoing && message.sender?.firstName && (
          <div className="mb-1 flex items-center gap-2 pl-1">
            <Avatar className="h-6 w-6">
              {message.sender.image && (
                <AvatarImage src={`${HOST}/${message.sender.image}`} className="rounded-full" />
              )}
              <AvatarFallback className={cn("text-[10px] uppercase", getColor(message.sender.color))}>
                {message.sender.firstName?.[0]}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs text-muted-foreground">
              {message.sender.firstName} {message.sender.lastName}
            </span>
          </div>
        )}

        <div className={cn("relative", bubbleClass(outgoing))}>
          {renderContent(message, outgoing)}
          <button
            type="button"
            className="absolute -right-2 -top-2 hidden rounded-full bg-card p-1 shadow group-hover:block"
            onClick={() => setMenuMsg(menuMsg === message._id ? null : message._id)}
            aria-label="Message actions"
          >
            <MoreHorizontal className="h-3.5 w-3.5" />
          </button>

          {menuMsg === message._id && (
            <div className="absolute right-0 top-8 z-20 min-w-[160px] rounded-xl border border-white/10 bg-card/95 p-1 shadow-lift backdrop-blur-xl">
              <div className="mb-1 flex gap-1 px-1 py-1">
                {QUICK_EMOJIS.map((e) => (
                  <button key={e} type="button" className="text-sm" onClick={() => react(message, e)}>
                    {e}
                  </button>
                ))}
              </div>
              <ActionBtn icon={Reply} label="Reply" onClick={() => { setReplyTo(message); setMenuMsg(null); }} />
              {outgoing && message.messageType === MESSAGE_TYPES.TEXT && (
                <ActionBtn
                  icon={Pencil}
                  label="Edit"
                  onClick={() => {
                    setEditingId(message._id);
                    setEditText(message.content || "");
                    setMenuMsg(null);
                  }}
                />
              )}
              <ActionBtn icon={Trash2} label="Delete for me" onClick={() => deleteMsg(message, false)} />
              {outgoing && (
                <ActionBtn icon={Trash2} label="Delete for everyone" onClick={() => deleteMsg(message, true)} />
              )}
              <ActionBtn
                icon={Pin}
                label="Pin"
                onClick={async () => {
                  await apiClient.post("/api/messages/pin", { messageId: message._id, pinned: true });
                  updateMessage(message._id, { pinned: true });
                  setMenuMsg(null);
                }}
              />
              <ActionBtn
                icon={Star}
                label="Star"
                onClick={async () => {
                  await apiClient.post("/api/messages/star", { messageId: message._id });
                  toast.success("Updated starred");
                  setMenuMsg(null);
                }}
              />
              <ActionBtn
                icon={Flag}
                label="Report"
                onClick={async () => {
                  await apiClient.post("/api/messages/report", {
                    messageId: message._id,
                    reason: "Inappropriate content",
                  });
                  toast.success("Reported");
                  setMenuMsg(null);
                }}
              />
            </div>
          )}
        </div>

        {message.reactions?.length > 0 && (
          <div className="mt-1 flex gap-1">
            {message.reactions.map((r, i) => (
              <span
                key={`${r.emoji}-${i}`}
                className="rounded-full border border-white/10 bg-white/5 px-1.5 text-xs"
              >
                {r.emoji}
              </span>
            ))}
          </div>
        )}

        <span className="mt-1 flex items-center gap-1 px-1 text-[10px] text-muted-foreground/70">
          {moment(message.timestamp).format("LT")}
          {receipt(message, outgoing)}
        </span>
      </motion.div>
    );
  };

  let lastDate = null;

  return (
    <div className="flex-1 overflow-y-auto scrollbar-thin px-4 py-4 sm:px-8">
      <div ref={topSentinel} className="h-1" />
      {selectedChatMessages.length === 0 && (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
          <p className="text-sm text-muted-foreground">{t("noMessages", lang)}</p>
        </div>
      )}
      {selectedChatMessages.map((message, index) => {
        const messageDate = moment(message.timestamp).format("YYYY-MM-DD");
        const showDate = messageDate !== lastDate;
        lastDate = messageDate;
        return (
          <div key={message._id || index}>
            {showDate && (
              <div className="my-6 flex justify-center">
                <span className="rounded-full border border-white/[0.06] bg-white/[0.03] px-3 py-1 text-[11px] uppercase tracking-wider text-muted-foreground">
                  {moment(message.timestamp).calendar(null, {
                    sameDay: "[Today]",
                    lastDay: "[Yesterday]",
                    lastWeek: "dddd",
                    sameElse: "LL",
                  })}
                </span>
              </div>
            )}
            {renderMessage(message, index)}
          </div>
        );
      })}
      <div ref={messageEndRef} />

      <AnimatePresence>
        {showImage && (
          <motion.div
            className="fixed inset-0 z-[1000] flex flex-col items-center justify-center bg-background/90 backdrop-blur-xl"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="fixed top-5 flex gap-3">
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5"
                onClick={() => downloadFile(imageURL)}
              >
                <Download className="h-5 w-5" />
              </button>
              <button
                type="button"
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/10 bg-white/5"
                onClick={() => {
                  setShowImage(false);
                  setImageURL(null);
                }}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <img
              src={`${HOST}/${imageURL}`}
              className="max-h-[80vh] max-w-[90vw] rounded-2xl object-contain"
              alt="Preview"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

const ActionBtn = ({ icon: Icon, label, onClick }) => (
  <button
    type="button"
    className="flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-xs text-foreground hover:bg-white/5"
    onClick={onClick}
  >
    <Icon className="h-3.5 w-3.5" />
    {label}
  </button>
);

export default MessageContainer;
