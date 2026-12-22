import { useEffect, useMemo, useState } from "react";
import {
  Crosshair,
  Database,
  Download,
  Flame,
  Layers,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  Target,
  Check
} from "lucide-react";
import { TACTICAL_MAPS } from "./data/maps";
import { buildTelemetryStore, TEAMS } from "./data/telemetryDataset";
import {
  computeOperatorProfile,
  computeUtilityClusters,
  exportCoachBriefMarkdown,
  filterOperatorEvents,
  filterUtilityEvents,
  generateCoachInsights
} from "./engine/analytics";
import { TacticalMapCanvas } from "./components/TacticalMapCanvas";
import { OperatorPanel } from "./components/OperatorPanel";
import { GridImportModal } from "./components/GridImportModal";
import type {
  AntiStratPlay,
  GridImportResult,
  MapId,
  OperatorEvent,
  ScoutingFilters,
  Side,
  TeamProfile,
  TimeWindow,
  UtilityCategory,
  UtilityEvent,
  ViewMode
} from "./types/telemetry";

const INITIAL_STORE = buildTelemetryStore();

export default function App() {
  const [teams, setTeams] = useState<TeamProfile[]>(TEAMS);
  const [utilityEvents, setUtilityEvents] = useState<UtilityEvent[]>(INITIAL_STORE.utilityEvents);
  const [operatorEvents, setOperatorEvents] = useState<OperatorEvent[]>(INITIAL_STORE.operatorEvents);
  const [roundsMap, setRoundsMap] = useState<Record<string, number>>(INITIAL_STORE.roundsByTeamMapSide);

  const [viewMode, setViewMode] = useState<ViewMode>("utility");
  const [filters, setFilters] = useState<ScoutingFilters>({
    teamId: "sentinels",
    map: "ascent",
    side: "defense",
    timeWindow: "all",
    category: "all",
    weapon: "all",
    patch: "all",
    agent: "all"
  });

  const [selectedClusterId, setSelectedClusterId] = useState<string | null>(null);
  const [selectedOpZoneId, setSelectedOpZoneId] = useState<string | null>(null);
  const [activeAntiStrat, setActiveAntiStrat] = useState<AntiStratPlay | null>(null);
  const [importOpen, setImportOpen] = useState(false);
  const [copiedBrief, setCopiedBrief] = useState(false);

  // Live Round Replay Scrubber
  const [isPlaying, setIsPlaying] = useState(false);
  const [replayTimeSec, setReplayTimeSec] = useState<number | null>(null);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setReplayTimeSec(prev => {
        const next = (prev ?? 0) + 2;
        if (next > 100) {
          setIsPlaying(false);
          return 100;
        }
        return next;
      });
    }, 180);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const activeTeam = useMemo(
    () => teams.find(t => t.id === filters.teamId) ?? teams[0],
    [teams, filters.teamId]
  );

  const isSelfScout = Boolean(activeTeam.isCloud9) || viewMode === "selfscout";
  const effectiveTeamId = viewMode === "selfscout" ? "cloud9" : filters.teamId;
  const effectiveTeam = useMemo(
    () => teams.find(t => t.id === effectiveTeamId) ?? activeTeam,
    [teams, effectiveTeamId, activeTeam]
  );

  const effectiveFilters = useMemo(
    () => ({ ...filters, teamId: effectiveTeamId }),
    [filters, effectiveTeamId]
  );

  const mapDef = TACTICAL_MAPS[filters.map];
  const totalRounds = roundsMap[`${effectiveTeamId}:${filters.map}:${filters.side}`] ?? 64;

  const filteredUtility = useMemo(
    () => filterUtilityEvents(utilityEvents, effectiveFilters),
    [utilityEvents, effectiveFilters]
  );

  const filteredOperator = useMemo(
    () => filterOperatorEvents(operatorEvents, effectiveFilters),
    [operatorEvents, effectiveFilters]
  );

  const clusters = useMemo(
    () => computeUtilityClusters(filteredUtility, totalRounds, isSelfScout),
    [filteredUtility, totalRounds, isSelfScout]
  );

  const opProfile = useMemo(
    () => computeOperatorProfile(filteredOperator, totalRounds, isSelfScout),
    [filteredOperator, totalRounds, isSelfScout]
  );

  const insights = useMemo(
    () =>
      generateCoachInsights(
        effectiveTeam.name,
        mapDef.name,
        filters.side,
        clusters,
        opProfile,
        isSelfScout
      ),
    [effectiveTeam.name, mapDef.name, filters.side, clusters, opProfile, isSelfScout]
  );

  // Auto-select top Anti-Strat on load or mode switch so coaches immediately see the counter-play
  useEffect(() => {
    if (!activeAntiStrat && insights.length > 0) {
      setActiveAntiStrat(insights[0].antiStrat);
      setSelectedClusterId(insights[0].clusterId ?? null);
      setSelectedOpZoneId(insights[0].opZoneId ?? null);
    }
  }, [viewMode, activeAntiStrat, insights]);

  const handleModeChange = (mode: ViewMode) => {
    setViewMode(mode);
    if (mode === "selfscout") {
      setFilters(f => ({ ...f, teamId: "cloud9" }));
    } else if (filters.teamId === "cloud9") {
      setFilters(f => ({ ...f, teamId: "sentinels" }));
    }
    if (mode !== "antistrat") {
      setActiveAntiStrat(null);
      setSelectedClusterId(null);
      setSelectedOpZoneId(null);
    }
  };

  const handleGridImport = (res: GridImportResult) => {
    const customTeam: TeamProfile = {
      id: res.teamId,
      name: res.teamName,
      shortName: "GRID",
      league: "VCT Americas",
      accentColor: "#10B981",
      matchesAnalyzed: 1,
      roster: []
    };
    setTeams(prev => [customTeam, ...prev.filter(t => t.id !== res.teamId)]);
    setUtilityEvents(prev => [...res.utilityEvents, ...prev.filter(e => e.teamId !== res.teamId)]);
    setOperatorEvents(prev => [...res.operatorEvents, ...prev.filter(e => e.teamId !== res.teamId)]);
    setRoundsMap(prev => ({
      ...prev,
      [`${res.teamId}:${res.map}:defense`]: res.roundsDetected,
      [`${res.teamId}:${res.map}:attack`]: res.roundsDetected
    }));
    setViewMode("utility");
    setFilters(f => ({ ...f, teamId: res.teamId, map: res.map, side: "defense", timeWindow: "all", category: "all" }));
  };

  const handleExportBrief = async () => {
    const md = exportCoachBriefMarkdown(
      effectiveTeam.name,
      mapDef.name,
      filters.side,
      clusters,
      opProfile,
      insights
    );
    try {
      await navigator.clipboard.writeText(md);
    } catch {
      // Fallback download if clipboard unavailable
      const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `STRAT9-${effectiveTeam.shortName}-${mapDef.name}-Brief.md`;
      a.click();
      URL.revokeObjectURL(url);
    }
    setCopiedBrief(true);
    window.setTimeout(() => setCopiedBrief(false), 2400);
  };

  const topCluster = clusters[0];

  return (
    <div className="flex min-h-screen flex-col text-slate-100">
      {/* Compact Broadcast Command Header */}
      <header className="sticky top-0 z-30 border-b border-sky-400/15 bg-[#060A12]/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[#00AEEF] to-sky-600 shadow-lg shadow-sky-500/25">
              <Target className="h-5 w-5 text-slate-950" strokeWidth={2.5} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-display text-base font-bold tracking-tight text-white">STRAT9</span>
                <span className="rounded-md border border-sky-400/30 bg-sky-500/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-sky-300">
                  CLOUD9 × JETBRAINS
                </span>
              </div>
              <p className="text-[11px] text-slate-400">VALORANT &amp; GC Tactical Scouting · Utility &amp; Operator Profiler</p>
            </div>
          </div>

          {/* Primary Mode Switcher */}
          <nav className="flex flex-wrap items-center gap-1 rounded-xl border border-slate-800 bg-slate-900/80 p-1">
            {[
              { id: "utility", label: "Utility Heatmaps", icon: Flame },
              { id: "operator", label: "Operator Profiler", icon: Crosshair },
              { id: "antistrat", label: "C9 Anti-Strats", icon: Sparkles },
              { id: "selfscout", label: "Self-Scout C9", icon: Shield }
            ].map(tab => {
              const Icon = tab.icon;
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleModeChange(tab.id as ViewMode)}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? "bg-[#00AEEF] text-slate-950 shadow-sm shadow-sky-400/30"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setImportOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-sky-400/30 bg-sky-500/10 px-3 py-1.5 text-xs font-semibold text-sky-200 transition hover:bg-sky-500/20"
            >
              <Database className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Import GRID</span>
            </button>
            <button
              type="button"
              onClick={handleExportBrief}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-semibold text-slate-100 transition hover:border-sky-400/50"
            >
              {copiedBrief ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Download className="h-3.5 w-3.5" />}
              <span className="hidden sm:inline">{copiedBrief ? "Brief Copied" : "Coach Brief"}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 px-4 py-4 sm:px-6">
        {/* Glanceable Tactical Filter Bar */}
        <section className="tactical-panel flex flex-wrap items-center justify-between gap-3 rounded-xl px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Team Selector */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Team</span>
              <select
                aria-label="Select team"
                value={effectiveTeamId}
                onChange={e => {
                  const val = e.target.value;
                  setFilters(f => ({ ...f, teamId: val }));
                  if (val === "cloud9") setViewMode("selfscout");
                  else if (viewMode === "selfscout") setViewMode("utility");
                  setActiveAntiStrat(null);
                }}
                className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-semibold text-white focus:border-sky-400 focus:outline-none"
              >
                {teams.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.league})
                  </option>
                ))}
              </select>
            </div>

            {/* Map Selector Pills */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/70 p-0.5">
              {(["ascent", "haven", "split", "bind"] as MapId[]).map(m => (
                <button
                  key={m}
                  type="button"
                  onClick={() => {
                    setFilters(f => ({ ...f, map: m }));
                    setActiveAntiStrat(null);
                    setSelectedClusterId(null);
                    setSelectedOpZoneId(null);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition ${
                    filters.map === m
                      ? "bg-sky-500/20 text-sky-300 ring-1 ring-sky-400/40"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>

            {/* Side Toggle */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/70 p-0.5">
              {(["defense", "attack"] as Side[]).map(s => (
                <button
                  key={s}
                  type="button"
                  onClick={() => {
                    setFilters(f => ({ ...f, side: s }));
                    setActiveAntiStrat(null);
                  }}
                  className={`rounded-md px-2.5 py-1 text-xs font-semibold capitalize transition ${
                    filters.side === s
                      ? s === "defense"
                        ? "bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/40"
                        : "bg-rose-500/20 text-rose-300 ring-1 ring-rose-400/40"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            {/* Time Window */}
            <div className="flex items-center gap-1 rounded-lg border border-slate-800 bg-slate-950/70 p-0.5">
              {[
                { id: "all", label: "Full Rd" },
                { id: "early", label: "0–20s" },
                { id: "mid", label: "20–45s" },
                { id: "late", label: "45s+" }
              ].map(tw => (
                <button
                  key={tw.id}
                  type="button"
                  onClick={() => setFilters(f => ({ ...f, timeWindow: tw.id as TimeWindow }))}
                  className={`font-mono-num rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                    filters.timeWindow === tw.id
                      ? "bg-slate-700 text-white"
                      : "text-slate-400 hover:text-slate-200"
                  }`}
                >
                  {tw.label}
                </button>
              ))}
            </div>
          </div>

          {/* Secondary Filters */}
          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Filter utility category"
              value={filters.category}
              onChange={e => setFilters(f => ({ ...f, category: e.target.value as UtilityCategory | "all" }))}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 focus:border-sky-400 focus:outline-none"
            >
              <option value="all">All Utility</option>
              <option value="placeable">Placeable (Trips / Bots)</option>
              <option value="smoke">Smokes</option>
              <option value="recon">Recon / Info</option>
              <option value="flash">Flashes</option>
            </select>

            <select
              aria-label="Filter weapon"
              value={filters.weapon}
              onChange={e => setFilters(f => ({ ...f, weapon: e.target.value as "all" | "Operator" | "Odin" }))}
              className="rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 focus:border-sky-400 focus:outline-none"
            >
              <option value="all">Operator + Odin</option>
              <option value="Operator">Operator Only</option>
              <option value="Odin">Odin Only</option>
            </select>

            <select
              aria-label="Filter patch"
              value={filters.patch}
              onChange={e => setFilters(f => ({ ...f, patch: e.target.value }))}
              className="font-mono-num rounded-lg border border-slate-700 bg-slate-900 px-2.5 py-1.5 text-xs font-medium text-slate-200 focus:border-sky-400 focus:outline-none"
            >
              <option value="all">Patches 10.04–10.05</option>
              <option value="10.05">Patch 10.05</option>
              <option value="10.04">Patch 10.04</option>
            </select>
          </div>
        </section>

        {/* Main 2-Column Broadcast Desk */}
        <section className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          {/* LEFT: Hero Interactive Tactical Map Canvas (7 cols) */}
          <div className="tactical-panel flex flex-col gap-3 rounded-2xl p-4 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-base font-bold text-white sm:text-lg">
                    {effectiveTeam.name} — {mapDef.name} ({filters.side === "defense" ? "Defense" : "Attack"})
                  </h1>
                  {isSelfScout && (
                    <span className="rounded-full border border-sky-400/40 bg-sky-500/15 px-2 py-0.5 text-[10px] font-bold text-sky-300">
                      SELF-SCOUT MODE
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-400">
                  {mapDef.subtitle} · Click any heatmap pin or Operator cone to overlay Cloud9&apos;s counter-strat.
                </p>
              </div>

              {/* Compact Visual Legend */}
              <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Placeable
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#00AEEF]" /> Smoke
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-purple-400" /> Recon
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-[#FF4655]" /> Aggro Op
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> C9 Counter
                </span>
              </div>
            </div>

            {/* Tactical Map Canvas */}
            <TacticalMapCanvas
              mapDef={mapDef}
              viewMode={viewMode}
              clusters={clusters}
              rawUtilityEvents={filteredUtility}
              operatorZones={opProfile.zones}
              activeAntiStrat={activeAntiStrat}
              selectedClusterId={selectedClusterId}
              selectedOpZoneId={selectedOpZoneId}
              replayTimeSec={replayTimeSec}
              onSelectCluster={c => {
                setSelectedClusterId(c.id);
                setSelectedOpZoneId(null);
                setActiveAntiStrat(c.antiStrat);
              }}
              onSelectOpZone={z => {
                setSelectedOpZoneId(z.id);
                setSelectedClusterId(null);
                setActiveAntiStrat(z.antiStrat);
              }}
            />

            {/* Live Round Replay Scrubber */}
            <div className="flex flex-wrap items-center gap-3 rounded-xl border border-slate-800 bg-slate-950/75 px-3.5 py-2.5">
              <button
                type="button"
                onClick={() => {
                  if (isPlaying) {
                    setIsPlaying(false);
                  } else {
                    if (replayTimeSec === null || replayTimeSec >= 100) setReplayTimeSec(0);
                    setIsPlaying(true);
                  }
                }}
                className="inline-flex items-center gap-1.5 rounded-lg bg-sky-500/20 px-3 py-1.5 text-xs font-bold text-sky-300 ring-1 ring-sky-400/40 transition hover:bg-sky-500/30"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {isPlaying ? "Pause" : "Replay Round"}
              </button>

              <input
                type="range"
                min={0}
                max={100}
                value={replayTimeSec ?? 100}
                onChange={e => {
                  setIsPlaying(false);
                  setReplayTimeSec(Number(e.target.value));
                }}
                aria-label="Round timeline scrubber"
                className="h-1.5 flex-1 cursor-pointer accent-[#00AEEF]"
              />

              <span className="font-mono-num w-20 text-right text-xs font-semibold text-sky-300">
                {replayTimeSec === null ? "ALL (0–100s)" : `0:${String(replayTimeSec).padStart(2, "0")}s`}
              </span>

              {replayTimeSec !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setReplayTimeSec(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-[11px] text-slate-300 hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" /> Reset
                </button>
              )}
            </div>

            {/* Active Anti-Strat Execution Banner */}
            {activeAntiStrat && (
              <div className="rounded-xl border border-emerald-400/35 bg-gradient-to-r from-emerald-950/75 via-slate-900/90 to-sky-950/60 p-3.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-emerald-400" />
                    <span className="text-sm font-bold text-white">{activeAntiStrat.title}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono-num rounded-md bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold text-emerald-300">
                      +{activeAntiStrat.expectedWinLiftPct}% EST. WIN LIFT
                    </span>
                    <span className="font-mono-num rounded-md bg-slate-800 px-2 py-0.5 text-[11px] text-sky-300">
                      WINDOW {activeAntiStrat.timingSec}
                    </span>
                  </div>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-200">{activeAntiStrat.summary}</p>
                <p className="mt-1 text-xs font-medium text-emerald-300">
                  C9 Execution ({activeAntiStrat.c9Agent} · {activeAntiStrat.c9Ability}): {activeAntiStrat.executionStep}
                </p>
              </div>
            )}
          </div>

          {/* RIGHT: Tactical Intelligence Rail (5 cols) */}
          <div className="flex flex-col gap-4 lg:col-span-5">
            {/* 3 Glanceable KPI Evidence Cards */}
            <div className="grid grid-cols-3 gap-2.5">
              <div className="tactical-panel rounded-xl p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Sample Size</div>
                <div className="font-mono-num mt-1 text-xl font-bold text-white">{totalRounds} RDS</div>
                <div className="text-[11px] text-sky-300">{effectiveTeam.matchesAnalyzed} VCT Series</div>
              </div>
              <div className="tactical-panel rounded-xl p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Top Tendency</div>
                <div className="font-mono-num mt-1 text-xl font-bold text-amber-300">
                  {topCluster ? `${topCluster.frequencyPct}%` : "—"}
                </div>
                <div className="truncate text-[11px] text-slate-300">
                  {topCluster ? `${topCluster.callout} ${topCluster.ability}` : "No events"}
                </div>
              </div>
              <div className="tactical-panel rounded-xl p-3">
                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Op Buy Rate</div>
                <div className="font-mono-num mt-1 text-xl font-bold text-rose-400">{opProfile.buyRatePct}%</div>
                <div className="text-[11px] text-slate-300">{opProfile.earlyHoldPct}% held 0–20s</div>
              </div>
            </div>

            {/* Actionable Coach Insights (Evidence-First, Visual) */}
            <div className="tactical-panel rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#00AEEF]" />
                  <h2 className="text-sm font-bold text-white">
                    {isSelfScout ? "Cloud9 Predictability Alerts" : "Data-Backed Tactical Insights"}
                  </h2>
                </div>
                <span className="text-[11px] text-slate-400">Click to map counter-play</span>
              </div>

              <div className="mt-3 space-y-2.5">
                {insights.map(ins => {
                  const isFocused =
                    (ins.clusterId && ins.clusterId === selectedClusterId) ||
                    (ins.opZoneId && ins.opZoneId === selectedOpZoneId);
                  return (
                    <button
                      key={ins.id}
                      type="button"
                      onClick={() => {
                        setSelectedClusterId(ins.clusterId ?? null);
                        setSelectedOpZoneId(ins.opZoneId ?? null);
                        setActiveAntiStrat(ins.antiStrat);
                      }}
                      className={`tactical-panel-hover w-full rounded-xl border p-3 text-left transition ${
                        isFocused
                          ? "border-emerald-400/60 bg-emerald-950/30"
                          : "border-slate-800 bg-slate-950/60"
                      }`}
                    >
                      <div className="flex flex-wrap items-center justify-between gap-1.5">
                        <span
                          className={`rounded px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            ins.kind === "operator"
                              ? "bg-rose-500/20 text-rose-300"
                              : ins.kind === "selfscout"
                              ? "bg-sky-500/20 text-sky-300"
                              : "bg-amber-500/20 text-amber-300"
                          }`}
                        >
                          {ins.kind === "operator" ? "Operator Intel" : ins.kind === "selfscout" ? "C9 Self-Scout" : "Utility Pattern"}
                        </span>
                        <span className="font-mono-num text-[11px] font-semibold text-sky-300">
                          {ins.evidenceBadge}
                        </span>
                      </div>
                      <p className="mt-1.5 text-xs font-semibold leading-snug text-white">{ins.headline}</p>
                      <p className="mt-1 text-[11px] text-slate-400">{ins.detail}</p>
                      <div className="mt-2 flex items-center justify-between text-[11px] font-semibold text-emerald-400">
                        <span>Counter: {ins.antiStrat.title}</span>
                        <span>+{ins.antiStrat.expectedWinLiftPct}% WR →</span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Operator Tendency & Carrier Shift Panel */}
            <OperatorPanel summary={opProfile} teamName={effectiveTeam.shortName} />
          </div>
        </section>
      </main>

      {/* Clean Broadcast Footer with Attribution */}
      <footer className="mt-6 border-t border-slate-800/80 bg-[#05080F]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-slate-400 sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display font-bold text-slate-200">STRAT9</span>
            <span>·</span>
            <span>Cloud9 × JetBrains Hackathon 2026 (Category 1: VALORANT Tactical Scouting)</span>
            <span>·</span>
            <span>Built with JetBrains WebStorm &amp; Junie · GRID Schema Ready</span>
          </div>
          <div>
            Designed, developed &amp; built by{" "}
            <a
              href="https://saddammalik.com"
              target="_blank"
              rel="noreferrer"
              className="font-semibold text-[#00AEEF] underline-offset-4 hover:underline"
            >
              Saddam Malik
            </a>
          </div>
        </div>
      </footer>

      <GridImportModal
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={handleGridImport}
      />
    </div>
  );
}
