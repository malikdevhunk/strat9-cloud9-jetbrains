import { describe, expect, it } from "vitest";
import { buildTelemetryStore, SAMPLE_GRID_JSON, TEAMS } from "../data/telemetryDataset";
import { TACTICAL_MAPS } from "../data/maps";
import {
  computeOperatorProfile,
  computeUtilityClusters,
  exportCoachBriefMarkdown,
  filterOperatorEvents,
  filterUtilityEvents,
  generateCoachInsights,
  parseGridTelemetry
} from "../engine/analytics";

describe("STRAT9 Tactical Scouting Analytics Engine", () => {
  const store = buildTelemetryStore();

  it("generates complete multi-team, multi-map VCT & GC telemetry", () => {
    expect(TEAMS.length).toBe(6);
    expect(Object.keys(TACTICAL_MAPS)).toEqual(["ascent", "haven", "split", "bind"]);
    expect(store.utilityEvents.length).toBeGreaterThan(5000);
    expect(store.operatorEvents.length).toBeGreaterThan(500);
  });

  it("computes accurate utility clusters with sample sizes and anti-strats", () => {
    const filtered = filterUtilityEvents(store.utilityEvents, {
      teamId: "sentinels",
      map: "ascent",
      side: "defense",
      timeWindow: "all",
      category: "all",
      weapon: "all",
      patch: "all",
      agent: "all"
    });
    const clusters = computeUtilityClusters(filtered, 64, false);
    expect(clusters.length).toBeGreaterThan(3);
    const top = clusters[0];
    expect(top.frequencyPct).toBeGreaterThan(40);
    expect(top.frequencyPct).toBeLessThanOrEqual(100);
    expect(top.count).toBeGreaterThan(0);
    expect(top.totalRounds).toBe(64);
    expect(top.antiStrat.expectedWinLiftPct).toBeGreaterThan(0);
  });

  it("filters utility events cleanly by time window and category", () => {
    const earlyPlaceables = filterUtilityEvents(store.utilityEvents, {
      teamId: "g2",
      map: "haven",
      side: "defense",
      timeWindow: "early",
      category: "placeable",
      weapon: "all",
      patch: "all",
      agent: "all"
    });
    expect(earlyPlaceables.length).toBeGreaterThan(10);
    for (const ev of earlyPlaceables) {
      expect(ev.timestampSec).toBeLessThanOrEqual(20);
      expect(ev.category).toBe("placeable");
    }
  });

  it("computes Operator & Sniper profile with aggressive/passive split and carrier shift", () => {
    const ops = filterOperatorEvents(store.operatorEvents, {
      teamId: "sentinels",
      map: "ascent",
      side: "defense",
      timeWindow: "all",
      category: "all",
      weapon: "Operator",
      patch: "all",
      agent: "all"
    });
    const summary = computeOperatorProfile(ops, 64, false);
    expect(summary.weaponRounds).toBeGreaterThan(10);
    expect(summary.buyRatePct).toBeGreaterThan(15);
    expect(summary.aggressivePct + summary.passivePct).toBe(100);
    expect(summary.carriers.length).toBeGreaterThanOrEqual(1);
    expect(summary.zones.length).toBeGreaterThanOrEqual(1);
  });

  it("generates Cloud9 self-scouting insights and exports Markdown Coach Brief", () => {
    const c9Util = filterUtilityEvents(store.utilityEvents, {
      teamId: "cloud9",
      map: "split",
      side: "defense",
      timeWindow: "all",
      category: "all",
      weapon: "all",
      patch: "all",
      agent: "all"
    });
    const c9Ops = filterOperatorEvents(store.operatorEvents, {
      teamId: "cloud9",
      map: "split",
      side: "defense",
      timeWindow: "all",
      category: "all",
      weapon: "all",
      patch: "all",
      agent: "all"
    });
    const clusters = computeUtilityClusters(c9Util, 64, true);
    const opSummary = computeOperatorProfile(c9Ops, 64, true);
    const insights = generateCoachInsights("Cloud9 (Self-Scout)", "Split", "defense", clusters, opSummary, true);
    expect(insights.length).toBeGreaterThanOrEqual(3);
    expect(insights[0].kind).toBe("selfscout");

    const md = exportCoachBriefMarkdown("Cloud9 (Self-Scout)", "Split", "defense", clusters, opSummary, insights);
    expect(md).toContain("# Cloud9 Pre-Match Tactical Scouting Brief");
    expect(md).toContain("## Operator & Sniper Profile");
  });

  it("parses real GRID Series State JSON and GRID Event Stream JSONL", () => {
    const jsonRes = parseGridTelemetry(SAMPLE_GRID_JSON);
    expect(jsonRes.sourceFormat).toBe("GRID Series State JSON");
    expect(jsonRes.utilityEvents.length).toBe(6);
    expect(jsonRes.operatorEvents.length).toBe(4);
    expect(jsonRes.roundsDetected).toBe(24);

    const jsonl = [
      JSON.stringify({ type: "player-used-ability", round: 1, side: "defense", timestampSec: 7, player: "johnqt", agent: "Cypher", ability: "Trapwire", callout: "B Main", x: 196, y: 468, roundWon: true }),
      JSON.stringify({ type: "player-purchased-item", round: 2, side: "defense", timestampSec: 8, player: "zekken", agent: "Jett", weapon: "Operator", stance: "aggressive", callout: "A Main", x: 805, y: 402, aimAngleDeg: 90, gotFirstBlood: true, survived: true, roundWon: true })
    ].join("\n");
    const jsonlRes = parseGridTelemetry(jsonl);
    expect(jsonlRes.sourceFormat).toBe("GRID Event Stream JSONL");
    expect(jsonlRes.utilityEvents.length).toBe(1);
    expect(jsonlRes.operatorEvents.length).toBe(1);
  });

  it("rejects empty or invalid GRID payloads with clear errors", () => {
    expect(() => parseGridTelemetry("")).toThrow(/empty/i);
    expect(() => parseGridTelemetry("{}")).toThrow(/events/i);
  });
});
