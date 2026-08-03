import { HOST } from "@/lib/constants";
import { getColor, cn } from "@/lib/utils";
import { useAppStore } from "@/store";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Hash } from "lucide-react";
import { motion } from "framer-motion";

const ContactList = ({ contacts, isChannel = false }) => {
  const {
    selectedChatData,
    setSelectedChatType,
    setSelectedChatData,
    setSelectedChatMessages,
    onlineUsers,
  } = useAppStore();

  const handleClick = (contact) => {
    if (isChannel) setSelectedChatType("channel");
    else setSelectedChatType("contact");
    setSelectedChatData(contact);
    if (selectedChatData && selectedChatData._id !== contact._id) {
      setSelectedChatMessages([]);
    }
  };

  return (
    <div className="mt-1 space-y-0.5 px-2">
      {contacts.map((contact, index) => {
        const isActive =
          selectedChatData && selectedChatData._id === contact._id;
        const isOnline =
          onlineUsers[contact._id]?.isOnline ?? contact.isOnline ?? false;

        return (
          <motion.button
            key={contact._id}
            type="button"
            initial={{ opacity: 0, x: -8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: Math.min(index * 0.03, 0.3) }}
            className={cn(
              "group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-300",
              isActive
                ? "bg-gradient-to-r from-primary/20 to-accent/10 text-foreground ring-1 ring-primary/25"
                : "text-muted-foreground hover:bg-white/[0.04] hover:text-foreground"
            )}
            onClick={() => handleClick(contact)}
          >
            {isActive && (
              <motion.span
                layoutId="active-contact"
                className="absolute left-0 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-primary shadow-glow"
                transition={{ type: "spring", stiffness: 400, damping: 30 }}
              />
            )}

            {!isChannel ? (
              <div className="relative">
                <Avatar className="h-10 w-10 ring-2 ring-white/5 transition-transform duration-300 group-hover:scale-105">
                  {contact.image && (
                    <AvatarImage
                      src={`${HOST}/${contact.image}`}
                      alt="profile"
                      className="h-full w-full rounded-full object-cover"
                    />
                  )}
                  <AvatarFallback
                    className={cn(
                      "flex h-10 w-10 items-center justify-center rounded-full text-sm font-semibold uppercase",
                      isActive
                        ? "bg-primary/20 text-primary border border-primary/30"
                        : getColor(contact.color)
                    )}
                  >
                    {contact.firstName?.split("").shift() || "?"}
                  </AvatarFallback>
                </Avatar>
                {isOnline && (
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full border-2 border-card bg-emerald-400" />
                )}
              </div>
            ) : (
              <div
                className={cn(
                  "flex h-10 w-10 items-center justify-center rounded-xl transition-all duration-300",
                  isActive
                    ? "bg-primary/20 text-primary"
                    : "bg-white/[0.06] text-muted-foreground group-hover:bg-white/[0.1]"
                )}
              >
                <Hash className="h-4 w-4" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <span className="block truncate text-sm font-medium">
                {isChannel
                  ? contact.name
                  : `${contact.firstName || ""} ${contact.lastName || ""}`.trim() ||
                    contact.username}
              </span>
              <span className="block truncate text-xs text-muted-foreground/70">
                {contact.lastMessage || contact.email || (isOnline ? "Online" : "Offline")}
              </span>
            </div>
          </motion.button>
        );
      })}
    </div>
  );
};

export default ContactList;
