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
import { CHANNEL_ROUTES, HOST } from "@/lib/constants";
import { useAppStore } from "@/store";
import { toast } from "sonner";
import { Copy, LogOut, Trash2, UserMinus, Shield, Ban } from "lucide-react";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { getColor, cn } from "@/lib/utils";

const ChannelManagePanel = ({ open, onOpenChange }) => {
  const {
    selectedChatData,
    setSelectedChatData,
    setChannels,
    channels,
    userInfo,
    closeChat,
  } = useAppStore();
  const [description, setDescription] = useState(selectedChatData?.description || "");
  const [saving, setSaving] = useState(false);

  if (!selectedChatData) return null;

  const channelId = selectedChatData._id;
  const isOwner = selectedChatData.admin === userInfo?.id || selectedChatData.admin?._id === userInfo?.id;
  const isAdmin =
    isOwner ||
    (selectedChatData.admins || []).some(
      (a) => (a._id || a) === userInfo?.id
    );

  const members = selectedChatData.members || [];

  const refreshChannel = (channel) => {
    setSelectedChatData(channel);
    setChannels(channels.map((c) => (c._id === channel._id ? channel : c)));
  };

  const saveInfo = async () => {
    try {
      setSaving(true);
      const { data } = await apiClient.patch(`${CHANNEL_ROUTES}/${channelId}`, {
        description,
        name: selectedChatData.name,
      });
      refreshChannel(data.channel);
      toast.success("Channel updated");
    } catch (e) {
      toast.error(e.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const copyInvite = () => {
    if (!selectedChatData.inviteCode) {
      toast.error("No invite code");
      return;
    }
    navigator.clipboard.writeText(selectedChatData.inviteCode);
    toast.success("Invite code copied");
  };

  const removeMember = async (memberId) => {
    try {
      const { data } = await apiClient.delete(
        `${CHANNEL_ROUTES}/${channelId}/members/${memberId}`
      );
      refreshChannel(data.channel);
      toast.success("Member removed");
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };

  const promote = async (memberId) => {
    try {
      const { data } = await apiClient.post(
        `${CHANNEL_ROUTES}/${channelId}/promote/${memberId}`
      );
      refreshChannel(data.channel);
      toast.success("Promoted to admin");
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };

  const ban = async (memberId) => {
    try {
      const { data } = await apiClient.post(
        `${CHANNEL_ROUTES}/${channelId}/ban/${memberId}`
      );
      refreshChannel(data.channel);
      toast.success("Member banned");
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };

  const leave = async () => {
    try {
      await apiClient.post(`${CHANNEL_ROUTES}/${channelId}/leave`);
      setChannels(channels.filter((c) => c._id !== channelId));
      closeChat();
      onOpenChange(false);
      toast.success("Left channel");
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };

  const deleteChannel = async () => {
    if (!confirm("Delete this channel permanently?")) return;
    try {
      await apiClient.delete(`${CHANNEL_ROUTES}/${channelId}`);
      setChannels(channels.filter((c) => c._id !== channelId));
      closeChat();
      onOpenChange(false);
      toast.success("Channel deleted");
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[85vh] overflow-y-auto border-white/10 bg-card/95">
        <DialogHeader>
          <DialogTitle className="font-display">
            Manage #{selectedChatData.name}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-5">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Description
            </p>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Channel description"
              disabled={!isAdmin}
            />
            {isAdmin && (
              <Button className="mt-2" size="sm" onClick={saveInfo} disabled={saving}>
                Save
              </Button>
            )}
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Invite code
            </p>
            <div className="flex gap-2">
              <Input readOnly value={selectedChatData.inviteCode || "—"} />
              <Button variant="outline" size="icon" onClick={copyInvite} aria-label="Copy invite">
                <Copy className="h-4 w-4" />
              </Button>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Members ({members.length})
            </p>
            <div className="space-y-1">
              {members.map((m) => {
                const member = typeof m === "object" ? m : { _id: m };
                const id = member._id || m;
                return (
                  <div
                    key={id}
                    className="flex items-center justify-between rounded-xl px-2 py-2 hover:bg-white/[0.03]"
                  >
                    <div className="flex items-center gap-2">
                      <Avatar className="h-8 w-8">
                        {member.image ? (
                          <AvatarImage src={`${HOST}/${member.image}`} className="object-cover" />
                        ) : (
                          <div
                            className={cn(
                              "flex h-8 w-8 items-center justify-center rounded-full text-xs uppercase",
                              getColor(member.color)
                            )}
                          >
                            {(member.firstName || "?")[0]}
                          </div>
                        )}
                      </Avatar>
                      <span className="text-sm">
                        {member.firstName
                          ? `${member.firstName} ${member.lastName || ""}`
                          : id}
                      </span>
                    </div>
                    {isAdmin && id !== userInfo?.id && (
                      <div className="flex gap-1">
                        {isOwner && (
                          <button
                            type="button"
                            className="rounded-lg p-1.5 text-muted-foreground hover:bg-primary/10 hover:text-primary"
                            onClick={() => promote(id)}
                            aria-label="Promote"
                          >
                            <Shield className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          className="rounded-lg p-1.5 text-muted-foreground hover:bg-amber-500/10 hover:text-amber-400"
                          onClick={() => ban(id)}
                          aria-label="Ban"
                        >
                          <Ban className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          className="rounded-lg p-1.5 text-muted-foreground hover:bg-rose-500/10 hover:text-rose-400"
                          onClick={() => removeMember(id)}
                          aria-label="Remove"
                        >
                          <UserMinus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-2 border-t border-white/10 pt-4">
            {!isOwner && (
              <Button variant="outline" onClick={leave}>
                <LogOut className="h-4 w-4" />
                Leave channel
              </Button>
            )}
            {isOwner && (
              <Button variant="destructive" onClick={deleteChannel}>
                <Trash2 className="h-4 w-4" />
                Delete channel
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ChannelManagePanel;
