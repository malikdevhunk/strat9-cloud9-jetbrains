# Devpost Submission Kit — STRAT9 (Cloud9 × JetBrains Hackathon 2026)

Every required and optional Devpost field is pre-written below for fast copy-paste submission.

## 1. Project Name
**STRAT9**

## 2. Tagline (Short Description)
Broadcast-grade VALORANT & Game Changers tactical scouting desk: utility heatmaps, Operator sightline profiling, Cloud9 self-scouting, anti-strats, and live GRID telemetry ingestion.

## 3. Category & Bonus Prize
- **Primary Category:** Category 1 (VAL/GC): VALORANT Tactical Scouting, Utility Placement, & Operator Profiler
- **Bonus Prize (Optional):** Best AI-Powered Workflow Story
  - **Direct URL to Case Study:** `https://github.com/malikdevhunk/strat9-cloud9-jetbrains/blob/main/AI-WORKFLOW-STORY.md`

## 4. Links
- **Working Project (Live Demo):** `https://strat9.pages.dev`
- **Public Code Repository (MIT License):** `https://github.com/malikdevhunk/strat9-cloud9-jetbrains`

## 5. Text Description (Features & JetBrains Tooling)
**STRAT9** unifies both Category 1 blueprints into one coach-friendly, zero-jargon tactical command desk for Cloud9 VALORANT and Game Changers staff:
- **Utility Placement & Ability Analysis Engine:** Visualizes Placeable utility (Cypher Trapwire, Killjoy Alarmbot, Vyse Shear Wall), Smokes, Recon, and Flashes on interactive high-DPI tactical maps (Ascent, Haven, Split, Bind) with exact evidence (`47/64 RDS · 73% · Avg 0:07s`).
- **Operator Tendency & Sniper Profiler:** Tracks Operator & Odin buy rates, Aggressive Forward vs. Passive Pixel-Angle splits, `0–20s` vs. `20–40s` hold windows, First Blood %, Survival %, directional sightline cones, and automatic **Carrier Shift Detection**.
- **Cloud9 Anti-Strat Counter-Play Generator:** Click any recurring opponent tendency to overlay an animated emerald C9 counter-play trajectory (agent, ability, timing window, execution call, estimated round win-rate lift).
- **Cloud9 Self-Scouting Mode:** Flip to **Self-Scout C9** to spot Cloud9's own predictable setups before opponents punish them.
- **Official GRID Telemetry Importer & Round Replay Scrubber:** Import any GRID Series State JSON or Event Stream JSONL payload live in the browser, scrub `0s–100s` round replays, and export a Markdown Pre-Match Coach Brief in one click.

**JetBrains Tools Used:**
- **JetBrains WebStorm** (`.idea/workspace.xml`): Core TypeScript/React 19 development environment, strict static analysis, and npm/Vitest run configurations.
- **JetBrains Junie & JetBrains Air** (`.junie/guidelines.md`): Enforced dynamic analytics invariants, hardened the GRID JSON/JSONL ingestion parser, and accelerated Vitest coverage and UI iteration.

## 6. Methodology Write-Up
Instead of building a generic chatbot or raw stat table, STRAT9 models VALORANT coaching the way pro analysts actually prep: **map-first, evidence-backed, and counter-play oriented**. Every round event (`UtilityEvent` and `OperatorEvent`) is ingested through a unified schema compatible with GRID Esports telemetry, dynamically filtered by Team, Map, Side, Time Window (`0–20s`, `20–45s`, `45s+`), Category, Weapon, and Patch, and clustered in real time (< 3ms). Each high-frequency cluster or Operator sightline automatically pairs its statistical proof (`count/totalRounds`, timing distribution, win-rate correlation) with a concrete Cloud9 counter-strat overlaid directly onto the tactical canvas.

## 7. Built With (Tags)
`jetbrains-webstorm`, `jetbrains-junie`, `jetbrains-air`, `grid-esports-data`, `valorant`, `react`, `typescript`, `html5-canvas`, `tailwindcss`, `vite`, `vitest`, `cloudflare-pages`

## 8. Optional Devpost Sections
- **Inspiration:** Pro VALORANT coaches lose hours manually scrubbing VODs to map trapwire placements and early Operator lines. We wanted a broadcast-grade desk any coach or player can understand in 10 seconds.
- **Challenges we ran into:** Supporting both GRID Series State JSON and multi-line GRID Event Stream JSONL cleanly, keeping canvas labels collision-free across 4 maps, and ensuring responsive usability on mobile phones.
- **Accomplishments that we're proud of:** Unifying both Category 1 blueprints + Cloud9 Self-Scouting + Anti-Strat trajectory overlays + live GRID JSON/JSONL ingestion into a fast 89 KB gzipped app with 7/7 passing Vitest tests.
- **What's next for STRAT9:** Live GRID WebSocket match-feed streaming, automatic post-scrim diffing across patches, and direct Discord webhook delivery of Pre-Match Coach Briefs for Cloud9 staff.

## 9. Demo Video Outline (Under 3 Minutes — YouTube)
1. **0:00–0:20 (Intro):** Saddam Malik introduces himself and the 10-second problem STRAT9 solves for Cloud9 VALORANT coaches.
2. **0:20–0:55 (Utility Heatmaps & Evidence):** Live walkthrough of Sentinels on Ascent Defense — hovering `Trapwire · 47/64 (73%)`, filtering `0–20s`, scrubbing the `0–100s` round replay clock.
3. **0:55–1:30 (Operator Profiler & Sightlines):** Switching to Operator Profiler — showing Aggressive vs Passive split, `0–20s` vs `20–40s` holds, directional sightline cones, and Carrier Shift detection.
4. **1:30–2:05 (C9 Anti-Strats & Self-Scout):** Clicking an opponent tendency to overlay the animated emerald Cloud9 counter-play vector, then switching to **Self-Scout C9** and **Shopify Rebellion GC**.
5. **2:05–2:35 (Live GRID JSON Import & Coach Brief):** Importing a live GRID Series State JSON payload in the modal, watching instant map recomputation, and exporting the Markdown Coach Brief.
6. **2:35–2:55 (Closing):** Highlighting JetBrains WebStorm/Junie workflow, 7/7 tests, and strong product closing.
