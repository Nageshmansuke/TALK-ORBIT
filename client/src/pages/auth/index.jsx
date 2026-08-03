import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import apiClient from "@/lib/api-client";
import {
  LOGIN_ROUTE,
  SIGNUP_ROUTE,
  FORGOT_PASSWORD_ROUTE,
  RESET_PASSWORD_ROUTE,
} from "@/lib/constants";
import { useState } from "react";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "@/store";
import { motion } from "framer-motion";
import { Eye, EyeOff, Lock, Mail, Sparkles, Zap, Shield, MessageCircle } from "lucide-react";
import Logo from "@/components/common/logo";
import AmbientBackground from "@/components/common/ambient-background";
import { t } from "@/lib/i18n";

const features = [
  { icon: Zap, label: "Instant delivery", desc: "Messages that land in milliseconds" },
  { icon: Shield, label: "Private by design", desc: "Your conversations stay yours" },
  { icon: MessageCircle, label: "Channels & DMs", desc: "Organize teams and 1:1 chats" },
];

const Auth = () => {
  const navigate = useNavigate();
  const { setUserInfo } = useAppStore();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [mode, setMode] = useState("auth"); // auth | forgot | reset
  const [resetToken, setResetToken] = useState("");

  const validateLogin = () => {
    if (!email.length) {
      toast.error("Email is required.");
      return false;
    }
    if (!password.length) {
      toast.error("Password is required.");
      return false;
    }
    return true;
  };

  const validateSignup = () => {
    if (!email.length) {
      toast.error("Email is required.");
      return false;
    }
    if (!password.length) {
      toast.error("Password is required.");
      return false;
    }
    if (password !== confirmPassword) {
      toast.error("Password and Confirm Password should be same.");
      return false;
    }
    return true;
  };

  const handleLogin = async () => {
    try {
      if (validateLogin()) {
        setLoading(true);
        const response = await apiClient.post(
          LOGIN_ROUTE,
          { email, password },
          { withCredentials: true }
        );
        if (response.data.user.id) {
          setUserInfo(response.data.user);
          if (response.data.user.profileSetup) navigate("/chat");
          else navigate("/profile");
        }
      }
    } catch (error) {
      console.log(error);
      toast.error("Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    try {
      if (validateSignup()) {
        setLoading(true);
        const response = await apiClient.post(
          SIGNUP_ROUTE,
          { email, password },
          { withCredentials: true }
        );
        if (response.status === 201) {
          setUserInfo(response.data.user);
          navigate("/profile");
        }
      }
    } catch (error) {
      console.log(error);
      toast.error("Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e, action) => {
    if (e.key === "Enter") action();
  };

  const handleForgot = async () => {
    if (!email) return toast.error("Email is required.");
    try {
      setLoading(true);
      const { data } = await apiClient.post(FORGOT_PASSWORD_ROUTE, { email });
      toast.success(data.message || "Check your email");
      if (data.resetToken) {
        setResetToken(data.resetToken);
        setMode("reset");
        toast.message("Dev reset token ready — enter a new password");
      }
    } catch (e) {
      toast.error(e.response?.data?.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async () => {
    if (!resetToken || !password) return toast.error("Token and password required");
    try {
      setLoading(true);
      const { data } = await apiClient.post(RESET_PASSWORD_ROUTE, {
        token: resetToken,
        password,
      });
      setUserInfo(data.user);
      toast.success("Password reset successful");
      navigate(data.user?.profileSetup ? "/chat" : "/profile");
    } catch (e) {
      toast.error(e.response?.data?.message || "Reset failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full items-center justify-center overflow-hidden bg-background p-4 md:p-8">
      <AmbientBackground />

      <motion.div
        className="relative z-10 grid w-full max-w-5xl overflow-hidden rounded-3xl border border-white/[0.08] bg-card/40 shadow-lift backdrop-blur-2xl lg:grid-cols-2"
        initial={{ opacity: 0, y: 24, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Brand panel */}
        <div className="relative hidden flex-col justify-between overflow-hidden border-r border-white/[0.06] p-10 lg:flex">
          <AmbientBackground intensity="subtle" className="opacity-80" />
          <div className="relative z-10">
            <Logo size="md" />
          </div>

          <div className="relative z-10 space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
            >
              <h1 className="font-display text-4xl font-bold leading-tight tracking-tight text-foreground xl:text-5xl">
                Conversations that
                <span className="block gradient-text animate-gradient-shift">
                  orbit around you
                </span>
              </h1>
              <p className="mt-4 max-w-sm text-base leading-relaxed text-muted-foreground">
                Real-time messaging crafted for teams and friends who expect speed, clarity, and beauty.
              </p>
            </motion.div>

            <div className="space-y-4">
              {features.map((f, i) => (
                <motion.div
                  key={f.label}
                  className="flex items-start gap-3 rounded-2xl border border-white/[0.05] bg-white/[0.03] p-4 transition-colors hover:bg-white/[0.05]"
                  initial={{ opacity: 0, x: -16 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.35 + i * 0.1 }}
                >
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary">
                    <f.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{f.label}</p>
                    <p className="text-sm text-muted-foreground">{f.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          <p className="relative z-10 text-xs text-muted-foreground/60">
            © {new Date().getFullYear()} TalkOrbit
          </p>
        </div>

        {/* Form panel */}
        <div className="relative z-10 flex flex-col justify-center p-6 sm:p-10">
          <div className="mb-8 flex flex-col items-center gap-3 lg:items-start">
            <div className="lg:hidden">
              <Logo size="md" />
            </div>
            <motion.div
              className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.15 }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Welcome aboard
            </motion.div>
            <h2 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              Get started
            </h2>
            <p className="text-center text-sm text-muted-foreground lg:text-left">
              Sign in or create an account to join your orbit.
            </p>
          </div>

          {mode !== "auth" ? (
            <div className="flex flex-col gap-4">
              <h3 className="font-display text-lg font-semibold">
                {mode === "forgot" ? t("forgotPassword", "en") : t("resetPassword", "en")}
              </h3>
              {mode === "forgot" && (
                <>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    <Input
                      placeholder="Email"
                      type="email"
                      className="pl-11"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                    />
                  </div>
                  <Button size="lg" onClick={handleForgot} disabled={loading}>
                    {loading ? "Sending…" : "Send reset link"}
                  </Button>
                </>
              )}
              {mode === "reset" && (
                <>
                  <Input
                    placeholder="Reset token"
                    value={resetToken}
                    onChange={(e) => setResetToken(e.target.value)}
                  />
                  <Input
                    placeholder="New password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <Button size="lg" onClick={handleReset} disabled={loading}>
                    {loading ? "Resetting…" : "Reset password"}
                  </Button>
                </>
              )}
              <button
                type="button"
                className="text-sm text-muted-foreground hover:text-foreground"
                onClick={() => setMode("auth")}
              >
                Back to login
              </button>
            </div>
          ) : (
          <Tabs defaultValue="login" className="w-full">
            <TabsList>
              <TabsTrigger value="login">Login</TabsTrigger>
              <TabsTrigger value="signup">Sign up</TabsTrigger>
            </TabsList>

            <TabsContent value="login" className="flex flex-col gap-4">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Email"
                  type="email"
                  className="pl-11"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, handleLogin)}
                  autoComplete="email"
                  aria-label="Email"
                />
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Password"
                  type={showPassword ? "text" : "password"}
                  className="pl-11 pr-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, handleLogin)}
                  autoComplete="current-password"
                  aria-label="Password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted-foreground transition-colors hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <button
                type="button"
                className="text-left text-xs text-primary hover:underline"
                onClick={() => setMode("forgot")}
              >
                {t("forgotPassword", "en")}
              </button>
              <Button size="lg" className="mt-2 w-full" onClick={handleLogin} disabled={loading}>
                {loading ? "Signing in…" : "Sign in"}
              </Button>
            </TabsContent>

            <TabsContent value="signup" className="flex flex-col gap-4">
              <div className="relative">
                <Mail className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Email"
                  type="email"
                  className="pl-11"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, handleSignup)}
                  autoComplete="email"
                  aria-label="Email"
                />
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Password"
                  type={showPassword ? "text" : "password"}
                  className="pl-11 pr-11"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, handleSignup)}
                  autoComplete="new-password"
                  aria-label="Password"
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-muted-foreground transition-colors hover:text-foreground"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Confirm Password"
                  type={showPassword ? "text" : "password"}
                  className="pl-11"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  onKeyDown={(e) => handleKeyDown(e, handleSignup)}
                  autoComplete="new-password"
                  aria-label="Confirm Password"
                />
              </div>
              <Button size="lg" className="mt-2 w-full" onClick={handleSignup} disabled={loading}>
                {loading ? "Creating account…" : "Create account"}
              </Button>
            </TabsContent>
          </Tabs>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Auth;
