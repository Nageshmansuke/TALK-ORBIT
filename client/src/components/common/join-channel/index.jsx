import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import apiClient from "@/lib/api-client";
import { JOIN_CHANNEL } from "@/lib/constants";
import { useAppStore } from "@/store";
import { toast } from "sonner";
import { useSocket } from "@/contexts/SocketContext";

const JoinChannelDialog = ({ open, onOpenChange }) => {
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const { addChannel } = useAppStore();
  const socket = useSocket();

  const join = async () => {
    if (!code.trim()) return toast.error("Enter invite code");
    try {
      setLoading(true);
      const { data } = await apiClient.post(JOIN_CHANNEL, {
        inviteCode: code.trim(),
      });
      addChannel(data.channel);
      socket?.emit("join-channel", data.channel._id);
      toast.success(`Joined #${data.channel.name}`);
      setCode("");
      onOpenChange(false);
    } catch (e) {
      toast.error(e.response?.data?.message || "Invalid invite");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-white/10 bg-card/95">
        <DialogHeader>
          <DialogTitle className="font-display">Join with invite</DialogTitle>
        </DialogHeader>
        <Input
          placeholder="Invite code"
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && join()}
        />
        <Button onClick={join} disabled={loading}>
          {loading ? "Joining…" : "Join channel"}
        </Button>
      </DialogContent>
    </Dialog>
  );
};

export default JoinChannelDialog;
