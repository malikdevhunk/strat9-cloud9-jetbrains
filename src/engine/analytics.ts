import type {
  AntiStratPlay,
  CoachInsight,
  GridImportResult,
  MapId,
  OperatorCarrierStat,
  OperatorEvent,
  OperatorSummary,
  OperatorZoneStat,
  ScoutingFilters,
  Side,
  TimeWindow,
  UtilityCategory,
  UtilityCluster,
  UtilityEvent
} from "../types/telemetry";

export function matchesTimeWindow(ts: number, window: TimeWindow): boolean {
  if (window === "all") return true;
  if (window === "early") return ts >= 0 && ts <= 20;
  if (window === "mid") return ts > 20 && ts <= 45;
  return ts > 45;
}

export function filterUtilityEvents(
  events: UtilityEvent[],
  filters: ScoutingFilters
): UtilityEvent[] {
  return events.filter(e => {
    if (e.teamId !== filters.teamId) return false;
    if (e.map !== filters.map) return false;
    if (e.side !== filters.side) return false;
    if (!matchesTimeWindow(e.timestampSec, filters.timeWindow)) return false;
    if (filters.category !== "all" && e.category !== filters.category) return false;
    if (filters.patch !== "all" && e.patch !== filters.patch) return false;
    if (filters.agent !== "all" && e.agent !== filters.agent) return false;
    return true;
  });
}

export function filterOperatorEvents(
  events: OperatorEvent[],
  filters: ScoutingFilters
): OperatorEvent[] {
  return events.filter(e => {
    if (e.teamId !== filters.teamId) return false;
    if (e.map !== filters.map) return false;
    if (e.side !== filters.side) return false;
    if (!matchesTimeWindow(e.timestampSec, filters.timeWindow)) return false;
    if (filters.weapon !== "all" && e.weapon !== filters.weapon) return false;
    if (filters.patch !== "all" && e.patch !== filters.patch) return false;
    if (filters.agent !== "all" && e.agent !== filters.agent) return false;
    return true;
  });
}

function buildUtilityAntiStrat(
  callout: string,
  ability: string,
  category: UtilityCategory,
  x: number,
  y: number,
  isSelfScout: boolean
): AntiStratPlay {
  const originX = Math.max(95, Math.min(905, x + (x > 500 ? -135 : 135)));
  const originY = Math.max(115, Math.min(865, y + (y > 460 ? 120 : -110)));

  if (isSelfScout) {
    return {
      id: `self-${callout}-${ability}`.toLowerCase().replace(/\s+/g, "-"),
      title: `Mix Up C9 ${ability} at ${callout}`,
      c9Agent: "Cloud9 Staff",
      c9Ability: "Default Variant B",
      summary: `Opponents can pre-clear this predictable ${callout} ${ability} setup. Shift timing +12s or move anchor 8m deeper.`,
      executionStep: `Delay ${ability} placement past 0:18s on 35% of rounds or invert site anchor.`,
      expectedWinLiftPct: 9,
      counterOrigin: { x: originX, y: originY },
      counterTarget: { x, y },
      timingSec: "0:18–0:32"
    };
  }

  if (category === "placeable") {
    return {
      id: `anti-${callout}-${ability}`.toLowerCase().replace(/\s+/g, "-"),
      title: `Pre-Clear ${callout} ${ability} Lineup`,
      c9Agent: "Sova / KAY/O",
      c9Ability: "Shock Bolt + ZERO/POINT",
      summary: `Bounce double Shock Bolt or pre-knife ${callout} before 0:16s to break ${ability} without giving contact info.`,
      executionStep: `Throw Shock Bolt from safe lobby line at 0:12s, then fast-scale with OXY Jett dash.`,
      expectedWinLiftPct: 14,
      counterOrigin: { x: originX, y: originY },
      counterTarget: { x, y },
      timingSec: "0:10–0:16"
    };
  }

  if (category === "smoke") {
    return {
      id: `anti-${callout}-${ability}`.toLowerCase().replace(/\s+/g, "-"),
      title: `Flash-Through ${callout} Smoke Pop`,
      c9Agent: "KAY/O + Omen",
      c9Ability: "FLASH/drive + Paranoia",
      summary: `Counter opponent's automatic ${callout} smoke by timing a pop-flash 2s after bloom to catch anchor repositioning.`,
      executionStep: `Wait for ${ability} bloom at ${callout}, trigger Xeppaa pop-flash, swing with two rifles.`,
      expectedWinLiftPct: 11,
      counterOrigin: { x: originX, y: originY },
      counterTarget: { x, y },
      timingSec: "0:18–0:26"
    };
  }

  return {
    id: `anti-${callout}-${ability}`.toLowerCase().replace(/\s+/g, "-"),
    title: `Punish Early ${callout} ${ability}`,
    c9Agent: "Omen + Jett",
    c9Ability: "One-Way + Contact Break",
    summary: `Bait out ${ability} early with silent jump-spot, then re-hit ${callout} during the 30s cooldown window.`,
    executionStep: `Instant-break recon at 0:08s, hold 12s silence, execute fast split while info is down.`,
    expectedWinLiftPct: 10,
    counterOrigin: { x: originX, y: originY },
    counterTarget: { x, y },
    timingSec: "0:20–0:35"
  };
}

function buildOperatorAntiStrat(
  callout: string,
  stance: "aggressive" | "passive",
  x: number,
  y: number,
  isSelfScout: boolean
): AntiStratPlay {
  const originX = Math.max(95, Math.min(905, x + (x > 500 ? -120 : 120)));
  const originY = Math.max(115, Math.min(865, y + 145));

  if (isSelfScout) {
    return {
      id: `self-op-${callout}`.toLowerCase().replace(/\s+/g, "-"),
      title: `Protect C9 Operator Read at ${callout}`,
      c9Agent: "OXY / Cloud9",
      c9Ability: "Off-Angle Swap",
      summary: `High repeat frequency at ${callout} invites opponent Sova drone + jump-peek denial.`,
      executionStep: `Alternate ${callout} Op start with secondary site passive hold on 40% of gun rounds.`,
      expectedWinLiftPct: 8,
      counterOrigin: { x: originX, y: originY },
      counterTarget: { x, y },
      timingSec: "0:00–0:20"
    };
  }

  return {
    id: `anti-op-${callout}`.toLowerCase().replace(/\s+/g, "-"),
    title: stance === "aggressive"
      ? `Displace Aggressive Op at ${callout}`
      : `Flush Passive Pixel-Op at ${callout}`,
    c9Agent: "Sova + Omen",
    c9Ability: stance === "aggressive" ? "Owl Drone + Deep Smoke" : "Paranoia + Dash Clear",
    summary: stance === "aggressive"
      ? `Tag ${callout} early sightline with Owl Drone at 0:06s and smoke off escape route to force Op off the line.`
      : `Throw v1c Paranoia through ${callout} wall before site entry to break passive pixel-angle hold.`,
    executionStep: stance === "aggressive"
      ? `Drone ${callout} at 0:05s -> Omen deep smoke -> double-swing to deny untraded First Blood.`
      : `Hold early map control, throw Paranoia at 0:28s, force Op save or untraded duel.`,
    expectedWinLiftPct: 16,
    counterOrigin: { x: originX, y: originY },
    counterTarget: { x, y },
    timingSec: stance === "aggressive" ? "0:04–0:15" : "0:24–0:38"
  };
}

export function computeUtilityClusters(
  events: UtilityEvent[],
  totalRounds: number,
  isSelfScout = false
): UtilityCluster[] {
  const safeRounds = Math.max(1, totalRounds);
  const groups = new Map<string, UtilityEvent[]>();

  for (const e of events) {
    const key = `${e.callout}::${e.ability}::${e.agent}`;
    const list = groups.get(key) ?? [];
    list.push(e);
    groups.set(key, list);
  }

  const clusters: UtilityCluster[] = [];
  for (const [, list] of groups.entries()) {
    const n = list.length;
    const sample = list[0];
    const avgX = Math.round(list.reduce((s, e) => s + e.x, 0) / n);
    const avgY = Math.round(list.reduce((s, e) => s + e.y, 0) / n);
    const avgTimeSec = Math.round(list.reduce((s, e) => s + e.timestampSec, 0) / n);
    const earlyCount = list.filter(e => e.timestampSec <= 20).length;
    const wins = list.filter(e => e.roundWon).length;
    const uniqueRounds = new Set(list.map(e => `${e.matchId}-${e.round}`)).size;

    clusters.push({
      id: `cluster-${sample.callout}-${sample.ability}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
      callout: sample.callout,
      ability: sample.ability,
      agent: sample.agent,
      player: sample.player,
      category: sample.category,
      x: avgX,
      y: avgY,
      radius: sample.radius,
      count: uniqueRounds,
      totalRounds: safeRounds,
      frequencyPct: Math.min(100, Math.round((uniqueRounds / safeRounds) * 100)),
      avgTimeSec,
      earlyPct: Math.round((earlyCount / n) * 100),
      winRatePct: Math.round((wins / n) * 100),
      antiStrat: buildUtilityAntiStrat(sample.callout, sample.ability, sample.category, avgX, avgY, isSelfScout)
    });
  }

  return clusters.sort((a, b) => b.frequencyPct - a.frequencyPct);
}

export function computeOperatorProfile(
  events: OperatorEvent[],
  totalRounds: number,
  isSelfScout = false
): OperatorSummary {
  const safeRounds = Math.max(1, totalRounds);
  const weaponRounds = events.length;

  if (weaponRounds === 0) {
    return {
      totalRounds: safeRounds,
      weaponRounds: 0,
      buyRatePct: 0,
      aggressivePct: 0,
      passivePct: 0,
      earlyHoldPct: 0,
      midHoldPct: 0,
      firstBloodPct: 0,
      survivalPct: 0,
      carrierShiftNote: "No Operator/Odin rounds in current filter.",
      carriers: [],
      zones: []
    };
  }

  const aggressiveCount = events.filter(e => e.stance === "aggressive").length;
  const earlyCount = events.filter(e => e.timestampSec <= 20).length;
  const midCount = events.filter(e => e.timestampSec > 20 && e.timestampSec <= 40).length;
  const fbCount = events.filter(e => e.gotFirstBlood).length;
  const survCount = events.filter(e => e.survived).length;

  // Carrier breakdown
  const carrierMap = new Map<string, OperatorEvent[]>();
  for (const e of events) {
    const key = `${e.player}::${e.agent}`;
    const list = carrierMap.get(key) ?? [];
    list.push(e);
    carrierMap.set(key, list);
  }

  const carriers: OperatorCarrierStat[] = [...carrierMap.entries()]
    .map(([, list]) => {
      const n = list.length;
      return {
        player: list[0].player,
        agent: list[0].agent,
        rounds: n,
        sharePct: Math.round((n / weaponRounds) * 100),
        aggressivePct: Math.round((list.filter(e => e.stance === "aggressive").length / n) * 100),
        firstBloodPct: Math.round((list.filter(e => e.gotFirstBlood).length / n) * 100),
        survivalPct: Math.round((list.filter(e => e.survived).length / n) * 100)
      };
    })
    .sort((a, b) => b.rounds - a.rounds);

  const carrierShiftNote =
    carriers.length >= 2
      ? `Primary carrier ${carriers[0].player} (${carriers[0].agent}, ${carriers[0].sharePct}%) shifts to ${carriers[1].player} (${carriers[1].agent}, ${carriers[1].sharePct}%) on secondary-anchor setups.`
      : `${carriers[0].player} (${carriers[0].agent}) holds 100% of weapon buys — zero carrier rotation.`;

  // Zone breakdown
  const zoneMap = new Map<string, OperatorEvent[]>();
  for (const e of events) {
    const key = `${e.callout}::${e.weapon}::${e.stance}`;
    const list = zoneMap.get(key) ?? [];
    list.push(e);
    zoneMap.set(key, list);
  }

  const zones: OperatorZoneStat[] = [...zoneMap.entries()]
    .map(([, list]) => {
      const n = list.length;
      const sample = list[0];
      const avgX = Math.round(list.reduce((s, e) => s + e.x, 0) / n);
      const avgY = Math.round(list.reduce((s, e) => s + e.y, 0) / n);
      const avgAngle = Math.round(list.reduce((s, e) => s + e.aimAngleDeg, 0) / n);
      const zEarly = list.filter(e => e.timestampSec <= 20).length;
      const zMid = list.filter(e => e.timestampSec > 20 && e.timestampSec <= 40).length;
      return {
        id: `op-${sample.callout}-${sample.weapon}-${sample.stance}`.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
        callout: sample.callout,
        player: carriers[0].player,
        agent: carriers[0].agent,
        weapon: sample.weapon,
        stance: sample.stance,
        x: avgX,
        y: avgY,
        aimAngleDeg: avgAngle,
        sightlineLen: sample.sightlineLen,
        count: n,
        earlyCount: zEarly,
        midCount: zMid,
        earlyPct: Math.round((zEarly / n) * 100),
        midPct: Math.round((zMid / n) * 100),
        firstBloodPct: Math.round((list.filter(e => e.gotFirstBlood).length / n) * 100),
        survivalPct: Math.round((list.filter(e => e.survived).length / n) * 100),
        antiStrat: buildOperatorAntiStrat(sample.callout, sample.stance, avgX, avgY, isSelfScout)
      };
    })
    .sort((a, b) => b.count - a.count);

  return {
    totalRounds: safeRounds,
    weaponRounds,
    buyRatePct: Math.min(100, Math.round((weaponRounds / safeRounds) * 100)),
    aggressivePct: Math.round((aggressiveCount / weaponRounds) * 100),
    passivePct: Math.round(((weaponRounds - aggressiveCount) / weaponRounds) * 100),
    earlyHoldPct: Math.round((earlyCount / weaponRounds) * 100),
    midHoldPct: Math.round((midCount / weaponRounds) * 100),
    firstBloodPct: Math.round((fbCount / weaponRounds) * 100),
    survivalPct: Math.round((survCount / weaponRounds) * 100),
    carrierShiftNote,
    carriers,
    zones
  };
}

export function generateCoachInsights(
  teamName: string,
  mapName: string,
  side: Side,
  clusters: UtilityCluster[],
  opProfile: OperatorSummary,
  isSelfScout: boolean
): CoachInsight[] {
  const insights: CoachInsight[] = [];
  const sideLabel = side === "defense" ? "Defense" : "Attack";

  for (const c of clusters.slice(0, 3)) {
    insights.push({
      id: `ins-${c.id}`,
      kind: isSelfScout ? "selfscout" : "utility",
      severity: c.frequencyPct >= 65 ? "high" : "medium",
      headline: `${teamName}'s ${c.agent} (${c.player}) uses ${c.ability} at ${c.callout} in ${c.frequencyPct}% of ${sideLabel} rounds`,
      evidenceBadge: `${c.count}/${c.totalRounds} RDS · Avg 0:${String(c.avgTimeSec).padStart(2, "0")}s`,
      detail: `${c.earlyPct}% cast before 0:20s · ${c.winRatePct}% round win rate on ${mapName} when active.`,
      focusPoint: { x: c.x, y: c.y },
      clusterId: c.id,
      antiStrat: c.antiStrat
    });
  }

  for (const z of opProfile.zones.slice(0, 2)) {
    insights.push({
      id: `ins-${z.id}`,
      kind: isSelfScout ? "selfscout" : "operator",
      severity: z.stance === "aggressive" ? "high" : "medium",
      headline: `${teamName}'s primary ${z.weapon} (${z.player}) holds ${z.stance} angles at ${z.callout} ${z.earlyPct}% between 0–20s, and ${z.midPct}% between 20–40s`,
      evidenceBadge: `${z.count} BUYS · ${z.firstBloodPct}% FB · ${z.survivalPct}% SURV`,
      detail: `${z.stance === "aggressive" ? "Forward opening line" : "Deep passive pixel-angle"} on ${mapName} ${sideLabel}.`,
      focusPoint: { x: z.x, y: z.y },
      opZoneId: z.id,
      antiStrat: z.antiStrat
    });
  }

  return insights;
}

function inferCategory(ability: string): UtilityCategory {
  const lower = ability.toLowerCase();
  if (lower.includes("trap") || lower.includes("alarm") || lower.includes("shear") || lower.includes("turret") || lower.includes("trademark")) {
    return "placeable";
  }
  if (lower.includes("smoke") || lower.includes("cover") || lower.includes("nebula") || lower.includes("orb")) {
    return "smoke";
  }
  if (lower.includes("recon") || lower.includes("zero") || lower.includes("haunt") || lower.includes("drone")) {
    return "recon";
  }
  if (lower.includes("flash") || lower.includes("paranoia") || lower.includes("blind")) {
    return "flash";
  }
  return "stall";
}

export function parseGridTelemetry(rawInput: string): GridImportResult {
  const trimmed = rawInput.trim();
  if (!trimmed) {
    throw new Error("Input is empty. Paste a GRID Series State JSON or Event Stream JSONL payload.");
  }

  let eventsRaw: Record<string, unknown>[] = [];
  let teamName = "Custom GRID Team";
  let map: MapId = "ascent";
  let patch = "10.05";
  let totalRoundsPerSide = 0;
  let sourceFormat: GridImportResult["sourceFormat"] = "GRID Series State JSON";

  let parsedSingle: Record<string, unknown> | null = null;
  try {
    const candidate = JSON.parse(trimmed);
    if (candidate && typeof candidate === "object" && !Array.isArray(candidate)) {
      parsedSingle = candidate as Record<string, unknown>;
    }
  } catch {
    parsedSingle = null;
  }

  if (parsedSingle) {
    if (typeof parsedSingle.teamName === "string") teamName = parsedSingle.teamName;
    if (parsedSingle.map === "ascent" || parsedSingle.map === "haven" || parsedSingle.map === "split" || parsedSingle.map === "bind") {
      map = parsedSingle.map;
    }
    if (typeof parsedSingle.patch === "string") patch = parsedSingle.patch;
    if (typeof parsedSingle.totalRoundsPerSide === "number") totalRoundsPerSide = parsedSingle.totalRoundsPerSide;
    if (Array.isArray(parsedSingle.events)) {
      eventsRaw = parsedSingle.events as Record<string, unknown>[];
    } else {
      throw new Error("JSON object must contain an 'events' array.");
    }
  } else {
    sourceFormat = "GRID Event Stream JSONL";
    const lines = trimmed.split(/\r?\n/).filter(l => l.trim().length > 0);
    eventsRaw = lines.map((line, i) => {
      try {
        return JSON.parse(line) as Record<string, unknown>;
      } catch {
        throw new Error(`Invalid JSONL on line ${i + 1}`);
      }
    });
  }

  const teamId = "grid-custom";
  const utilityEvents: UtilityEvent[] = [];
  const operatorEvents: OperatorEvent[] = [];
  const roundsSeen = new Set<number>();

  eventsRaw.forEach((ev, idx) => {
    const type = String(ev.type ?? "");
    const round = Number(ev.round ?? idx + 1);
    roundsSeen.add(round);
    const side: Side = ev.side === "attack" ? "attack" : "defense";
    const timestampSec = Number(ev.timestampSec ?? 10);
    const player = String(ev.player ?? "Player");
    const agent = String(ev.agent ?? "Cypher");
    const callout = String(ev.callout ?? "B Main");
    const x = Math.max(60, Math.min(940, Number(ev.x ?? 500)));
    const y = Math.max(60, Math.min(940, Number(ev.y ?? 500)));
    const roundWon = Boolean(ev.roundWon ?? true);

    if (type.includes("ability") || typeof ev.ability === "string") {
      const ability = String(ev.ability ?? "Trapwire");
      utilityEvents.push({
        id: `grid-u-${idx + 1}`,
        matchId: "GRID-IMPORT-1",
        seriesTitle: `${teamName} · Imported GRID Telemetry`,
        patch,
        map,
        round,
        side,
        timestampSec,
        teamId,
        player,
        agent,
        ability,
        category: inferCategory(ability),
        x,
        y,
        radius: 46,
        callout,
        roundWon
      });
    } else if (type.includes("purchased") || typeof ev.weapon === "string") {
      const weapon = ev.weapon === "Odin" ? "Odin" : "Operator";
      operatorEvents.push({
        id: `grid-o-${idx + 1}`,
        matchId: "GRID-IMPORT-1",
        seriesTitle: `${teamName} · Imported GRID Telemetry`,
        patch,
        map,
        round,
        side,
        timestampSec,
        teamId,
        player,
        agent,
        weapon,
        stance: ev.stance === "passive" ? "passive" : "aggressive",
        x,
        y,
        aimAngleDeg: Number(ev.aimAngleDeg ?? 90),
        sightlineLen: 210,
        callout,
        gotFirstBlood: Boolean(ev.gotFirstBlood ?? false),
        survived: Boolean(ev.survived ?? true),
        roundWon
      });
    }
  });

  if (utilityEvents.length === 0 && operatorEvents.length === 0) {
    throw new Error("No valid VALORANT ability or weapon events found in GRID payload.");
  }

  return {
    teamName,
    teamId,
    map,
    utilityEvents,
    operatorEvents,
    roundsDetected: Math.max(totalRoundsPerSide, roundsSeen.size, 1),
    sourceFormat
  };
}

export function exportCoachBriefMarkdown(
  teamName: string,
  mapName: string,
  side: Side,
  clusters: UtilityCluster[],
  opProfile: OperatorSummary,
  insights: CoachInsight[]
): string {
  const lines: string[] = [
    `# Cloud9 Pre-Match Tactical Scouting Brief — ${teamName}`,
    `**Map:** ${mapName} | **Side:** ${side.toUpperCase()} | **Rounds Analyzed:** ${opProfile.totalRounds}`,
    `**Generated by:** STRAT9 (Cloud9 x JetBrains Tactical Engine)`,
    "",
    "## Key Data-Backed Tendencies & Cloud9 Anti-Strats",
    ...insights.map(
      (ins, idx) =>
        `${idx + 1}. **${ins.headline}** (\`${ins.evidenceBadge}\`)\n   - *Counter-Play:* ${ins.antiStrat.title} (${ins.antiStrat.c9Agent} · ${ins.antiStrat.c9Ability} @ ${ins.antiStrat.timingSec}) — ${ins.antiStrat.executionStep} (*Est. +${ins.antiStrat.expectedWinLiftPct}% round win lift*)`
    ),
    "",
    "## Top Utility Clusters",
    "| Callout | Ability | Agent | Frequency | Rounds | Avg Cast | Win Rate |",
    "|---|---|---|---|---|---|---|",
    ...clusters.slice(0, 6).map(
      c => `| ${c.callout} | ${c.ability} | ${c.agent} | ${c.frequencyPct}% | ${c.count}/${c.totalRounds} | 0:${String(c.avgTimeSec).padStart(2, "0")}s | ${c.winRatePct}% |`
    ),
    "",
    "## Operator & Sniper Profile",
    `- **Buy Rate:** ${opProfile.buyRatePct}% (${opProfile.weaponRounds}/${opProfile.totalRounds} rounds)`,
    `- **Stance Split:** ${opProfile.aggressivePct}% Aggressive Forward / ${opProfile.passivePct}% Passive Pixel-Angle`,
    `- **Timing Window:** ${opProfile.earlyHoldPct}% held 0–20s · ${opProfile.midHoldPct}% held 20–40s`,
    `- **Carrier Shift:** ${opProfile.carrierShiftNote}`
  ];
  return lines.join("\n");
}
