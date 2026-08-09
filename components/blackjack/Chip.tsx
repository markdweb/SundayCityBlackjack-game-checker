"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

const CHIP_STYLES: Record<number, { ring: string; face: string; text: string }> = {
  10: { ring: "border-white/70", face: "from-ink-600 to-ink-800", text: "text-white" },
  25: { ring: "border-cyan-400/80", face: "from-cyan-600 to-ink-800", text: "text-cyan-200" },
  50: { ring: "border-crimson-400/80", face: "from-crimson-600 to-ink-800", text: "text-crimson-200" },
  100: { ring: "border-gold-400/90", face: "from-gold-500 to-ink-800", text: "text-gold-200" },
  500: { ring: "border-purple-400/90", face: "from-purple-600 to-ink-800", text: "text-purple-200" },
};

interface ChipProps {
  value: number;
  onClick: () => void;
  disabled?: boolean;
}

export function Chip({ value, onClick, disabled }: ChipProps) {
  const style = CHIP_STYLES[value] ?? CHIP_STYLES[10]!;
  return (
    <motion.button
      type="button"
      onClick={onClick}
      disabled={disabled}
      whileTap={{ scale: 0.9, y: 2 }}
      whileHover={disabled ? undefined : { y: -4 }}
      className={cn(
        "relative flex h-14 w-14 shrink-0 items-center justify-center rounded-full border-4 bg-gradient-to-b font-display text-sm font-bold shadow-card transition-opacity disabled:opacity-30 disabled:pointer-events-none",
        style.ring,
        style.face,
        style.text
      )}
      style={{
        backgroundImage:
          "repeating-conic-gradient(rgba(255,255,255,0.12) 0deg 15deg, transparent 15deg 30deg)",
      }}
      aria-label={`Bet ${value}`}
    >
      <span
        className={cn(
          "flex h-10 w-10 items-center justify-center rounded-full bg-ink-900/80",
          style.text
        )}
      >
        ${value}
      </span>
    </motion.button>
  );
}
