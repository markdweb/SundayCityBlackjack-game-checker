"use client";

import { useState } from "react";
import { Header } from "./Header";
import { Table } from "./Table";
import { StrategyAdvisor } from "./StrategyAdvisor";
import { cn } from "@/lib/utils";

type Mode = "play" | "manual";

export function AppShell() {
  const [mode, setMode] = useState<Mode>("play");

  return (
    <div className="flex min-h-screen flex-col">
      <Header />

      <div className="flex justify-center border-b border-white/5 bg-ink-950/60 py-2">
        <div className="inline-flex rounded-lg border border-white/10 bg-ink-800 p-1">
          <ModeButton active={mode === "play"} onClick={() => setMode("play")}>
            Play Table
          </ModeButton>
          <ModeButton active={mode === "manual"} onClick={() => setMode("manual")}>
            Manual Card Checker
          </ModeButton>
        </div>
      </div>

      {mode === "play" ? <Table /> : <StrategyAdvisor />}

      <footer className="border-t border-white/5 px-4 py-3 text-center text-[10px] uppercase tracking-widest text-white/25">
        Independent practice simulation &middot; no real-money wagering &middot; not affiliated
        with any gambling platform
      </footer>
    </div>
  );
}

function ModeButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors sm:text-sm",
        active ? "bg-ink-600 text-gold-400 shadow" : "text-white/50 hover:text-white/80"
      )}
    >
      {children}
    </button>
  );
}
