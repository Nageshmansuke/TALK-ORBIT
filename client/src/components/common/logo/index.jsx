import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const Logo = ({ className, size = "md", showWordmark = true }) => {
  const sizes = {
    sm: { icon: 28, text: "text-lg" },
    md: { icon: 36, text: "text-2xl" },
    lg: { icon: 48, text: "text-3xl" },
  };
  const s = sizes[size] || sizes.md;

  return (
    <div className={cn("flex items-center gap-3 select-none", className)}>
      <motion.div
        className="relative flex items-center justify-center"
        whileHover={{ scale: 1.05 }}
        transition={{ type: "spring", stiffness: 400, damping: 20 }}
      >
        <div
          className="absolute inset-0 rounded-full bg-primary/30 blur-md animate-pulse-glow"
          style={{ width: s.icon, height: s.icon }}
        />
        <svg
          width={s.icon}
          height={s.icon}
          viewBox="0 0 48 48"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <circle cx="24" cy="24" r="22" stroke="url(#orbitGrad)" strokeWidth="1.5" opacity="0.5" />
          <circle cx="24" cy="24" r="14" stroke="url(#orbitGrad)" strokeWidth="1.5" opacity="0.7" />
          <circle cx="24" cy="24" r="6" fill="url(#coreGrad)" />
          <circle cx="38" cy="24" r="3" fill="hsl(191, 95%, 52%)" className="origin-center">
            <animateTransform
              attributeName="transform"
              type="rotate"
              from="0 24 24"
              to="360 24 24"
              dur="8s"
              repeatCount="indefinite"
            />
          </circle>
          <defs>
            <linearGradient id="orbitGrad" x1="0" y1="0" x2="48" y2="48">
              <stop stopColor="hsl(191, 95%, 52%)" />
              <stop offset="1" stopColor="hsl(250, 80%, 68%)" />
            </linearGradient>
            <radialGradient id="coreGrad" cx="0.35" cy="0.35" r="0.7">
              <stop stopColor="hsl(191, 95%, 70%)" />
              <stop offset="1" stopColor="hsl(250, 80%, 55%)" />
            </radialGradient>
          </defs>
        </svg>
      </motion.div>
      {showWordmark && (
        <span
          className={cn(
            "font-display font-semibold tracking-tight text-foreground",
            s.text
          )}
        >
          Talk
          <span className="gradient-text animate-gradient-shift">
            Orbit
          </span>
        </span>
      )}
    </div>
  );
};

export default Logo;
