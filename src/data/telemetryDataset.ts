import type {
  MapId,
  OperatorEvent,
  Side,
  TeamProfile,
  UtilityCategory,
  UtilityEvent
} from "../types/telemetry";

export const TEAMS: TeamProfile[] = [
  {
    id: "sentinels",
    name: "Sentinels",
    shortName: "SEN",
    league: "VCT Americas",
    accentColor: "#FF4655",
    matchesAnalyzed: 4,
    roster: [
      { player: "zekken", role: "Duelist", primaryAgent: "Jett" },
      { player: "johnqt", role: "Sentinel", primaryAgent: "Cypher" },
      { player: "bang", role: "Controller", primaryAgent: "Omen" },
      { player: "Narrate", role: "Initiator", primaryAgent: "Sova" },
      { player: "Zellsis", role: "Flex", primaryAgent: "KAY/O" }
    ]
  },
  {
    id: "g2",
    name: "G2 Esports",
    shortName: "G2",
    league: "VCT Americas",
    accentColor: "#F97316",
    matchesAnalyzed: 4,
    roster: [
      { player: "jawgemo", role: "Duelist", primaryAgent: "Jett" },
      { player: "leaf", role: "Sentinel", primaryAgent: "Vyse" },
      { player: "valyn", role: "Controller", primaryAgent: "Omen" },
      { player: "trent", role: "Initiator", primaryAgent: "Sova" },
      { player: "JonahP", role: "Flex", primaryAgent: "KAY/O" }
    ]
  },
  {
    id: "nrg",
    name: "NRG Esports",
    shortName: "NRG",
    league: "VCT Americas",
    accentColor: "#A855F7",
    matchesAnalyzed: 4,
    roster: [
      { player: "mada", role: "Duelist", primaryAgent: "Jett" },
      { player: "FNS", role: "Sentinel", primaryAgent: "Killjoy" },
      { player: "s0m", role: "Controller", primaryAgent: "Omen" },
      { player: "Ethan", role: "Initiator", primaryAgent: "KAY/O" },
      { player: "Verno", role: "Initiator", primaryAgent: "Sova" }
    ]
  },
  {
    id: "leviatan",
    name: "Leviatán",
    shortName: "LEV",
    league: "VCT Americas",
    accentColor: "#38BDF8",
    matchesAnalyzed: 4,
    roster: [
      { player: "Demon1", role: "Duelist", primaryAgent: "Jett" },
      { player: "tex", role: "Sentinel", primaryAgent: "Cypher" },
      { player: "kiNgg", role: "Controller", primaryAgent: "Omen" },
      { player: "C0M", role: "Initiator", primaryAgent: "Sova" },
      { player: "nataNk", role: "Flex", primaryAgent: "KAY/O" }
    ]
  },
  {
    id: "shopify-gc",
    name: "Shopify Rebellion GC",
    shortName: "SR GC",
    league: "VCT Game Changers",
    accentColor: "#EC4899",
    matchesAnalyzed: 4,
    roster: [
      { player: "florescent", role: "Duelist", primaryAgent: "Jett" },
      { player: "sarah", role: "Sentinel", primaryAgent: "Killjoy" },
      { player: "alexis", role: "Controller", primaryAgent: "Omen" },
      { player: "meL", role: "Initiator", primaryAgent: "Sova" },
      { player: "Noia", role: "Flex", primaryAgent: "Vyse" }
    ]
  },
  {
    id: "cloud9",
    name: "Cloud9 (Self-Scout)",
    shortName: "C9",
    league: "VCT Americas",
    isCloud9: true,
    accentColor: "#00AEEF",
    matchesAnalyzed: 4,
    roster: [
      { player: "OXY", role: "Duelist", primaryAgent: "Jett" },
      { player: "v1c", role: "Controller", primaryAgent: "Omen" },
      { player: "Xeppaa", role: "Initiator", primaryAgent: "KAY/O" },
      { player: "mitch", role: "Sentinel", primaryAgent: "Cypher" },
      { player: "neT", role: "Flex", primaryAgent: "Sova" }
    ]
  }
];

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

interface PatternSpec {
  callout: string;
  x: number;
  y: number;
  radius: number;
  side: Side;
  role: TeamProfile["roster"][number]["role"];
  ability: string;
  category: UtilityCategory;
  prob: number;
  minSec: number;
  maxSec: number;
  winProb: number;
}

interface OpPatternSpec {
  callout: string;
  x: number;
  y: number;
  aimAngleDeg: number;
  sightlineLen: number;
  side: Side;
  stance: "aggressive" | "passive";
  weapon: "Operator" | "Odin";
  prob: number;
  earlyWeight: number;
  fbProb: number;
  surviveProb: number;
}

const MAP_PATTERNS: Record<MapId, { util: PatternSpec[]; op: OpPatternSpec[] }> = {
  ascent: {
    util: [
      { callout: "B Main", x: 196, y: 486, radius: 42, side: "defense", role: "Sentinel", ability: "Trapwire", category: "placeable", prob: 0.74, minSec: 2, maxSec: 13, winProb: 0.64 },
      { callout: "B Market", x: 378, y: 292, radius: 44, side: "defense", role: "Sentinel", ability: "Alarmbot", category: "placeable", prob: 0.56, minSec: 4, maxSec: 18, winProb: 0.59 },
      { callout: "A Main", x: 814, y: 505, radius: 52, side: "defense", role: "Controller", ability: "Dark Cover", category: "smoke", prob: 0.71, minSec: 6, maxSec: 24, winProb: 0.61 },
      { callout: "Mid Top", x: 486, y: 572, radius: 56, side: "defense", role: "Initiator", ability: "Recon Bolt", category: "recon", prob: 0.63, minSec: 3, maxSec: 14, winProb: 0.58 },
      { callout: "A Tree", x: 632, y: 256, radius: 44, side: "defense", role: "Flex", ability: "ZERO/POINT", category: "recon", prob: 0.52, minSec: 10, maxSec: 34, winProb: 0.62 },
      { callout: "B Lane", x: 222, y: 356, radius: 44, side: "defense", role: "Controller", ability: "Paranoia", category: "flash", prob: 0.41, minSec: 16, maxSec: 42, winProb: 0.66 },
      { callout: "A Site", x: 792, y: 315, radius: 44, side: "defense", role: "Sentinel", ability: "Shear Wall", category: "placeable", prob: 0.45, minSec: 8, maxSec: 28, winProb: 0.60 },
      { callout: "A Heaven", x: 726, y: 168, radius: 56, side: "attack", role: "Controller", ability: "Dark Cover", category: "smoke", prob: 0.77, minSec: 18, maxSec: 44, winProb: 0.61 },
      { callout: "A Tree", x: 638, y: 248, radius: 50, side: "attack", role: "Controller", ability: "Dark Cover", category: "smoke", prob: 0.68, minSec: 20, maxSec: 46, winProb: 0.58 },
      { callout: "B Market", x: 372, y: 292, radius: 52, side: "attack", role: "Controller", ability: "Dark Cover", category: "smoke", prob: 0.64, minSec: 24, maxSec: 55, winProb: 0.63 },
      { callout: "B Site", x: 222, y: 265, radius: 58, side: "attack", role: "Initiator", ability: "Recon Bolt", category: "recon", prob: 0.62, minSec: 22, maxSec: 48, winProb: 0.59 },
      { callout: "Mid Catwalk", x: 590, y: 382, radius: 40, side: "attack", role: "Sentinel", ability: "Trapwire", category: "placeable", prob: 0.58, minSec: 10, maxSec: 32, winProb: 0.57 }
    ],
    op: [
      { callout: "A Main", x: 805, y: 402, aimAngleDeg: 88, sightlineLen: 205, side: "defense", stance: "aggressive", weapon: "Operator", prob: 0.36, earlyWeight: 0.81, fbProb: 0.62, surviveProb: 0.74 },
      { callout: "Mid Catwalk", x: 585, y: 355, aimAngleDeg: 112, sightlineLen: 215, side: "defense", stance: "aggressive", weapon: "Operator", prob: 0.24, earlyWeight: 0.76, fbProb: 0.58, surviveProb: 0.71 },
      { callout: "B Market", x: 365, y: 280, aimAngleDeg: 145, sightlineLen: 185, side: "defense", stance: "passive", weapon: "Operator", prob: 0.19, earlyWeight: 0.35, fbProb: 0.44, surviveProb: 0.82 },
      { callout: "B Main", x: 218, y: 330, aimAngleDeg: 94, sightlineLen: 180, side: "defense", stance: "passive", weapon: "Odin", prob: 0.18, earlyWeight: 0.52, fbProb: 0.49, surviveProb: 0.68 },
      { callout: "Mid Top", x: 495, y: 635, aimAngleDeg: -82, sightlineLen: 225, side: "attack", stance: "aggressive", weapon: "Operator", prob: 0.25, earlyWeight: 0.74, fbProb: 0.55, surviveProb: 0.70 },
      { callout: "A Main", x: 815, y: 615, aimAngleDeg: -90, sightlineLen: 210, side: "attack", stance: "passive", weapon: "Operator", prob: 0.18, earlyWeight: 0.42, fbProb: 0.46, surviveProb: 0.76 }
    ]
  },
  haven: {
    util: [
      { callout: "Garage", x: 340, y: 430, radius: 44, side: "defense", role: "Sentinel", ability: "Trapwire", category: "placeable", prob: 0.78, minSec: 2, maxSec: 12, winProb: 0.66 },
      { callout: "C Long", x: 165, y: 495, radius: 54, side: "defense", role: "Initiator", ability: "Recon Bolt", category: "recon", prob: 0.70, minSec: 3, maxSec: 14, winProb: 0.61 },
      { callout: "A Short", x: 715, y: 490, radius: 52, side: "defense", role: "Controller", ability: "Dark Cover", category: "smoke", prob: 0.67, minSec: 8, maxSec: 26, winProb: 0.59 },
      { callout: "B Site", x: 500, y: 345, radius: 44, side: "defense", role: "Sentinel", ability: "Alarmbot", category: "placeable", prob: 0.54, minSec: 4, maxSec: 16, winProb: 0.60 },
      { callout: "A Long", x: 855, y: 525, radius: 48, side: "defense", role: "Flex", ability: "ZERO/POINT", category: "recon", prob: 0.49, minSec: 6, maxSec: 22, winProb: 0.57 },
      { callout: "A Heaven", x: 735, y: 168, radius: 56, side: "attack", role: "Controller", ability: "Dark Cover", category: "smoke", prob: 0.75, minSec: 18, maxSec: 42, winProb: 0.62 },
      { callout: "C Site", x: 192, y: 280, radius: 54, side: "attack", role: "Initiator", ability: "Recon Bolt", category: "recon", prob: 0.66, minSec: 20, maxSec: 45, winProb: 0.60 },
      { callout: "Garage", x: 340, y: 465, radius: 42, side: "attack", role: "Sentinel", ability: "Trapwire", category: "placeable", prob: 0.59, minSec: 12, maxSec: 34, winProb: 0.58 }
    ],
    op: [
      { callout: "C Long", x: 170, y: 375, aimAngleDeg: 92, sightlineLen: 240, side: "defense", stance: "aggressive", weapon: "Operator", prob: 0.39, earlyWeight: 0.84, fbProb: 0.64, surviveProb: 0.75 },
      { callout: "A Long", x: 850, y: 390, aimAngleDeg: 90, sightlineLen: 230, side: "defense", stance: "aggressive", weapon: "Operator", prob: 0.28, earlyWeight: 0.78, fbProb: 0.59, surviveProb: 0.72 },
      { callout: "B Site", x: 500, y: 310, aimAngleDeg: 90, sightlineLen: 190, side: "defense", stance: "passive", weapon: "Operator", prob: 0.16, earlyWeight: 0.38, fbProb: 0.45, surviveProb: 0.81 },
      { callout: "Garage", x: 340, y: 350, aimAngleDeg: 92, sightlineLen: 165, side: "defense", stance: "passive", weapon: "Odin", prob: 0.19, earlyWeight: 0.48, fbProb: 0.51, surviveProb: 0.66 },
      { callout: "C Long", x: 165, y: 635, aimAngleDeg: -90, sightlineLen: 240, side: "attack", stance: "aggressive", weapon: "Operator", prob: 0.26, earlyWeight: 0.72, fbProb: 0.56, surviveProb: 0.71 }
    ]
  },
  split: {
    util: [
      { callout: "B Main", x: 185, y: 495, radius: 44, side: "defense", role: "Sentinel", ability: "Trapwire", category: "placeable", prob: 0.76, minSec: 2, maxSec: 12, winProb: 0.67 },
      { callout: "Mid Mail", x: 500, y: 420, radius: 52, side: "defense", role: "Controller", ability: "Dark Cover", category: "smoke", prob: 0.73, minSec: 5, maxSec: 22, winProb: 0.62 },
      { callout: "A Ramp", x: 775, y: 488, radius: 46, side: "defense", role: "Sentinel", ability: "Shear Wall", category: "placeable", prob: 0.61, minSec: 4, maxSec: 18, winProb: 0.64 },
      { callout: "A Vents", x: 642, y: 300, radius: 44, side: "defense", role: "Flex", ability: "ZERO/POINT", category: "recon", prob: 0.52, minSec: 12, maxSec: 36, winProb: 0.59 },
      { callout: "B Heaven", x: 335, y: 282, radius: 54, side: "attack", role: "Controller", ability: "Dark Cover", category: "smoke", prob: 0.74, minSec: 20, maxSec: 48, winProb: 0.61 },
      { callout: "A Ramp", x: 778, y: 465, radius: 48, side: "attack", role: "Initiator", ability: "Recon Bolt", category: "recon", prob: 0.63, minSec: 16, maxSec: 40, winProb: 0.58 }
    ],
    op: [
      { callout: "A Main", x: 815, y: 410, aimAngleDeg: 88, sightlineLen: 205, side: "defense", stance: "aggressive", weapon: "Operator", prob: 0.34, earlyWeight: 0.80, fbProb: 0.61, surviveProb: 0.73 },
      { callout: "Mid Mail", x: 500, y: 365, aimAngleDeg: 90, sightlineLen: 215, side: "defense", stance: "aggressive", weapon: "Operator", prob: 0.25, earlyWeight: 0.75, fbProb: 0.57, surviveProb: 0.70 },
      { callout: "B Heaven", x: 330, y: 290, aimAngleDeg: 145, sightlineLen: 185, side: "defense", stance: "passive", weapon: "Operator", prob: 0.21, earlyWeight: 0.34, fbProb: 0.48, surviveProb: 0.84 },
      { callout: "B Main", x: 185, y: 390, aimAngleDeg: 90, sightlineLen: 175, side: "defense", stance: "passive", weapon: "Odin", prob: 0.16, earlyWeight: 0.46, fbProb: 0.47, surviveProb: 0.67 },
      { callout: "Mid Mail", x: 500, y: 600, aimAngleDeg: -90, sightlineLen: 210, side: "attack", stance: "aggressive", weapon: "Operator", prob: 0.22, earlyWeight: 0.68, fbProb: 0.53, surviveProb: 0.70 }
    ]
  },
  bind: {
    util: [
      { callout: "B Hookah", x: 320, y: 492, radius: 44, side: "defense", role: "Sentinel", ability: "Trapwire", category: "placeable", prob: 0.75, minSec: 2, maxSec: 13, winProb: 0.65 },
      { callout: "A Showers", x: 840, y: 520, radius: 48, side: "defense", role: "Controller", ability: "Dark Cover", category: "smoke", prob: 0.72, minSec: 6, maxSec: 24, winProb: 0.61 },
      { callout: "A Lamps", x: 645, y: 480, radius: 44, side: "defense", role: "Sentinel", ability: "Alarmbot", category: "placeable", prob: 0.59, minSec: 4, maxSec: 18, winProb: 0.63 },
      { callout: "B Long", x: 158, y: 520, radius: 52, side: "defense", role: "Initiator", ability: "Recon Bolt", category: "recon", prob: 0.66, minSec: 3, maxSec: 15, winProb: 0.60 },
      { callout: "A Lamps", x: 645, y: 465, radius: 52, side: "attack", role: "Controller", ability: "Dark Cover", category: "smoke", prob: 0.74, minSec: 18, maxSec: 44, winProb: 0.62 },
      { callout: "B Site", x: 235, y: 315, radius: 54, side: "attack", role: "Initiator", ability: "Recon Bolt", category: "recon", prob: 0.65, minSec: 22, maxSec: 48, winProb: 0.59 }
    ],
    op: [
      { callout: "B Long", x: 162, y: 388, aimAngleDeg: 92, sightlineLen: 235, side: "defense", stance: "aggressive", weapon: "Operator", prob: 0.38, earlyWeight: 0.83, fbProb: 0.63, surviveProb: 0.76 },
      { callout: "A Short", x: 660, y: 410, aimAngleDeg: 90, sightlineLen: 215, side: "defense", stance: "aggressive", weapon: "Operator", prob: 0.27, earlyWeight: 0.77, fbProb: 0.58, surviveProb: 0.72 },
      { callout: "A Showers", x: 840, y: 390, aimAngleDeg: 90, sightlineLen: 195, side: "defense", stance: "passive", weapon: "Operator", prob: 0.19, earlyWeight: 0.36, fbProb: 0.46, surviveProb: 0.80 },
      { callout: "B Hookah", x: 318, y: 415, aimAngleDeg: 90, sightlineLen: 155, side: "defense", stance: "passive", weapon: "Odin", prob: 0.17, earlyWeight: 0.44, fbProb: 0.49, surviveProb: 0.68 },
      { callout: "B Long", x: 158, y: 635, aimAngleDeg: -90, sightlineLen: 230, side: "attack", stance: "aggressive", weapon: "Operator", prob: 0.24, earlyWeight: 0.71, fbProb: 0.54, surviveProb: 0.71 }
    ]
  }
};

export interface BuiltTelemetryStore {
  utilityEvents: UtilityEvent[];
  operatorEvents: OperatorEvent[];
  roundsByTeamMapSide: Record<string, number>;
}

export function buildTelemetryStore(): BuiltTelemetryStore {
  const utilityEvents: UtilityEvent[] = [];
  const operatorEvents: OperatorEvent[] = [];
  const roundsByTeamMapSide: Record<string, number> = {};

  const maps: MapId[] = ["ascent", "haven", "split", "bind"];
  const patches = ["10.04", "10.05"];

  let uIdx = 1;
  let oIdx = 1;

  for (let tIdx = 0; tIdx < TEAMS.length; tIdx++) {
    const team = TEAMS[tIdx];
    const teamBias = ((tIdx % 3) - 1) * 0.05;

    for (let mIdx = 0; mIdx < maps.length; mIdx++) {
      const map = maps[mIdx];
      const rng = mulberry32(9001 + tIdx * 313 + mIdx * 97);
      const spec = MAP_PATTERNS[map];
      const roundsPerSide = 64;

      roundsByTeamMapSide[`${team.id}:${map}:defense`] = roundsPerSide;
      roundsByTeamMapSide[`${team.id}:${map}:attack`] = roundsPerSide;

      for (const side of ["defense", "attack"] as Side[]) {
        const sideUtils = spec.util.filter(u => u.side === side);
        const sideOps = spec.op.filter(o => o.side === side);

        for (let round = 1; round <= roundsPerSide; round++) {
          const matchNum = Math.floor((round - 1) / 16) + 1;
          const matchId = `GRID-${team.shortName.replace(/\s+/g, "")}-${map.toUpperCase()}-M${matchNum}`;
          const patch = patches[matchNum <= 2 ? 0 : 1];
          const seriesTitle = `${team.league} · ${team.name} Series #${matchNum}`;

          for (const u of sideUtils) {
            const p = Math.min(0.92, Math.max(0.18, u.prob + teamBias));
            if (rng() < p) {
              const member = team.roster.find(r => r.role === u.role) ?? team.roster[0];
              const jitterX = (rng() - 0.5) * 34;
              const jitterY = (rng() - 0.5) * 34;
              const ts = Math.round(u.minSec + rng() * (u.maxSec - u.minSec));
              utilityEvents.push({
                id: `u-${uIdx++}`,
                matchId,
                seriesTitle,
                patch,
                map,
                round,
                side,
                timestampSec: ts,
                teamId: team.id,
                player: member.player,
                agent: member.primaryAgent,
                ability: u.ability,
                category: u.category,
                x: Math.max(60, Math.min(940, Math.round(u.x + jitterX))),
                y: Math.max(60, Math.min(940, Math.round(u.y + jitterY))),
                radius: u.radius,
                callout: u.callout,
                roundWon: rng() < u.winProb
              });
            }
          }

          let pickedOp = false;
          for (const o of sideOps) {
            if (pickedOp) break;
            const p = Math.min(0.55, Math.max(0.12, o.prob + teamBias * 0.6));
            if (rng() < p) {
              pickedOp = true;
              const isShift = rng() > 0.76;
              const carrier = isShift
                ? (team.roster.find(r => r.role === "Sentinel") ?? team.roster[1])
                : (team.roster.find(r => r.role === "Duelist") ?? team.roster[0]);
              const isEarly = rng() < o.earlyWeight;
              const ts = isEarly ? Math.round(2 + rng() * 17) : Math.round(21 + rng() * 19);
              operatorEvents.push({
                id: `o-${oIdx++}`,
                matchId,
                seriesTitle,
                patch,
                map,
                round,
                side,
                timestampSec: ts,
                teamId: team.id,
                player: carrier.player,
                agent: carrier.primaryAgent,
                weapon: o.weapon,
                stance: o.stance,
                x: Math.round(o.x + (rng() - 0.5) * 18),
                y: Math.round(o.y + (rng() - 0.5) * 18),
                aimAngleDeg: Math.round(o.aimAngleDeg + (rng() - 0.5) * 10),
                sightlineLen: o.sightlineLen,
                callout: o.callout,
                gotFirstBlood: rng() < o.fbProb,
                survived: rng() < o.surviveProb,
                roundWon: rng() < 0.61
              });
            }
          }
        }
      }
    }
  }

  return { utilityEvents, operatorEvents, roundsByTeamMapSide };
}

export const SAMPLE_GRID_JSON = JSON.stringify(
  {
    format: "grid-valorant-series-state-v2",
    seriesId: "2749182",
    tournament: "VCT Americas 2026 Stage 1",
    teamName: "KRÜ Esports (GRID Live Import)",
    map: "ascent",
    patch: "10.05",
    totalRoundsPerSide: 24,
    events: [
      { type: "player-used-ability", round: 1, side: "defense", timestampSec: 6, player: "keznit", agent: "Cypher", ability: "Trapwire", callout: "B Main", x: 198, y: 465, roundWon: true },
      { type: "player-used-ability", round: 2, side: "defense", timestampSec: 7, player: "keznit", agent: "Cypher", ability: "Trapwire", callout: "B Main", x: 192, y: 472, roundWon: true },
      { type: "player-used-ability", round: 3, side: "defense", timestampSec: 5, player: "keznit", agent: "Cypher", ability: "Trapwire", callout: "B Main", x: 204, y: 460, roundWon: false },
      { type: "player-used-ability", round: 4, side: "defense", timestampSec: 9, player: "Melser", agent: "Omen", ability: "Dark Cover", callout: "A Main", x: 812, y: 506, roundWon: true },
      { type: "player-used-ability", round: 5, side: "defense", timestampSec: 11, player: "Melser", agent: "Omen", ability: "Dark Cover", callout: "A Main", x: 818, y: 498, roundWon: true },
      { type: "player-used-ability", round: 6, side: "defense", timestampSec: 8, player: "Shyy", agent: "Sova", ability: "Recon Bolt", callout: "Mid Top", x: 488, y: 568, roundWon: true },
      { type: "player-purchased-item", round: 3, side: "defense", timestampSec: 7, player: "keznit", agent: "Jett", weapon: "Operator", stance: "aggressive", callout: "A Main", x: 808, y: 405, aimAngleDeg: 88, gotFirstBlood: true, survived: true, roundWon: true },
      { type: "player-purchased-item", round: 5, side: "defense", timestampSec: 9, player: "keznit", agent: "Jett", weapon: "Operator", stance: "aggressive", callout: "A Main", x: 802, y: 398, aimAngleDeg: 90, gotFirstBlood: true, survived: true, roundWon: true },
      { type: "player-purchased-item", round: 7, side: "defense", timestampSec: 11, player: "keznit", agent: "Jett", weapon: "Operator", stance: "aggressive", callout: "Mid Catwalk", x: 585, y: 356, aimAngleDeg: 110, gotFirstBlood: false, survived: true, roundWon: true },
      { type: "player-purchased-item", round: 9, side: "defense", timestampSec: 26, player: "adverso", agent: "Cypher", weapon: "Operator", stance: "passive", callout: "B Market", x: 368, y: 282, aimAngleDeg: 142, gotFirstBlood: true, survived: true, roundWon: true }
    ]
  },
  null,
  2
);
