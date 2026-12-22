export type MapId = "ascent" | "haven" | "split" | "bind";
export type Side = "defense" | "attack";
export type UtilityCategory = "placeable" | "smoke" | "recon" | "stall" | "flash";
export type TimeWindow = "all" | "early" | "mid" | "late";
export type ViewMode = "utility" | "operator" | "antistrat" | "selfscout";

export interface Point2D {
  x: number; // 0..1000 normalized map space
  y: number; // 0..1000 normalized map space
}

export interface MapZone {
  id: string;
  label: string;
  shortLabel?: string;
  x: number;
  y: number;
  type: "site" | "choke" | "mid" | "spawn";
}

export interface MapPolygon {
  points: [number, number][];
  kind: "playable" | "site" | "elevated" | "wall";
  label?: string;
}

export interface TacticalMapDef {
  id: MapId;
  name: string;
  subtitle: string;
  gridScaleMeters: number;
  polygons: MapPolygon[];
  zones: MapZone[];
  siteLabels: { label: string; x: number; y: number }[];
}

export interface TeamRosterMember {
  player: string;
  role: "Duelist" | "Sentinel" | "Controller" | "Initiator" | "Flex";
  primaryAgent: string;
}

export interface TeamProfile {
  id: string;
  name: string;
  shortName: string;
  league: "VCT Americas" | "VCT Game Changers";
  isCloud9?: boolean;
  accentColor: string;
  matchesAnalyzed: number;
  roster: TeamRosterMember[];
}

export interface UtilityEvent {
  id: string;
  matchId: string;
  seriesTitle: string;
  patch: string;
  map: MapId;
  round: number;
  side: Side;
  timestampSec: number;
  teamId: string;
  player: string;
  agent: string;
  ability: string;
  category: UtilityCategory;
  x: number;
  y: number;
  radius: number;
  callout: string;
  roundWon: boolean;
}

export interface OperatorEvent {
  id: string;
  matchId: string;
  seriesTitle: string;
  patch: string;
  map: MapId;
  round: number;
  side: Side;
  timestampSec: number;
  teamId: string;
  player: string;
  agent: string;
  weapon: "Operator" | "Odin";
  stance: "aggressive" | "passive";
  x: number;
  y: number;
  aimAngleDeg: number;
  sightlineLen: number;
  callout: string;
  gotFirstBlood: boolean;
  survived: boolean;
  roundWon: boolean;
}

export interface AntiStratPlay {
  id: string;
  title: string;
  c9Agent: string;
  c9Ability: string;
  summary: string;
  executionStep: string;
  expectedWinLiftPct: number;
  counterOrigin: Point2D;
  counterTarget: Point2D;
  timingSec: string;
}

export interface UtilityCluster {
  id: string;
  callout: string;
  ability: string;
  agent: string;
  player: string;
  category: UtilityCategory;
  x: number;
  y: number;
  radius: number;
  count: number;
  totalRounds: number;
  frequencyPct: number;
  avgTimeSec: number;
  earlyPct: number; // % before 20s
  winRatePct: number;
  antiStrat: AntiStratPlay;
}

export interface OperatorZoneStat {
  id: string;
  callout: string;
  player: string;
  agent: string;
  weapon: "Operator" | "Odin";
  stance: "aggressive" | "passive";
  x: number;
  y: number;
  aimAngleDeg: number;
  sightlineLen: number;
  count: number;
  earlyCount: number; // 0-20s
  midCount: number;   // 20-40s
  earlyPct: number;
  midPct: number;
  firstBloodPct: number;
  survivalPct: number;
  antiStrat: AntiStratPlay;
}

export interface OperatorCarrierStat {
  player: string;
  agent: string;
  rounds: number;
  sharePct: number;
  aggressivePct: number;
  firstBloodPct: number;
  survivalPct: number;
}

export interface OperatorSummary {
  totalRounds: number;
  weaponRounds: number;
  buyRatePct: number;
  aggressivePct: number;
  passivePct: number;
  earlyHoldPct: number; // 0-20s
  midHoldPct: number;   // 20-40s
  firstBloodPct: number;
  survivalPct: number;
  carrierShiftNote: string;
  carriers: OperatorCarrierStat[];
  zones: OperatorZoneStat[];
}

export interface CoachInsight {
  id: string;
  kind: "utility" | "operator" | "selfscout";
  severity: "high" | "medium" | "info";
  headline: string;
  evidenceBadge: string;
  detail: string;
  focusPoint: Point2D;
  clusterId?: string;
  opZoneId?: string;
  antiStrat: AntiStratPlay;
}

export interface ScoutingFilters {
  teamId: string;
  map: MapId;
  side: Side;
  timeWindow: TimeWindow;
  category: UtilityCategory | "all";
  weapon: "Operator" | "Odin" | "all";
  patch: string;
  agent: string;
}

export interface GridImportResult {
  teamName: string;
  teamId: string;
  map: MapId;
  utilityEvents: UtilityEvent[];
  operatorEvents: OperatorEvent[];
  roundsDetected: number;
  sourceFormat: "GRID Series State JSON" | "GRID Event Stream JSONL";
}
