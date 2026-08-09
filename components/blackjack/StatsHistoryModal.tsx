"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { BarChart3 } from "lucide-react";
import { useGameStore } from "@/store/gameStore";
import { formatCurrency, cn } from "@/lib/utils";

export function StatsHistoryModal() {
  const stats = useGameStore((s) => s.stats);
  const history = useGameStore((s) => s.history);

  const winRate =
    stats.handsPlayed > 0 ? Math.round((stats.wins / stats.handsPlayed) * 100) : 0;

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Stats and history">
          <BarChart3 className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Stats &amp; history</DialogTitle>
          <DialogDescription>Your performance at this practice table.</DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="stats">
          <TabsList>
            <TabsTrigger value="stats">Stats</TabsTrigger>
            <TabsTrigger value="history">Bet history</TabsTrigger>
          </TabsList>

          <TabsContent value="stats">
            <div className="grid grid-cols-2 gap-3">
              <StatTile label="Hands played" value={stats.handsPlayed.toString()} />
              <StatTile label="Win rate" value={`${winRate}%`} />
              <StatTile label="Wins" value={stats.wins.toString()} tone="gold" />
              <StatTile label="Losses" value={stats.losses.toString()} tone="crimson" />
              <StatTile label="Pushes" value={stats.pushes.toString()} />
              <StatTile label="Blackjacks" value={stats.blackjacks.toString()} tone="gold" />
              <StatTile label="Best streak" value={stats.bestStreak.toString()} />
              <StatTile label="Biggest win" value={formatCurrency(stats.biggestWin)} tone="gold" />
              <StatTile
                label="Net profit"
                value={formatCurrency(stats.netProfit)}
                tone={stats.netProfit >= 0 ? "gold" : "crimson"}
                wide
              />
            </div>
          </TabsContent>

          <TabsContent value="history">
            {history.length === 0 ? (
              <p className="py-8 text-center text-sm text-white/40">
                No rounds played yet. Your bet history will show up here.
              </p>
            ) : (
              <div className="max-h-80 space-y-1.5 overflow-y-auto pr-1">
                {history.map((entry) => (
                  <div
                    key={entry.id}
                    className="flex items-center justify-between rounded-lg border border-white/5 bg-white/5 px-3 py-2 text-sm"
                  >
                    <div className="flex flex-col">
                      <span className="text-white/70">
                        Bet {formatCurrency(entry.bet)} &middot; Dealer {entry.dealerTotal}
                      </span>
                      <span className="text-xs text-white/40">
                        You: {entry.playerTotals.join(", ")} &middot;{" "}
                        {new Date(entry.timestamp).toLocaleTimeString()}
                      </span>
                    </div>
                    <span
                      className={cn(
                        "font-mono text-sm font-bold tabular-nums",
                        entry.netChange > 0 && "text-gold-400",
                        entry.netChange < 0 && "text-crimson-400",
                        entry.netChange === 0 && "text-white/50"
                      )}
                    >
                      {entry.netChange >= 0 ? "+" : ""}
                      {formatCurrency(entry.netChange)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function StatTile({
  label,
  value,
  tone,
  wide,
}: {
  label: string;
  value: string;
  tone?: "gold" | "crimson";
  wide?: boolean;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-white/10 bg-white/5 p-3",
        wide && "col-span-2"
      )}
    >
      <p className="text-[10px] uppercase tracking-widest text-white/40">{label}</p>
      <p
        className={cn(
          "mt-1 font-display text-lg font-bold tabular-nums",
          tone === "gold" && "text-gold-400",
          tone === "crimson" && "text-crimson-400",
          !tone && "text-white"
        )}
      >
        {value}
      </p>
    </div>
  );
}
