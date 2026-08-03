import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import apiClient from "@/lib/api-client";
import {
  FRIEND_REQUESTS_ROUTE,
  FRIEND_RESPOND_ROUTE,
  FRIEND_REQUEST_ROUTE,
  FRIENDS_ROUTE,
  SUGGESTIONS_ROUTE,
  HOST,
} from "@/lib/constants";
import { Avatar, AvatarImage } from "@/components/ui/avatar";
import { getColor, cn } from "@/lib/utils";
import { useAppStore } from "@/store";
import { toast } from "sonner";
import { UserPlus } from "lucide-react";

const FriendsPanel = ({ open, onOpenChange }) => {
  const { setFriends, setFriendRequests, friends, friendRequests } = useAppStore();
  const [suggestions, setSuggestions] = useState([]);
  const [searchId, setSearchId] = useState("");

  const load = async () => {
    const [f, r, s] = await Promise.all([
      apiClient.get(FRIENDS_ROUTE),
      apiClient.get(FRIEND_REQUESTS_ROUTE),
      apiClient.get(SUGGESTIONS_ROUTE),
    ]);
    setFriends(f.data.friends || []);
    setFriendRequests(r.data.requests || []);
    setSuggestions(s.data.suggestions || []);
  };

  useEffect(() => {
    if (open) load().catch(console.log);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const respond = async (fromUserId, accept) => {
    await apiClient.post(FRIEND_RESPOND_ROUTE, { fromUserId, accept });
    toast.success(accept ? "Friend added" : "Request rejected");
    load();
  };

  const sendRequest = async (userId) => {
    try {
      await apiClient.post(FRIEND_REQUEST_ROUTE, { userId });
      toast.success("Request sent");
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[80vh] overflow-y-auto border-white/10 bg-card/95">
        <DialogHeader>
          <DialogTitle className="font-display">Friends</DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <section>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Requests
            </h4>
            {friendRequests?.length === 0 && (
              <p className="text-sm text-muted-foreground">No pending requests</p>
            )}
            {friendRequests?.map((r) => (
              <UserRow key={r.from?._id} user={r.from}>
                <Button size="sm" onClick={() => respond(r.from._id, true)}>Accept</Button>
                <Button size="sm" variant="ghost" onClick={() => respond(r.from._id, false)}>
                  Reject
                </Button>
              </UserRow>
            ))}
          </section>

          <section>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Your friends
            </h4>
            {friends?.map((u) => (
              <UserRow key={u._id} user={u} />
            ))}
          </section>

          <section>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Suggested
            </h4>
            {suggestions.map((u) => (
              <UserRow key={u._id} user={u}>
                <Button size="sm" variant="outline" onClick={() => sendRequest(u._id)}>
                  <UserPlus className="h-3.5 w-3.5" />
                  Add
                </Button>
              </UserRow>
            ))}
          </section>

          <section>
            <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Send by user id
            </h4>
            <div className="flex gap-2">
              <Input
                placeholder="User ObjectId"
                value={searchId}
                onChange={(e) => setSearchId(e.target.value)}
              />
              <Button onClick={() => sendRequest(searchId)}>Send</Button>
            </div>
          </section>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const UserRow = ({ user, children }) => {
  if (!user) return null;
  return (
    <div className="mb-2 flex items-center justify-between gap-2 rounded-xl px-2 py-2 hover:bg-white/[0.03]">
      <div className="flex min-w-0 items-center gap-3">
        <Avatar className="h-9 w-9">
          {user.image ? (
            <AvatarImage src={`${HOST}/${user.image}`} className="object-cover" />
          ) : (
            <div
              className={cn(
                "flex h-9 w-9 items-center justify-center rounded-full text-xs uppercase",
                getColor(user.color)
              )}
            >
              {(user.firstName || user.username || "?")[0]}
            </div>
          )}
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-medium">
            {user.firstName ? `${user.firstName} ${user.lastName || ""}` : user.username}
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {user.isOnline ? "Online" : "Offline"}
          </p>
        </div>
      </div>
      <div className="flex gap-1">{children}</div>
    </div>
  );
};

export default FriendsPanel;
