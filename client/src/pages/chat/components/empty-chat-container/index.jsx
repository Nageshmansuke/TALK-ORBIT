import { motion } from "framer-motion";
import Logo from "@/components/common/logo";
import { MessageSquarePlus, Sparkles, Users, Zap } from "lucide-react";

const suggestions = [
  { icon: MessageSquarePlus, label: "Start a DM", hint: "Reach out to someone new" },
  { icon: Users, label: "Create a channel", hint: "Collaborate with your team" },
  { icon: Zap, label: "Stay in sync", hint: "Messages land instantly" },
];

const EmptyChatContainer = () => {
  return (
    <div className="relative hidden flex-1 flex-col items-center justify-center overflow-hidden md:flex">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 1px 1px, hsl(210 40% 96%) 1px, transparent 0)",
          backgroundSize: "32px 32px",
        }}
      />

      <motion.div
        className="relative z-10 flex max-w-lg flex-col items-center px-8 text-center"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
      >
        <motion.div
          className="mb-8"
          animate={{ y: [0, -8, 0] }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
        >
          <div className="relative">
            <div className="absolute inset-0 scale-150 rounded-full bg-primary/20 blur-3xl" />
            <Logo size="lg" showWordmark={false} />
          </div>
        </motion.div>

        <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
          <Sparkles className="h-3.5 w-3.5" />
          Ready when you are
        </div>

        <h2 className="font-display text-3xl font-bold tracking-tight lg:text-4xl">
          Welcome to{" "}
          <span className="gradient-text animate-gradient-shift">
            TalkOrbit
          </span>
        </h2>
        <p className="mt-3 max-w-sm text-sm leading-relaxed text-muted-foreground lg:text-base">
          Select a conversation or start a new one. Your messages travel at the speed of light.
        </p>

        <div className="mt-10 grid w-full gap-3 sm:grid-cols-3">
          {suggestions.map((s, i) => (
            <motion.div
              key={s.label}
              className="rounded-2xl border border-white/[0.06] bg-white/[0.03] p-4 text-left transition-colors hover:bg-white/[0.05]"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + i * 0.1 }}
              whileHover={{ y: -2 }}
            >
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-xl bg-primary/15 text-primary">
                <s.icon className="h-4 w-4" />
              </div>
              <p className="text-sm font-medium text-foreground">{s.label}</p>
              <p className="mt-0.5 text-xs text-muted-foreground">{s.hint}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default EmptyChatContainer;
