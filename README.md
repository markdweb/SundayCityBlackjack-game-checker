# Sunday City Style Blackjack — Practice Table

A polished, casino-style dark/neon Blackjack **practice and simulation game**.
This project is an independent training tool inspired by the visual feel of
tables in the Sunday City community — it is **not** an automation tool, bot,
or integration for Sunday City or any real-money gambling platform. There is
no real currency, no external accounts, and no network calls to any gambling
service. All chips and balances are simulated and stored only in your
browser's local storage.

## Stack

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** + a small set of hand-rolled **shadcn/ui**-style primitives
  (Button, Dialog, Switch, Tabs, Badge)
- **Framer Motion** for dealing, flipping, and result animations
- **Zustand** (+ `persist` middleware) for game and settings state
- **Vitest** for pure engine unit tests

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000.

Run the engine's unit tests:

```bash
npm test
```

## Architecture

The project cleanly separates **rules** from **presentation**:

```
lib/blackjack/
  types.ts     — domain types & constants (Card, PlayerHand, payouts, limits)
  deck.ts      — deck creation, Fisher-Yates shuffle, draw (pure functions)
  engine.ts    — hand values, blackjack/bust detection, dealer AI,
                 split/double eligibility, outcome resolution, payouts
  engine.test.ts — Vitest coverage for the above

store/
  gameStore.ts     — Zustand store: orchestrates the engine, owns round flow
                      (betting → dealing → player-turn → dealer-turn →
                      round-over), balance, bet history, and stats. Persists
                      balance/history/stats to localStorage.
  settingsStore.ts — sound toggle, persisted to localStorage

components/blackjack/
  PlayingCard.tsx        — single animated card (deal-in + 3D flip)
  HandDisplay.tsx         — a hand's cards + running total + result badge
  Chip.tsx / BettingPanel.tsx — betting UI
  ActionButtons.tsx       — Hit/Stand/Double/Split, auto-disabled via engine
  Table.tsx                — auto-play table layout composition
  AppShell.tsx              — top-level Play Table / Manual Card Checker toggle
  RankPicker.tsx / RankChipList.tsx — tap-only rank entry controls (no typing)
  StrategyAdvisor.tsx       — manual card checker (see below)
  Header.tsx                — balance, sound toggle, rules, stats, reset
  RulesModal.tsx / StatsHistoryModal.tsx — help + stats/history dialogs
  MessageBanner.tsx        — round status/result text

components/ui/  — small local shadcn/ui-style primitives (no CLI dependency)
lib/sound.ts    — lightweight WebAudio synth effects (no audio assets needed)
```

### Manual Card Checker

A second mode (toggle at the top of the page) for following along with a hand
you're watching elsewhere, without random dealing:

- **"What should I do?"** — tap in your current cards and the dealer's single
  up card; get an instant Hit / Stand / Double / Split recommendation from
  `lib/blackjack/strategy.ts`, a pure basic-strategy engine (multi-deck,
  dealer-hits-soft-17 rules, matching this app's dealer AI). Double/Split are
  only suggested when they'd actually be legal (first two cards, matching
  pair) — otherwise it automatically falls back to the next-best action.
- **"Check a result"** — tap in the final hands for both sides once a round
  is over, and it reuses the same `resolveHand` function from the main
  engine to tell you Win / Lose / Push. No typing, no screenshots — just tap
  the ranks you see.

This is a strategy/outcome calculator only: it has no connection to any
gambling platform, doesn't watch your screen, and doesn't place or automate
any bets. You tell it what cards are on the table; it tells you the odds-
correct play.

Because all game rules live in `lib/blackjack/engine.ts` and `deck.ts` as pure
functions (no React, no store, no side effects), they're straightforward to
unit test in isolation — see `engine.test.ts` for examples covering hand
values, soft/hard totals, blackjack/bust detection, dealer hit/stand
behavior, split/double eligibility, and payout math.

## Features

- Casino-style dark/neon theme with a felt table and glowing accents
- Balance + chip-based betting (min/max limits, clear/rebet/max controls)
- Full 52-card shoe (6 decks) with shuffle and automatic reshuffle
- Dealer hidden hole card with an animated reveal
- Hit, Stand, Double Down, Split (including split Aces handling)
- Automatic blackjack and bust detection
- Standard dealer AI (hits to 16, hits soft 17, stands on hard 17+)
- Win / Lose / Push resolution with 3:2 blackjack payout
- Multiple simultaneous hands when splitting
- Actions auto-disable when invalid (no dead buttons)
- Round reset ("Next Round") and full game reset (with confirmation)
- Stats (win rate, streaks, biggest win, net profit) and bet history
- Deal/flip/chip animations via Framer Motion
- Sound toggle with synthesized WebAudio effects
- In-app rules/help modal
- LocalStorage persistence for balance, stats, history, and sound setting
- Mobile-first responsive layout
- Manual Card Checker mode — tap-only card entry for a live/external hand,
  giving basic-strategy advice or a Win/Lose/Push result check

## Disclaimer

This is a standalone educational/practice simulation. It does not connect to
Sunday City, any Sunday City bot or moderation tooling, or any real-money
gambling platform, and it does not process real payments or wagers.
