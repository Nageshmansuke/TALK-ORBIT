import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import MultipleSelector from "@/components/ui/multipleselect";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";
import apiClient from "@/lib/api-client";
import { CREATE_CHANNEL, GET_ALL_CONTACTS } from "@/lib/constants";
import { useSocket } from "@/contexts/SocketContext";
import { useAppStore } from "@/store";
import { Input } from "@/components/ui/input";
import { Hash, Plus } from "lucide-react";

const CreateChannel = () => {
  const [newChannelModal, setNewChannelModal] = useState(false);
  const [allContacts, setAllContacts] = useState([]);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [channelName, setChannelName] = useState("");
  const [creating, setCreating] = useState(false);
  const socket = useSocket();
  const { addChannel } = useAppStore();

  useEffect(() => {
    const getData = async () => {
      const response = await apiClient.get(GET_ALL_CONTACTS, {
        withCredentials: true,
      });
      setAllContacts(response.data.contacts);
    };
    getData();
  }, []);

  const createChannel = async () => {
    if (!channelName.trim()) return;
    try {
      setCreating(true);
      const response = await apiClient.post(
        CREATE_CHANNEL,
        {
          name: channelName,
          members: selectedContacts.map((contact) => contact.value),
        },
        { withCredentials: true }
      );
      if (response.status === 201) {
        setChannelName("");
        setSelectedContacts([]);
        setNewChannelModal(false);
        addChannel(response.data.channel);
        socket.emit("add-channel-notify", response.data.channel);
      }
    } finally {
      setCreating(false);
    }
  };

  return (
    <>
      <TooltipProvider delayDuration={200}>
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-all hover:bg-primary/15 hover:text-primary"
              onClick={() => setNewChannelModal(true)}
              aria-label="Create channel"
            >
              <Plus className="h-4 w-4" />
            </button>
          </TooltipTrigger>
          <TooltipContent side="top" className="glass border-white/10">
            Create channel
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <Dialog open={newChannelModal} onOpenChange={setNewChannelModal}>
        <DialogDescription className="hidden">
          Please insert details
        </DialogDescription>
        <DialogContent className="flex w-[min(400px,92vw)] flex-col gap-4 border-white/10 bg-card/95 text-foreground">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 font-display">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
                <Hash className="h-4 w-4" />
              </span>
              Create a channel
            </DialogTitle>
          </DialogHeader>
          <Input
            placeholder="Channel name"
            value={channelName}
            onChange={(e) => setChannelName(e.target.value)}
            aria-label="Channel name"
          />
          <MultipleSelector
            className="rounded-xl border-white/10 bg-white/[0.03] py-2 text-foreground"
            defaultOptions={allContacts}
            placeholder="Add members…"
            value={selectedContacts}
            onChange={setSelectedContacts}
            emptyIndicator={
              <p className="py-4 text-center text-sm text-muted-foreground">
                No results found.
              </p>
            }
          />
          <Button
            onClick={createChannel}
            className="w-full"
            size="lg"
            disabled={creating || !channelName.trim()}
          >
            {creating ? "Creating…" : "Create channel"}
          </Button>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CreateChannel;
