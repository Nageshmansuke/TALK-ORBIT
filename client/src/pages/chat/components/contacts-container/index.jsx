import ContactList from "@/components/common/contact-list";
import Logo from "@/components/common/logo";
import ProfileInfo from "./components/profile-info";
import FriendsPanel from "@/components/common/friends-panel";
import apiClient from "@/lib/api-client";
import {
  GET_CONTACTS_WITH_MESSAGES_ROUTE,
  GET_USER_CHANNELS,
  NOTIFICATIONS_ROUTE,
} from "@/lib/constants";
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "@/store";
import NewDM from "./components/new-dm/new-dm";
import CreateChannel from "./components/create-channel/create-channel";
import JoinChannelDialog from "@/components/common/join-channel";
import { Bell, Hash, Link2, MessageSquare, Search, Settings, Users } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { t } from "@/lib/i18n";

const ContactsContainer = () => {
  const {
    setDirectMessagesContacts,
    directMessagesContacts,
    channels,
    setChannels,
    selectedChatType,
    userInfo,
    unreadNotifications,
    setNotifications,
    setUnreadNotifications,
  } = useAppStore();
  const [search, setSearch] = useState("");
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [joinOpen, setJoinOpen] = useState(false);
  const [notifications, setLocalNotifications] = useState([]);
  const navigate = useNavigate();
  const lang = userInfo?.language || "en";

  useEffect(() => {
    const getContactsWithMessages = async () => {
      const response = await apiClient.get(GET_CONTACTS_WITH_MESSAGES_ROUTE, {
        withCredentials: true,
      });
      if (response.data.contacts) {
        setDirectMessagesContacts(response.data.contacts);
      }
    };
    getContactsWithMessages();
  }, [setDirectMessagesContacts]);

  useEffect(() => {
    const getChannels = async () => {
      const response = await apiClient.get(GET_USER_CHANNELS, {
        withCredentials: true,
      });
      if (response.data.channels) {
        setChannels(response.data.channels);
      }
    };
    getChannels();
  }, [setChannels]);

  useEffect(() => {
    apiClient
      .get(NOTIFICATIONS_ROUTE)
      .then(({ data }) => {
        setLocalNotifications(data.notifications || []);
        setNotifications(data.notifications || []);
        setUnreadNotifications(data.unreadCount || 0);
      })
      .catch(() => {});
  }, [setNotifications, setUnreadNotifications]);

  const filteredDMs = (directMessagesContacts || []).filter((c) => {
    if (!search.trim()) return true;
    const name = `${c.firstName || ""} ${c.lastName || ""}`.toLowerCase();
    return name.includes(search.toLowerCase());
  });

  const filteredChannels = (channels || []).filter((c) => {
    if (!search.trim()) return true;
    return (c.name || "").toLowerCase().includes(search.toLowerCase());
  });

  return (
    <aside
      className={cn(
        "relative z-20 flex h-full w-full flex-col border-r border-white/[0.06] bg-card/40 backdrop-blur-xl",
        "md:w-[38vw] lg:w-[32vw] xl:w-[22vw] xl:min-w-[280px] xl:max-w-[340px]",
        selectedChatType !== undefined && "hidden md:flex"
      )}
    >
      <div className="flex items-center justify-between px-5 pb-2 pt-5">
        <Logo size="sm" />
        <div className="flex items-center gap-1">
          <button
            type="button"
            className="relative flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-white/5 hover:text-foreground"
            onClick={() => setNotifOpen((v) => !v)}
            aria-label={t("notifications", lang)}
          >
            <Bell className="h-4 w-4" />
            {unreadNotifications > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] text-primary-foreground">
                {unreadNotifications}
              </span>
            )}
          </button>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-white/5 hover:text-foreground"
            onClick={() => setFriendsOpen(true)}
            aria-label={t("friends", lang)}
          >
            <Users className="h-4 w-4" />
          </button>
          <button
            type="button"
            className="flex h-8 w-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-white/5 hover:text-foreground"
            onClick={() => navigate("/settings")}
            aria-label={t("settings", lang)}
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </div>

      {notifOpen && (
        <div className="mx-4 mb-3 max-h-48 overflow-y-auto rounded-xl border border-white/10 bg-card/90 p-2 text-sm backdrop-blur-xl">
          {notifications.length === 0 && (
            <p className="p-2 text-xs text-muted-foreground">No notifications</p>
          )}
          {notifications.slice(0, 10).map((n) => (
            <div key={n._id || n.title} className="rounded-lg px-2 py-1.5 hover:bg-white/5">
              <p className="font-medium">{n.title}</p>
              <p className="text-xs text-muted-foreground">{n.body}</p>
            </div>
          ))}
        </div>
      )}

      <FriendsPanel open={friendsOpen} onOpenChange={setFriendsOpen} />
      <JoinChannelDialog open={joinOpen} onOpenChange={setJoinOpen} />

      <div className="px-4 pb-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            className="h-10 rounded-xl border-white/[0.06] bg-white/[0.03] pl-10 text-sm"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("searchConversations", lang)}
            aria-label="Search conversations"
          />
        </div>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin pb-24">
        <section className="mb-2">
          <div className="mb-1 flex items-center justify-between px-5">
            <Title icon={MessageSquare} text={t("directMessages", lang)} />
            <NewDM />
          </div>
          <ContactList contacts={filteredDMs} />
          {filteredDMs.length === 0 && (
            <p className="px-5 py-3 text-xs text-muted-foreground/70">
              {search ? "No matches" : "Start a new conversation"}
            </p>
          )}
        </section>

        <section className="mb-2">
          <div className="mb-1 flex items-center justify-between px-5">
            <Title icon={Hash} text={t("channels", lang)} />
            <div className="flex items-center gap-1">
              <button
                type="button"
                className="flex h-7 w-7 items-center justify-center rounded-lg text-muted-foreground transition-all hover:bg-primary/15 hover:text-primary"
                onClick={() => setJoinOpen(true)}
                aria-label="Join channel"
                title="Join with invite"
              >
                <Link2 className="h-3.5 w-3.5" />
              </button>
              <CreateChannel />
            </div>
          </div>
          <ContactList contacts={filteredChannels} isChannel />
          {filteredChannels.length === 0 && (
            <p className="px-5 py-3 text-xs text-muted-foreground/70">
              {search ? "No matches" : "Create your first channel"}
            </p>
          )}
        </section>
      </div>

      <ProfileInfo />
    </aside>
  );
};

export default ContactsContainer;

const Title = ({ text, icon: Icon }) => {
  return (
    <h6 className="flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
      {Icon && <Icon className="h-3.5 w-3.5 text-primary/70" />}
      {text}
    </h6>
  );
};
