"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { HelpCircle } from "lucide-react";
import { BLACKJACK_PAYOUT, MAX_BET, MIN_BET } from "@/lib/blackjack/types";

const RULES = [
  {
    title: "Object of the game",
    body: "Get a hand total closer to 21 than the dealer's without going over 21 (busting).",
  },
  {
    title: "Card values",
    body: "Number cards are worth their face value. Face cards (J, Q, K) are worth 10. Aces are worth 11 or 1, whichever helps your hand most.",
  },
  {
    title: "Blackjack",
    body: `An Ace plus a 10-value card on your first two cards is a natural Blackjack. It pays ${BLACKJACK_PAYOUT}:1 odds (3:2) unless the dealer also has Blackjack, which is a push.`,
  },
  {
    title: "Hit / Stand",
    body: "Hit to take another card. Stand to keep your current total and end your turn on that hand.",
  },
  {
    title: "Double Down",
    body: "Double your bet in exchange for exactly one more card, then automatically stand. Only available on your first two cards.",
  },
  {
    title: "Split",
    body: "If your first two cards share the same value, split them into two separate hands, each with its own bet. Splitting Aces deals one card to each and stands automatically.",
  },
  {
    title: "Dealer rules",
    body: "The dealer reveals their hidden card after your turn and must hit on 16 or below, and on a soft 17, then stand on hard 17 or higher.",
  },
  {
    title: "Table limits",
    body: `Minimum bet is $${MIN_BET}, maximum bet is $${MAX_BET} per hand.`,
  },
];

export function RulesModal() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="ghost" size="icon" aria-label="Game rules">
          <HelpCircle className="h-5 w-5" />
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>How to play</DialogTitle>
          <DialogDescription>
            A quick reference for this practice table. This is a simulation for learning basic
            strategy — no real money or external accounts are involved.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4">
          {RULES.map((rule) => (
            <div key={rule.title}>
              <h3 className="font-display text-sm font-semibold text-cyan-400">{rule.title}</h3>
              <p className="mt-1 text-sm text-white/70">{rule.body}</p>
            </div>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
