# STRAT9 — Cloud9 VALORANT Tactical Scouting, Utility & Operator Profiler

> **Cloud9 × JetBrains: Sky's The Limit Hackathon 2026** — Category 1 (VALORANT / Game Changers Tactical Scouting) + Bonus Prize (Best AI-Powered Workflow Story)

[![Live Demo](https://img.shields.io/badge/Live%20Demo-strat9.pages.dev-00AEEF?style=for-the-badge)](https://strat9.pages.dev)
[![License: MIT](https://img.shields.io/badge/License-MIT-10B981?style=for-the-badge)](./LICENSE)
[![Vitest](https://img.shields.io/badge/Tests-7%2F7%20Passing-38BDF8?style=for-the-badge)](#running-locally--tests)

## 10-Second Pitch

Drop in VALORANT match telemetry (or pick any VCT Americas / Game Changers opponent) and **STRAT9** instantly visualizes where opponents plant Sentinel trapwires, smoke choke points, and hold Operator sightlines — complete with exact sample sizes (`47/64 RDS · 73%`), timing windows (`0–20s` vs `20–40s`), **Cloud9 Self-Scouting**, and one-click **Anti-Strat Counter-Plays** overlaid right onto the tactical map.

## Live Preview

- **Live Web App:** [https://strat9.pages.dev](https://strat9.pages.dev)
- **Desktop & Mobile Verified Screenshots:**
  - Desktop Tactical Desk: [`screenshots/desktop.png`](./screenshots/desktop.png)
  - Mobile Responsive View: [`screenshots/mobile.png`](./screenshots/mobile.png)

## Core Capabilities (Category 1 Blueprints Unified)

1. **Utility Placement & Ability Analysis Engine**
   - Prioritizes **Placeable Utility** (Cypher Trapwire, Killjoy Alarmbot, Vyse Shear Wall), followed by **Smokes** (Omen Dark Cover), **Recon** (Sova Recon Bolt, KAY/O ZERO/POINT), and **Flashes** (Paranoia).
   - High-DPI HTML5 tactical map canvas across **Ascent, Haven, Split, and Bind** with density heatmaps, exact round counts (`n/N rounds`), average cast timestamps, and round win-rate correlation.
2. **Operator Tendency & Sniper Profiler**
   - Tracks Operator & Odin buy rates, **Aggressive Forward vs. Passive Pixel-Angle** split, exact **`0–20s` vs `20–40s`** hold distributions, First Blood %, Survival %, and **Carrier Shift Detection** (e.g., primary Duelist shifting Operator duties to Sentinel on secondary-anchor setups).
   - Renders directional sightline cones directly on the tactical map canvas.
3. **One-Click Cloud9 Anti-Strat Counter-Play Generator**
   - Click any recurring utility cluster or Operator cone to overlay an animated emerald **C9 Counter-Play vector** (agent, ability, throw origin, target impact, timing window, and estimated round win-rate lift).
4. **Cloud9 Self-Scouting Mode**
   - Dedicated **Self-Scout C9** mode analyzes Cloud9's own historical patterns to surface predictable setups before opponents anti-strat them.
5. **Real GRID Telemetry Ingestion (JSON & JSONL) + Round Replay Scrubber**
   - Built-in **GRID Series State JSON** and **GRID Event Stream JSONL** parser (`parseGridTelemetry`) lets coaches upload or paste official GRID VALORANT telemetry and visualize live heatmaps & Operator cones instantly.
   - Interactive **`0s–100s` Round Replay Scrubber** animates utility timings across the round clock.
   - One-click **Coach Brief Exporter** copies a formatted Markdown Pre-Match Scouting Brief for Cloud9 coaching staff.

## Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                    GRID Telemetry / VCT Dataset Layer                   │
│  • Official GRID Series State JSON & Event Stream JSONL Parser          │
│  • 6 VCT Americas & Game Changers Teams (incl. Cloud9 Self-Scout)       │
│  • 4 Tactical Maps (Ascent, Haven, Split, Bind) · Patches 10.04–10.05   │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                 STRAT9 Analytics Engine (src/engine/analytics.ts)       │
│  • Dynamic Multi-Filter Pipeline (Team, Map, Side, Time, Cat, Weapon)   │
│  • Utility Spatial Clustering + Frequency (n/N RDS) + Win Correlation   │
│  • Operator Stance Split (Aggro/Passive), 0-20s/20-40s & Carrier Shift  │
│  • Evidence-Backed Coach Insights + Cloud9 Anti-Strat Vector Engine     │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│          Broadcast-Grade Tactical HUD (React 19 + Canvas + Tailwind)    │
│  • High-DPI HTML5 Map Canvas (Heatmaps, Sightline Cones, C9 Vectors)    │
│  • Live 0-100s Round Replay Scrubber + Hover/Click Telemetry Cards      │
│  • Operator & Carrier Shift Panel + Markdown Coach Brief Exporter       │
└─────────────────────────────────────────────────────────────────────────┘
```

## JetBrains Tooling Used

- **JetBrains WebStorm** (`.idea/workspace.xml`): Primary TypeScript / React 19 IDE for strict type checking, refactoring, and integrated npm/Vitest run configurations.
- **JetBrains AI Coding Agent Junie & JetBrains Air** (`.junie/guidelines.md`): Guided architecture enforcement (strict dynamic telemetry computation with zero hardcoded metrics), GRID JSON/JSONL parser edge-case hardening, and automated Vitest test generation.
- Read our full Bonus Prize case study in [`AI-WORKFLOW-STORY.md`](./AI-WORKFLOW-STORY.md).

## Running Locally & Tests

```bash
npm install
npm test        # Runs Vitest suite (7/7 passing)
npm run dev     # Starts local Vite dev server
npm run build   # TypeScript strict check + production bundle
```

## License & Attribution

Released under the [MIT License](./LICENSE).

Designed, developed & built by [Saddam Malik](https://saddammalik.com).
