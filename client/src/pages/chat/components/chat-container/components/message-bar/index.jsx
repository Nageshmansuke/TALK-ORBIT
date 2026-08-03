import EmojiPicker from "emoji-picker-react";
import { useEffect, useRef, useState } from "react";
import { useAppStore } from "@/store";
import { useSocket } from "@/contexts/SocketContext";
import { MESSAGE_TYPES, UPLOAD_FILE } from "@/lib/constants";
import apiClient from "@/lib/api-client";
import { Mic, Paperclip, SendHorizontal, Smile, Square, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";
import { toast } from "sonner";

const MessageBar = () => {
  const emojiRef = useRef();
  const fileInputRef = useRef();
  const inputRef = useRef();
  const mediaRecorderRef = useRef(null);
  const chunksRef = useRef([]);
  const typingTimeout = useRef(null);

  const {
    selectedChatData,
    userInfo,
    selectedChatType,
    setIsUploading,
    setFileUploadProgress,
    replyTo,
    setReplyTo,
  } = useAppStore();
  const [message, setMessage] = useState("");
  const [emojiPickerOpen, setEmojiPickerOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [recording, setRecording] = useState(false);
  const [recordSeconds, setRecordSeconds] = useState(0);
  const socket = useSocket();
  const lang = userInfo?.language || "en";

  useEffect(() => {
    function handleClickOutside(event) {
      if (emojiRef.current && !emojiRef.current.contains(event.target)) {
        setEmojiPickerOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    let timer;
    if (recording) {
      timer = setInterval(() => setRecordSeconds((s) => s + 1), 1000);
    } else setRecordSeconds(0);
    return () => clearInterval(timer);
  }, [recording]);

  const emitTyping = (isTyping) => {
    if (!socket || !selectedChatData) return;
    socket.emit("typing", {
      chatId: selectedChatData._id,
      chatType: selectedChatType,
      isTyping,
    });
  };

  const handleMessageChange = (event) => {
    setMessage(event.target.value);
    emitTyping(true);
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => emitTyping(false), 1200);
  };

  const handleSendMessage = async () => {
    if (!message.trim() || !socket) return;
    const payload = {
      sender: userInfo.id,
      content: message.trim(),
      messageType: MESSAGE_TYPES.TEXT,
      replyTo: replyTo?._id,
    };

    if (selectedChatType === "contact") {
      socket.emit("sendMessage", {
        ...payload,
        recipient: selectedChatData._id,
      });
    } else if (selectedChatType === "channel") {
      socket.emit("send-channel-message", {
        ...payload,
        channelId: selectedChatData._id,
      });
    }
    setMessage("");
    setReplyTo(null);
    emitTyping(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleAttachmentChange = async (event) => {
    try {
      const file = event.target.files[0];
      if (!file) return;
      const formData = new FormData();
      formData.append("file", file);
      setIsUploading(true);
      const response = await apiClient.post(UPLOAD_FILE, formData, {
        withCredentials: true,
        onUploadProgress: (data) => {
          setFileUploadProgress(Math.round((100 * data.loaded) / data.total));
        },
      });

      if (response.status === 200 && response.data) {
        setIsUploading(false);
        const filePayload = {
          sender: userInfo.id,
          content: undefined,
          messageType: MESSAGE_TYPES.FILE,
          fileUrl: response.data.filePath,
          fileName: response.data.fileName,
          fileSize: response.data.fileSize,
          mimeType: response.data.mimeType,
          replyTo: replyTo?._id,
        };
        if (selectedChatType === "contact") {
          socket.emit("sendMessage", {
            ...filePayload,
            recipient: selectedChatData._id,
          });
        } else {
          socket.emit("send-channel-message", {
            ...filePayload,
            channelId: selectedChatData._id,
          });
        }
        setReplyTo(null);
      }
    } catch (error) {
      setIsUploading(false);
      toast.error(error.response?.data?.message || "Upload failed");
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      recorder.ondataavailable = (e) => chunksRef.current.push(e.data);
      recorder.onstop = async () => {
        stream.getTracks().forEach((t) => t.stop());
        const blob = new Blob(chunksRef.current, { type: "audio/webm" });
        const file = new File([blob], `voice-${Date.now()}.webm`, {
          type: "audio/webm",
        });
        const formData = new FormData();
        formData.append("file", file);
        setIsUploading(true);
        try {
          const response = await apiClient.post(UPLOAD_FILE, formData);
          const duration = recordSeconds;
          const audioPayload = {
            sender: userInfo.id,
            messageType: MESSAGE_TYPES.AUDIO,
            audioUrl: response.data.filePath,
            audioDuration: duration,
            replyTo: replyTo?._id,
          };
          if (selectedChatType === "contact") {
            socket.emit("sendMessage", {
              ...audioPayload,
              recipient: selectedChatData._id,
            });
          } else {
            socket.emit("send-channel-message", {
              ...audioPayload,
              channelId: selectedChatData._id,
            });
          }
          setReplyTo(null);
        } catch (e) {
          toast.error("Voice upload failed");
        } finally {
          setIsUploading(false);
          socket?.emit("recording", {
            chatId: selectedChatData._id,
            chatType: selectedChatType,
            isRecording: false,
          });
        }
      };
      recorder.start();
      setRecording(true);
      socket?.emit("recording", {
        chatId: selectedChatData._id,
        chatType: selectedChatType,
        isRecording: true,
      });
    } catch {
      toast.error("Microphone access denied");
    }
  };

  const stopRecording = () => {
    mediaRecorderRef.current?.stop();
    setRecording(false);
  };

  const canSend = message.trim().length > 0;

  return (
    <div className="relative z-10 shrink-0 px-3 pb-4 pt-2 sm:px-6">
      <AnimatePresence>
        {replyTo && (
          <motion.div
            className="mb-2 flex items-center justify-between rounded-xl border border-primary/20 bg-primary/10 px-3 py-2 text-sm"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 6 }}
          >
            <div className="min-w-0">
              <p className="text-xs font-medium text-primary">Replying</p>
              <p className="truncate text-muted-foreground">
                {replyTo.content || "Attachment"}
              </p>
            </div>
            <button type="button" onClick={() => setReplyTo(null)} aria-label="Cancel reply">
              <X className="h-4 w-4 text-muted-foreground" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        className={cn(
          "glass-strong flex items-center gap-2 rounded-2xl p-2 transition-all duration-300",
          focused && "border-primary/30 shadow-glow"
        )}
      >
        <button
          type="button"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-white/[0.06] hover:text-foreground"
          onClick={() => fileInputRef.current?.click()}
          aria-label="Attach file"
        >
          <Paperclip className="h-5 w-5" />
        </button>
        <input
          type="file"
          className="hidden"
          ref={fileInputRef}
          onChange={handleAttachmentChange}
        />

        {recording ? (
          <div className="flex flex-1 items-center gap-3 px-2 text-sm text-rose-400">
            <span className="h-2 w-2 animate-pulse rounded-full bg-rose-400" />
            Recording… {recordSeconds}s
          </div>
        ) : (
          <input
            ref={inputRef}
            type="text"
            className="min-w-0 flex-1 bg-transparent px-1 py-2.5 text-sm text-foreground placeholder:text-muted-foreground/50 focus:outline-none"
            placeholder={t("typeMessage", lang)}
            value={message}
            onChange={handleMessageChange}
            onKeyDown={handleKeyDown}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            aria-label="Message input"
          />
        )}

        <div className="relative" ref={emojiRef}>
          <button
            type="button"
            className={cn(
              "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-all",
              emojiPickerOpen
                ? "bg-primary/15 text-primary"
                : "text-muted-foreground hover:bg-white/[0.06] hover:text-foreground"
            )}
            onClick={() => setEmojiPickerOpen((o) => !o)}
            aria-label="Emoji picker"
          >
            <Smile className="h-5 w-5" />
          </button>
          <AnimatePresence>
            {emojiPickerOpen && (
              <motion.div
                className="absolute bottom-14 right-0 z-50"
                initial={{ opacity: 0, y: 8, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: 8, scale: 0.95 }}
              >
                <EmojiPicker
                  theme="dark"
                  open
                  onEmojiClick={(emoji) => {
                    setMessage((msg) => msg + emoji.emoji);
                    inputRef.current?.focus();
                  }}
                  autoFocusSearch={false}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {recording ? (
          <button
            type="button"
            className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500/20 text-rose-400"
            onClick={stopRecording}
            aria-label="Stop recording"
          >
            <Square className="h-4 w-4 fill-current" />
          </button>
        ) : canSend ? (
          <motion.button
            type="button"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-r from-primary to-cyan-400 text-primary-foreground shadow-glow"
            onClick={handleSendMessage}
            aria-label="Send message"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <SendHorizontal className="h-5 w-5" />
          </motion.button>
        ) : (
          <button
            type="button"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary"
            onClick={startRecording}
            aria-label="Record voice message"
          >
            <Mic className="h-5 w-5" />
          </button>
        )}
      </div>
    </div>
  );
};

export default MessageBar;
