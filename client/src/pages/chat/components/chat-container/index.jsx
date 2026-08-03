import ChatHeader from "./components/chat-header";
import MessageBar from "./components/message-bar";
import MessageContainer from "./components/message-container";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/store";

const ChatContainer = () => {
  const { selectedChatType } = useAppStore();

  return (
    <motion.div
      className={cn(
        "relative z-10 flex h-[100dvh] w-full flex-col bg-background/40 backdrop-blur-sm md:static md:flex-1",
        "fixed inset-0 md:relative"
      )}
      key={selectedChatType}
      initial={{ opacity: 0, x: 12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
    >
      <ChatHeader />
      <MessageContainer />
      <MessageBar />
    </motion.div>
  );
};

export default ChatContainer;
