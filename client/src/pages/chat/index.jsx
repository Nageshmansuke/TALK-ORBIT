import { useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ChatContainer from "./components/chat-container";
import ContactsContainer from "./components/contacts-container";
import { useAppStore } from "@/store";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import EmptyChatContainer from "./components/empty-chat-container";
import AmbientBackground from "@/components/common/ambient-background";

const TransferOverlay = ({ label, progress }) => (
  <motion.div
    className="fixed inset-0 z-50 flex flex-col items-center justify-center gap-6 bg-background/80 backdrop-blur-xl"
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    exit={{ opacity: 0 }}
  >
    <div className="relative flex h-24 w-24 items-center justify-center">
      <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96">
        <circle
          cx="48"
          cy="48"
          r="40"
          fill="none"
          stroke="hsl(222 25% 16%)"
          strokeWidth="6"
        />
        <circle
          cx="48"
          cy="48"
          r="40"
          fill="none"
          stroke="url(#progressGrad)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={251.3}
          strokeDashoffset={251.3 - (251.3 * progress) / 100}
          className="transition-all duration-300"
        />
        <defs>
          <linearGradient id="progressGrad" x1="0" y1="0" x2="96" y2="96">
            <stop stopColor="hsl(191, 95%, 52%)" />
            <stop offset="1" stopColor="hsl(250, 80%, 68%)" />
          </linearGradient>
        </defs>
      </svg>
      <span className="absolute font-display text-lg font-semibold text-foreground">
        {progress}%
      </span>
    </div>
    <p className="font-display text-xl font-medium tracking-tight text-foreground">
      {label}
    </p>
  </motion.div>
);

const Chat = () => {
  const {
    userInfo,
    selectedChatType,
    isUploading,
    fileUploadProgress,
    isDownloading,
    downloadProgress,
  } = useAppStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!userInfo.profileSetup) {
      toast("Please setup profile to continue.");
      navigate("/profile");
    }
  }, [userInfo, navigate]);

  return (
    <div className="relative flex h-[100dvh] overflow-hidden bg-background text-foreground">
      <AmbientBackground intensity="subtle" className="opacity-40" />

      <AnimatePresence>
        {isUploading && (
          <TransferOverlay label="Uploading file" progress={fileUploadProgress} />
        )}
        {isDownloading && (
          <TransferOverlay label="Downloading file" progress={downloadProgress} />
        )}
      </AnimatePresence>

      <ContactsContainer />
      {selectedChatType === undefined ? (
        <EmptyChatContainer />
      ) : (
        <ChatContainer />
      )}
    </div>
  );
};

export default Chat;
