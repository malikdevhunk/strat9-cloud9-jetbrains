# STRAT9 — JetBrains Junie & Air Engineering Guidelines

## Project Overview
STRAT9 is a broadcast-grade VALORANT & Game Changers tactical scouting workbench built for the Cloud9 × JetBrains: Sky's The Limit Hackathon 2026 (Category 1).

## Architecture Rules
- All analytics (utility heatmaps, round counts, Operator aggressive/passive splits, timing windows, carrier shift detection, and Cloud9 Anti-Strat counter-plays) MUST be computed dynamically from round-by-round telemetry events in `src/engine/analytics.ts`. Never hardcode UI numbers.
- Keep the Tactical Map Canvas (`src/components/TacticalMapCanvas.tsx`) high-DPI (`devicePixelRatio` aware) and responsive across desktop (1440px) and mobile (390px).
- Maintain strict TypeScript (`strict: true`, zero `any`, zero unused locals/parameters).
- Every change to `src/engine/analytics.ts` or `src/data/` must pass `npm test` (Vitest) and `npm run build` (tsc + Vite).
