import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const AmbientBackground = ({ className, intensity = "default" }) => {
  const opacity = intensity === "subtle" ? 0.35 : 0.55;

  return (
    <div
      className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}
      aria-hidden="true"
    >
      <motion.div
        className="aurora-blob -left-32 -top-24 h-[420px] w-[420px] bg-accent/40"
        style={{ opacity }}
        animate={{ x: [0, 40, -20, 0], y: [0, -30, 20, 0], scale: [1, 1.1, 0.95, 1] }}
        transition={{ duration: 22, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="aurora-blob -right-24 top-1/4 h-[380px] w-[380px] bg-primary/30"
        style={{ opacity }}
        animate={{ x: [0, -50, 30, 0], y: [0, 40, -25, 0], scale: [1, 0.9, 1.15, 1] }}
        transition={{ duration: 26, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.div
        className="aurora-blob bottom-0 left-1/3 h-[320px] w-[320px] bg-indigo-500/25"
        style={{ opacity: opacity * 0.8 }}
        animate={{ x: [0, 25, -35, 0], y: [0, -20, 15, 0] }}
        transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
      />
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(hsl(210 40% 96% / 0.4) 1px, transparent 1px), linear-gradient(90deg, hsl(210 40% 96% / 0.4) 1px, transparent 1px)",
          backgroundSize: "64px 64px",
          maskImage: "radial-gradient(ellipse at center, black 20%, transparent 75%)",
        }}
      />
    </div>
  );
};

export default AmbientBackground;
