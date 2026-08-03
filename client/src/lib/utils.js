import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import animationData from "@/assets/lottie-json";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const colors = [
  "bg-rose-500/15 text-rose-400 border border-rose-400/40",
  "bg-amber-500/15 text-amber-400 border border-amber-400/40",
  "bg-emerald-500/15 text-emerald-400 border border-emerald-400/40",
  "bg-cyan-500/15 text-cyan-400 border border-cyan-400/40",
];

export const getColor = (color) => {
  if (color >= 0 && color < colors.length) {
    return colors[color];
  }
  return colors[0];
};

export const animationDefaultOptions = {
  loop: true,
  autoplay: true,
  animationData: animationData,
  rendererSettings: {
    preserveAspectRatio: "xMidYMid slice",
  },
};
