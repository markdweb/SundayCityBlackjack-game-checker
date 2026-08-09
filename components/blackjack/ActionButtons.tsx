"use client";

import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import {
  canDoubleDown,
  canHit,
  canSplitHand,
  canStand,
  useGameStore,
} from "@/store/gameStore";

export function ActionButtons() {
  const phase = useGameStore((s) => s.phase);
  const playerHands = useGameStore((s) => s.playerHands);
  const activeHandIndex = useGameStore((s) => s.activeHandIndex);
  const balance = useGameStore((s) => s.balance);
  const hit = useGameStore((s) => s.hit);
  const stand = useGameStore((s) => s.stand);
  const doubleDown = useGameStore((s) => s.doubleDown);
  const split = useGameStore((s) => s.split);
  const newRound = useGameStore((s) => s.newRound);

  const activeHand = playerHands[activeHandIndex];

  if (phase === "round-over") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex w-full max-w-xs justify-center"
      >
        <Button variant="cyan" size="lg" className="w-full" onClick={newRound}>
          Next Round
        </Button>
      </motion.div>
    );
  }

  if (phase !== "player-turn" || !activeHand) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="grid w-full max-w-md grid-cols-2 gap-2 sm:grid-cols-4"
    >
      <Button variant="cyan" onClick={hit} disabled={!canHit(activeHand)}>
        Hit
      </Button>
      <Button variant="crimson" onClick={stand} disabled={!canStand(activeHand)}>
        Stand
      </Button>
      <Button
        variant="gold"
        onClick={doubleDown}
        disabled={!canDoubleDown(activeHand, balance)}
      >
        Double
      </Button>
      <Button
        variant="outline"
        onClick={split}
        disabled={!canSplitHand(activeHand, balance)}
      >
        Split
      </Button>
    </motion.div>
  );
}
