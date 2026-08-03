import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import apiClient from "@/lib/api-client";
import { SEARCH_MESSAGES_ROUTE } from "@/lib/constants";
import { useAppStore } from "@/store";
import { Search } from "lucide-react";
import moment from "moment";

const MessageSearchDialog = ({ open, onOpenChange }) => {
  const { selectedChatData, selectedChatType } = useAppStore();
  const [q, setQ] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);

  const search = async (value) => {
    setQ(value);
    if (!value.trim() || value.trim().length < 2) {
      setResults([]);
      return;
    }
    try {
      setLoading(true);
      const { data } = await apiClient.get(SEARCH_MESSAGES_ROUTE, {
        params: {
          q: value,
          chatId: selectedChatData?._id,
          chatType: selectedChatType,
        },
      });
      setResults(data.messages || []);
    } catch {
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[70vh] overflow-hidden border-white/10 bg-card/95">
        <DialogHeader>
          <DialogTitle className="font-display">Search messages</DialogTitle>
        </DialogHeader>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="pl-10"
            placeholder="Search in this chat…"
            value={q}
            onChange={(e) => search(e.target.value)}
            autoFocus
          />
        </div>
        <div className="max-h-[40vh] space-y-1 overflow-y-auto">
          {loading && <p className="p-2 text-sm text-muted-foreground">Searching…</p>}
          {!loading && q.length >= 2 && results.length === 0 && (
            <p className="p-2 text-sm text-muted-foreground">No results</p>
          )}
          {results.map((m) => (
            <div
              key={m._id}
              className="rounded-xl border border-white/5 bg-white/[0.02] px-3 py-2"
            >
              <p className="text-sm">{m.content}</p>
              <p className="mt-1 text-[10px] text-muted-foreground">
                {m.sender?.firstName || "User"} · {moment(m.timestamp).format("lll")}
              </p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default MessageSearchDialog;
