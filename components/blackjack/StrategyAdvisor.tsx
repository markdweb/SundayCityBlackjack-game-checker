"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";
import { RankPicker } from "./RankPicker";
import { RankChipList } from "./RankChipList";
import { Rank } from "@/lib/blackjack/types";
import {
  calculateHandValue,
  explainResult,
  formatHandLabel,
  rankGroupValue,
  resolveHand,
} from "@/lib/blackjack/engine";
import { recommendAction, StrategyAction } from "@/lib/blackjack/strategy";
import { cn } from "@/lib/utils";

function toPseudoCards(ranks: Rank[]) {
  return ranks.map((rank, i) => ({ id: `${rank}-${i}`, rank, suit: "spades" as const }));
}

const ACTION_STYLE: Record<StrategyAction, string> = {
  hit: "from-cyan-400 to-cyan-600 text-ink-950 shadow-neon-cyan",
  stand: "from-crimson-400 to-crimson-600 text-white shadow-neon-crimson",
  double: "from-gold-400 to-gold-600 text-ink-950 shadow-neon-gold",
  split: "from-purple-400 to-purple-600 text-white shadow-[0_0_8px_rgba(168,85,247,0.55)]",
};

const RESULT_COPY: Record<string, { label: string; tone: string }> = {
  "blackjack-win": { label: "You win — Blackjack!", tone: "text-gold-400" },
  win: { label: "You win!", tone: "text-gold-400" },
  lose: { label: "Dealer wins.", tone: "text-crimson-400" },
  push: { label: "Push — it's a tie.", tone: "text-white/70" },
};

export function StrategyAdvisor() {
  const [playerRanks, setPlayerRanks] = useState<Rank[]>([]);
  const [dealerRanks, setDealerRanks] = useState<Rank[]>([]);

  const playerValue = calculateHandValue(toPseudoCards(playerRanks));
  const dealerValue = calculateHandValue(toPseudoCards(dealerRanks));

  const dealerUpRank = dealerRanks[0] ?? null;
  const canDouble = playerRanks.length === 2;
  const canSplit =
    playerRanks.length === 2 &&
    rankGroupValue(playerRanks[0]!) === rankGroupValue(playerRanks[1]!);

  const recommendation = useMemo(() => {
    if (playerRanks.length < 2 || !dealerUpRank) return null;
    return recommendAction(playerRanks, dealerUpRank, { canDouble, canSplit });
  }, [playerRanks, dealerUpRank, canDouble, canSplit]);

  const result = useMemo(() => {
    if (playerRanks.length < 2 || dealerRanks.length < 2) return null;
    const pseudoHand = {
      id: "manual",
      cards: toPseudoCards(playerRanks),
      bet: 0,
      status: "stood" as const,
      isDoubled: false,
      isFromSplit: false,
      isSplitAces: false,
    };
    return resolveHand(pseudoHand, toPseudoCards(dealerRanks));
  }, [playerRanks, dealerRanks]);

  const explanation = useMemo(() => {
    if (!result) return null;
    return explainResult(toPseudoCards(playerRanks), toPseudoCards(dealerRanks), result);
  }, [result, playerRanks, dealerRanks]);

  function reset() {
    setPlayerRanks([]);
    setDealerRanks([]);
  }

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-3 py-6 sm:px-6">
      <div className="text-center">
        <h2 className="font-display text-lg font-bold text-white">Manual Card Checker</h2>
        <p className="mx-auto mt-1 max-w-md text-xs text-white/45">
          Watching a live hand somewhere else? Tap in the cards you see instead of
          screenshotting. Add the dealer&apos;s cards as you see them — you&apos;ll get a
          Hit/Stand/Double/Split suggestion right away based on the first card, and a
          Win/Lose/Push result once the dealer&apos;s hand is complete.
        </p>
      </div>

      <div className="flex flex-col gap-5 rounded-2xl border border-white/10 bg-ink-900/70 p-4 sm:p-5">
        <Section
          label="Your hand"
          sub={playerRanks.length > 0 ? formatHandLabel(playerValue) : undefined}
        >
          <RankChipList
            ranks={playerRanks}
            onRemove={(i) => setPlayerRanks((r) => r.filter((_, idx) => idx !== i))}
            emptyLabel="Tap cards below to add them to your hand"
          />
          <RankPicker tone="cyan" onPick={(rank) => setPlayerRanks((r) => [...r, rank])} />
        </Section>

        <Section
          label="Dealer's cards"
          sub={dealerRanks.length > 0 ? formatHandLabel(dealerValue) : undefined}
        >
          <RankChipList
            ranks={dealerRanks}
            onRemove={(i) => setDealerRanks((r) => r.filter((_, idx) => idx !== i))}
            emptyLabel="Tap the dealer's up card first, then add more as they're revealed"
          />
          <RankPicker tone="gold" onPick={(rank) => setDealerRanks((r) => [...r, rank])} />
          {dealerRanks.length > 0 && (
            <p className="text-[10px] text-white/30">
              First card entered ({dealerRanks[0]}) is treated as the dealer&apos;s up card for
              the action suggestion below.
            </p>
          )}
        </Section>

        <AnimatePresence mode="wait">
          {recommendation && (
            <motion.div
              key={recommendation.action + recommendation.reason}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-4 text-center"
            >
              <span className="text-[10px] uppercase tracking-widest text-white/35">
                Suggested action
              </span>
              <span
                className={cn(
                  "rounded-full bg-gradient-to-b px-6 py-2 font-display text-xl font-black uppercase tracking-wide",
                  ACTION_STYLE[recommendation.action]
                )}
              >
                {recommendation.label}
              </span>
              <p className="max-w-sm text-xs text-white/60">{recommendation.reason}</p>
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence mode="wait">
          {result && (
            <motion.div
              key={result}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col items-center gap-2 rounded-xl border border-white/10 bg-white/5 p-4 text-center"
            >
              <span className="text-[10px] uppercase tracking-widest text-white/35">
                Final result
              </span>
              <span className={cn("font-display text-xl font-black", RESULT_COPY[result]?.tone)}>
                {RESULT_COPY[result]?.label}
              </span>
              {explanation && (
                <p className="max-w-sm text-xs leading-relaxed text-white/60">{explanation}</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex justify-center">
          <Button variant="outline" size="sm" onClick={reset}>
            Clear
          </Button>
        </div>
      </div>
    </div>
  );
}

function Section({
  label,
  sub,
  children,
}: {
  label: string;
  sub?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <span className="text-xs font-semibold uppercase tracking-[0.15em] text-white/50">
          {label}
        </span>
        {sub && <span className="font-mono text-xs font-bold text-gold-400">{sub}</span>}
      </div>
      {children}
    </div>
  );
}
