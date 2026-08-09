"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Volume2, VolumeX, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "@/components/ui/dialog";
import { RulesModal } from "./RulesModal";
import { StatsHistoryModal } from "./StatsHistoryModal";
import { useGameStore } from "@/store/gameStore";
import { useSettingsStore } from "@/store/settingsStore";
import { formatCurrency } from "@/lib/utils";

export function Header() {
  const balance = useGameStore((s) => s.balance);
  const resetGame = useGameStore((s) => s.resetGame);
  const soundEnabled = useSettingsStore((s) => s.soundEnabled);
  const toggleSound = useSettingsStore((s) => s.toggleSound);
  const [confirmOpen, setConfirmOpen] = useState(false);

  return (
    <header className="flex w-full items-center justify-between gap-3 border-b border-white/5 bg-ink-950/80 px-4 py-3 backdrop-blur-md sm:px-6">
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-gold-400 to-gold-600 font-display text-sm font-black text-ink-950 shadow-neon-gold">
          21
        </div>
        <div className="leading-tight">
          <p className="font-display text-sm font-bold tracking-wide text-white">
            Sunday City Style Blackjack
          </p>
          <p className="text-[10px] uppercase tracking-widest text-white/35">
            Practice table &middot; not real money
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1 sm:gap-2">
        <motion.div
          key={balance}
          initial={{ scale: 1.15 }}
          animate={{ scale: 1 }}
          className="mr-1 rounded-lg border border-gold-500/30 bg-gold-500/10 px-3 py-1.5 font-mono text-sm font-bold text-gold-400 sm:mr-2"
        >
          {formatCurrency(balance)}
        </motion.div>

        <Button variant="ghost" size="icon" onClick={toggleSound} aria-label="Toggle sound">
          {soundEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
        </Button>

        <StatsHistoryModal />
        <RulesModal />

        <Dialog open={confirmOpen} onOpenChange={setConfirmOpen}>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Reset game">
              <RotateCcw className="h-5 w-5" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-sm">
            <DialogHeader>
              <DialogTitle>Reset game?</DialogTitle>
              <DialogDescription>
                This clears your balance, stats, and bet history, and restarts you at{" "}
                {formatCurrency(1000)}. This can&apos;t be undone.
              </DialogDescription>
            </DialogHeader>
            <div className="flex justify-end gap-2">
              <DialogClose asChild>
                <Button variant="outline" size="sm">
                  Cancel
                </Button>
              </DialogClose>
              <DialogClose asChild>
                <Button
                  variant="crimson"
                  size="sm"
                  onClick={() => {
                    resetGame();
                    setConfirmOpen(false);
                  }}
                >
                  Reset
                </Button>
              </DialogClose>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </header>
  );
}
