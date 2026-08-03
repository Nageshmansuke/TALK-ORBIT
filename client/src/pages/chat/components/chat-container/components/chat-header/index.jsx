import { useState } from "react";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { useAppStore } from "@/store";
import {
  HOST,
  CLEAR_CHAT_ROUTE,
  CHAT_META_ROUTE,
  BLOCK_USER_ROUTE,
} from "@/lib/constants";
import { getColor, cn } from "@/lib/utils";
import {
  Archive,
  Eraser,
  Hash,
  MoreVertical,
  Phone,
  Pin,
  Search,
  Settings2,
  Video,
  Ban,
  X,
} from "lucide-react";
import { motion } from "framer-motion";
import moment from "moment";
import { t } from "@/lib/i18n";
import apiClient from "@/lib/api-client";
import { toast } from "sonner";
import ChannelManagePanel from "@/components/common/channel-manage";
import MessageSearchDialog from "@/components/common/message-search";

const ChatHeader = () => {
  const {
    selectedChatData,
    closeChat,
    selectedChatType,
    onlineUsers,
    typingUsers,
    userInfo,
    setSelectedChatMessages,
  } = useAppStore();

  const [menuOpen, setMenuOpen] = useState(false);
  const [manageOpen, setManageOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  const lang = userInfo?.language || "en";
  const presence = onlineUsers[selectedChatData?._id];
  const isOnline =
    presence?.isOnline ?? selectedChatData?.isOnline ?? false;
  const isTyping = !!typingUsers[selectedChatData?._id];

  const displayName =
    selectedChatType === "channel"
      ? selectedChatData.name
      : selectedChatData.firstName && selectedChatData.lastName
        ? `${selectedChatData.firstName} ${selectedChatData.lastName}`
        : selectedChatData.email || selectedChatData.username || "";

  const statusText = () => {
    if (selectedChatType === "channel") return "Channel";
    if (isTyping) return t("typing", lang);
    if (isOnline) return t("online", lang);
    if (presence?.lastSeen || selectedChatData?.lastSeen) {
      return `Last seen ${moment(presence?.lastSeen || selectedChatData.lastSeen).fromNow()}`;
    }
    return t("offline", lang);
  };

  const startCall = (type) => {
    if (selectedChatType === "contact" && window.__talkorbitStartCall) {
      window.__talkorbitStartCall(selectedChatData._id, type);
    }
  };

  const clearChat = async () => {
    try {
      await apiClient.post(CLEAR_CHAT_ROUTE, {
        chatId: selectedChatData._id,
        chatType: selectedChatType,
      });
      setSelectedChatMessages([]);
      toast.success("Chat cleared");
      setMenuOpen(false);
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to clear");
    }
  };

  const chatMeta = async (action) => {
    try {
      await apiClient.post(CHAT_META_ROUTE, {
        chatId: selectedChatData._id,
        chatType: selectedChatType,
        action,
      });
      toast.success(`Chat ${action}d`);
      setMenuOpen(false);
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };

  const blockUser = async () => {
    if (!confirm("Block this user?")) return;
    try {
      await apiClient.post(`${BLOCK_USER_ROUTE}/${selectedChatData._id}`);
      toast.success("User blocked");
      closeChat();
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };

  return (
    <header className="relative z-10 flex h-16 shrink-0 items-center justify-between border-b border-white/[0.06] bg-card/40 px-4 backdrop-blur-xl sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <div className="relative shrink-0">
          {selectedChatType === "contact" ? (
            <Avatar className="h-10 w-10 ring-2 ring-primary/20">
              {selectedChatData.image ? (
                <AvatarImage
                  src={`${HOST}/${selectedChatData.image}`}
                  alt="profile"
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <div
                  className={cn(
                    "flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold uppercase",
                    getColor(selectedChatData.color)
                  )}
                >
                  {selectedChatData.firstName
                    ? selectedChatData.firstName.split("").shift()
                    : (selectedChatData.email || "?").split("").shift()}
                </div>
              )}
            </Avatar>
          ) : (
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/15 text-primary">
              <Hash className="h-5 w-5" />
            </div>
          )}
          {selectedChatType === "contact" && isOnline && (
            <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-400" />
          )}
        </div>

        <div className="min-w-0">
          <motion.h2
            key={displayName}
            className="truncate font-display text-base font-semibold tracking-tight"
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
          >
            {displayName}
          </motion.h2>
          <p className="truncate text-xs text-muted-foreground">{statusText()}</p>
        </div>
      </div>

      <div className="relative flex items-center gap-1">
        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-white/[0.06] hover:text-foreground"
          onClick={() => setSearchOpen(true)}
          aria-label="Search messages"
        >
          <Search className="h-4 w-4" />
        </button>

        {selectedChatType === "contact" && (
          <>
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-primary/10 hover:text-primary"
              onClick={() => startCall("voice")}
              aria-label="Voice call"
            >
              <Phone className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-primary/10 hover:text-primary"
              onClick={() => startCall("video")}
              aria-label="Video call"
            >
              <Video className="h-4 w-4" />
            </button>
          </>
        )}

        {selectedChatType === "channel" && (
          <button
            type="button"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-white/[0.06] hover:text-foreground"
            onClick={() => setManageOpen(true)}
            aria-label="Manage channel"
          >
            <Settings2 className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-white/[0.06] hover:text-foreground"
          onClick={() => setMenuOpen((v) => !v)}
          aria-label="More actions"
        >
          <MoreVertical className="h-4 w-4" />
        </button>

        {menuOpen && (
          <div className="absolute right-10 top-11 z-30 min-w-[180px] rounded-xl border border-white/10 bg-card/95 p-1 shadow-lift backdrop-blur-xl">
            <MenuItem
              icon={Pin}
              label="Pin chat"
              onClick={() => chatMeta("pin")}
            />
            <MenuItem
              icon={Archive}
              label="Archive chat"
              onClick={() => chatMeta("archive")}
            />
            {selectedChatType === "contact" && (
              <MenuItem icon={Eraser} label="Clear chat" onClick={clearChat} />
            )}
            {selectedChatType === "contact" && (
              <MenuItem icon={Ban} label="Block user" onClick={blockUser} />
            )}
          </div>
        )}

        <button
          type="button"
          className="flex h-9 w-9 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-white/[0.06] hover:text-foreground"
          onClick={closeChat}
          aria-label="Close chat"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <ChannelManagePanel open={manageOpen} onOpenChange={setManageOpen} />
      <MessageSearchDialog open={searchOpen} onOpenChange={setSearchOpen} />
    </header>
  );
};

const MenuItem = ({ icon: Icon, label, onClick }) => (
  <button
    type="button"
    className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm hover:bg-white/5"
    onClick={onClick}
  >
    <Icon className="h-4 w-4 text-muted-foreground" />
    {label}
  </button>
);

export default ChatHeader;
