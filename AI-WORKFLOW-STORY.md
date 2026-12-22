# Best AI-Powered Workflow Story — Building STRAT9 with JetBrains WebStorm, Junie & Air

> **Bonus Prize Submission** for Cloud9 × JetBrains: Sky's The Limit Hackathon 2026  
> **Primary Project:** STRAT9 ([https://strat9.pages.dev](https://strat9.pages.dev))

## The Challenge

VALORANT coaches spend hours scrubbing VODs to answer two deceptively simple questions:
1. *"Where does this opponent put their Sentinel trapwires and smokes every defense round?"*
2. *"Where does their primary Operator hold in the first 20 seconds, and who takes the gun if they pivot?"*

To solve both in a single broadcast-grade web application within hackathon constraints, we needed:
- A **zero-hardcoded-numbers** TypeScript analytics engine that dynamically computes spatial clusters, sample sizes (`n/N rounds`), aggressive vs. passive sniper stances, and carrier shifts from raw round-by-round telemetry.
- A **real GRID Series State JSON & Event Stream JSONL parser**.
- A **high-DPI HTML5 tactical map canvas** rendering 4 VCT maps, density heatmaps, animated Operator sightline cones, and Cloud9 Anti-Strat trajectories smoothly on both desktop and mobile.

## How JetBrains Tools Accelerated the Build

### 1. Project Guardrails via `.junie/guidelines.md`
Before writing UI code, we codified strict engineering invariants in [`.junie/guidelines.md`](./.junie/guidelines.md):
- Every metric shown in the UI must be derived live from `UtilityEvent[]` and `OperatorEvent[]` in `src/engine/analytics.ts`.
- Strict TypeScript (`strict: true`, zero `any`, zero unused locals/parameters).
- Mandatory Vitest verification on every engine change.

### 2. Catching a Subtle GRID JSONL Bug via Automated Test Generation
When implementing `parseGridTelemetry()` to support both **GRID Series State JSON** and **GRID Event Stream JSONL**, our first implementation checked `trimmed.startsWith("{")` to detect JSON objects. Because JSONL lines *also* begin with `{`, the Vitest suite immediately flagged `SyntaxError: Unexpected non-whitespace character after JSON` on multi-line JSONL payloads.

Using WebStorm's integrated Vitest runner (`.idea/workspace.xml`) and Junie's rapid refactor loop, we switched to a try-parse-single-object fallback into line-by-line JSONL parsing with line-numbered error reporting — turning a silent production bug into a verified 7/7 passing test suite in under 60 seconds.

### 3. Visual Polish & Layout De-Collision
On our first production deployment to Cloudflare Pages, visual inspection of the live Ascent heatmap revealed that two overlapping B Main utility badges (`Trapwire` and `Paranoia`) collided at 1440px. Adjusting the spatial zone coordinates and automatically surfacing the top Cloud9 Anti-Strat vector on initial load turned the very first frame into an immediately understandable, coach-ready tactical desk.

## Measured Results
- **7/7 Vitest automated tests** running in **~30ms** covering 5,000+ utility events and 500+ Operator events across 6 VCT / Game Changers teams and 4 maps.
- **89.6 KB gzipped JS** production bundle deployed live on Cloudflare Pages (`HTTP 200`).
- Full **Category 1** feature coverage (Utility Heatmaps + Operator Profiler + Cloud9 Anti-Strats + Self-Scouting + GRID JSON/JSONL Import + Coach Brief Export).

---
Designed, developed & built by [Saddam Malik](https://saddammalik.com).
