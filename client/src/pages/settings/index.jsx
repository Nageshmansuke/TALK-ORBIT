import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, Bell, Globe, Lock, Palette, Shield } from "lucide-react";
import apiClient from "@/lib/api-client";
import {
  SETTINGS_ROUTE,
  CHANGE_PASSWORD_ROUTE,
} from "@/lib/constants";
import { useAppStore } from "@/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import Logo from "@/components/common/logo";
import AmbientBackground from "@/components/common/ambient-background";
import { toast } from "sonner";
import { t } from "@/lib/i18n";

const Settings = () => {
  const navigate = useNavigate();
  const { userInfo, setUserInfo, setSettings } = useAppStore();
  const [theme, setTheme] = useState("dark");
  const [language, setLanguage] = useState("en");
  const [notifications, setNotifications] = useState({});
  const [privacy, setPrivacy] = useState({});
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const lang = language || userInfo?.language || "en";

  useEffect(() => {
    const load = async () => {
      const { data } = await apiClient.get(SETTINGS_ROUTE);
      setTheme(data.settings?.theme || "dark");
      setLanguage(data.language || "en");
      setNotifications(data.settings?.notifications || {});
      setPrivacy(data.privacy || {});
      setSettings(data);
    };
    load().catch(console.log);
  }, [setSettings]);

  const save = async () => {
    try {
      const { data } = await apiClient.patch(SETTINGS_ROUTE, {
        language,
        settings: { theme, notifications },
        privacy,
      });
      setUserInfo({ ...userInfo, ...data.user });
      toast.success("Settings saved");
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to save");
    }
  };

  const changePassword = async () => {
    try {
      await apiClient.post(CHANGE_PASSWORD_ROUTE, { currentPassword, newPassword });
      toast.success("Password changed");
      setCurrentPassword("");
      setNewPassword("");
    } catch (e) {
      toast.error(e.response?.data?.message || "Failed to change password");
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-background p-4 md:p-8">
      <AmbientBackground intensity="subtle" />
      <motion.div
        className="relative z-10 mx-auto max-w-2xl rounded-3xl border border-white/[0.08] bg-card/50 p-6 shadow-lift backdrop-blur-2xl sm:p-8"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <div className="mb-8 flex items-center justify-between">
          <button
            type="button"
            onClick={() => navigate("/chat")}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03]"
            aria-label="Back"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <Logo size="sm" />
          <div className="w-10" />
        </div>

        <h1 className="mb-6 font-display text-2xl font-semibold">{t("settings", lang)}</h1>

        <Section icon={Palette} title={t("theme", lang)}>
          <div className="flex gap-2">
            {["dark", "light", "system"].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setTheme(v)}
                className={`rounded-xl px-4 py-2 text-sm capitalize ${
                  theme === v ? "bg-primary/20 text-primary" : "bg-white/5"
                }`}
              >
                {v}
              </button>
            ))}
          </div>
        </Section>

        <Section icon={Globe} title={t("language", lang)}>
          <div className="flex gap-2">
            {[
              { id: "en", label: "English" },
              { id: "hi", label: "हिन्दी" },
              { id: "mr", label: "मराठी" },
            ].map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => setLanguage(v.id)}
                className={`rounded-xl px-4 py-2 text-sm ${
                  language === v.id ? "bg-primary/20 text-primary" : "bg-white/5"
                }`}
              >
                {v.label}
              </button>
            ))}
          </div>
        </Section>

        <Section icon={Bell} title={t("notifications", lang)}>
          {["messages", "friends", "groups", "calls", "sound"].map((key) => (
            <label key={key} className="mb-2 flex items-center justify-between text-sm capitalize">
              {key}
              <input
                type="checkbox"
                checked={notifications[key] !== false}
                onChange={(e) =>
                  setNotifications({ ...notifications, [key]: e.target.checked })
                }
              />
            </label>
          ))}
        </Section>

        <Section icon={Shield} title={t("privacy", lang)}>
          {["lastSeen", "profilePhoto", "about"].map((key) => (
            <label key={key} className="mb-2 flex items-center justify-between text-sm capitalize">
              {key}
              <select
                className="rounded-lg border border-white/10 bg-white/5 px-2 py-1"
                value={privacy[key] || "everyone"}
                onChange={(e) => setPrivacy({ ...privacy, [key]: e.target.value })}
              >
                <option value="everyone">Everyone</option>
                <option value="friends">Friends</option>
                <option value="nobody">Nobody</option>
              </select>
            </label>
          ))}
          <label className="flex items-center justify-between text-sm">
            Read receipts
            <input
              type="checkbox"
              checked={privacy.readReceipts !== false}
              onChange={(e) =>
                setPrivacy({ ...privacy, readReceipts: e.target.checked })
              }
            />
          </label>
        </Section>

        <Section icon={Lock} title="Change password">
          <div className="flex flex-col gap-3">
            <Input
              type="password"
              placeholder="Current password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
            />
            <Input
              type="password"
              placeholder="New password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            <Button variant="outline" onClick={changePassword}>
              Update password
            </Button>
          </div>
        </Section>

        <Button className="mt-6 w-full" size="lg" onClick={save}>
          Save settings
        </Button>
      </motion.div>
    </div>
  );
};

const Section = ({ icon: Icon, title, children }) => (
  <div className="mb-6 rounded-2xl border border-white/[0.06] bg-white/[0.02] p-4">
    <div className="mb-3 flex items-center gap-2 text-sm font-medium">
      <Icon className="h-4 w-4 text-primary" />
      {title}
    </div>
    {children}
  </div>
);

export default Settings;
