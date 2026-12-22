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

  const resetSelection = () => {
    setActiveAntiStrat(null);
    setSelectedClusterId(null);
    setSelectedOpZoneId(null);
  };

  const modes: { id: ViewMode; label: string; short: string; icon: typeof Flame }[] = [
    { id: "utility", label: "Utility Heatmaps", short: "Utility", icon: Flame },
    { id: "operator", label: "Operator Profiler", short: "Operator", icon: Crosshair },
    { id: "antistrat", label: "C9 Anti-Strats", short: "Anti-Strat", icon: Sparkles },
    { id: "selfscout", label: "Self-Scout C9", short: "Self-Scout", icon: Shield }
  ];

  const kpiAccent = ["#00AEFF", "#F5B041", "#FF4655"];

  return (
    <div className="flex min-h-screen flex-col text-slate-100">
      {/* Broadcast header */}
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#07090E]/85 backdrop-blur-xl">
        <div className="mx-auto flex max-w-[1480px] items-center justify-between gap-2 px-3 py-2.5 sm:gap-3 sm:px-6">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div className="chamfer-sm relative flex h-10 w-10 shrink-0 items-center justify-center bg-gradient-to-br from-[#3CC4FF] via-[#00AEFF] to-[#0077B6] shadow-[0_0_26px_-6px_rgba(0,174,255,0.85)]">
              <Target className="h-5 w-5 text-[#041018]" strokeWidth={2.6} />
            </div>
            <div className="leading-none">
              <div className="flex items-center gap-2">
                <span className="font-display text-[26px] font-extrabold tracking-[0.04em] text-white">STRAT<span className="text-[#00AEFF]">9</span></span>
                <span className="chamfer-sm hidden border border-[#00AEFF]/35 bg-[#00AEFF]/10 px-2 py-[3px] font-display text-[11px] font-bold tracking-[0.16em] text-[#7FD3FF] sm:inline-block">
                  CLOUD9 × JETBRAINS
                </span>
              </div>
              <p className="mt-0.5 whitespace-nowrap font-display text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[#7F8CA1] sm:text-[12px] sm:tracking-[0.14em]">
                VALORANT &amp; Game Changers · Tactical Scouting Desk
              </p>
            </div>
          </div>

          {/* Mode switcher (desktop) */}
          <nav className="chamfer-sm hidden items-center gap-1 border border-white/[0.06] bg-[#05070B]/80 p-1 lg:flex">
            {modes.map(m => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  type="button"
                  data-active={viewMode === m.id}
                  data-mode={m.id}
                  onClick={() => handleModeChange(m.id)}
                  className="mode-btn"
                >
                  <Icon className="h-4 w-4" />
                  {m.label}
                </button>
              );
            })}
          </nav>

          <div className="flex shrink-0 items-center gap-2">
            <button type="button" onClick={() => setImportOpen(true)} className="ghost-btn" aria-label="Import GRID telemetry">
              <Database className="h-4 w-4 text-[#00AEFF]" />
              <span className="hidden sm:inline">Import GRID</span>
            </button>
            <button type="button" onClick={handleExportBrief} className="ghost-btn primary" aria-label="Export coach brief">
              {copiedBrief ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
              <span className="hidden sm:inline">{copiedBrief ? "Brief Copied" : "Coach Brief"}</span>
            </button>
          </div>
        </div>

        {/* Mode switcher (tablet / mobile) */}
        <div className="mx-auto grid max-w-[1480px] grid-cols-4 gap-1 px-3 pb-2.5 lg:hidden">
          {modes.map(m => {
            const Icon = m.icon;
            return (
              <button
                key={m.id}
                type="button"
                data-active={viewMode === m.id}
                data-mode={m.id}
                onClick={() => handleModeChange(m.id)}
                className="mode-btn justify-center !px-1"
              >
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">{m.short}</span>
                <span className="hidden sm:inline">{m.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1480px] flex-1 flex-col gap-3 px-3 py-3 sm:px-6 sm:py-4">
        {/* Unified broadcast filter bar */}
        <section className="broadcast-bar flex flex-wrap items-center gap-x-4 gap-y-2.5 px-3 py-2.5 sm:px-4">
          {/* Team */}
          <div className="flex w-full items-center gap-2 sm:w-auto">
            <span
              className="chamfer-sm flex h-7 min-w-[42px] items-center justify-center px-1.5 font-display text-[13px] font-extrabold tracking-[0.08em] text-[#041018]"
              style={{ background: effectiveTeam.accentColor }}
            >
              {effectiveTeam.shortName}
            </span>
            <select
              aria-label="Select team"
              value={effectiveTeamId}
              onChange={e => {
                const val = e.target.value;
                setFilters(f => ({ ...f, teamId: val }));
                if (val === "cloud9") setViewMode("selfscout");
                else if (viewMode === "selfscout") setViewMode("utility");
                resetSelection();
              }}
              className="select-chip min-w-0 flex-1 sm:flex-none"
            >
              {teams.map(t => (
                <option key={t.id} value={t.id}>
                  {t.name} · {t.league}
                </option>
              ))}
            </select>
          </div>

          <span className="hidden h-6 w-px bg-white/[0.08] sm:block" />

          {/* Map */}
          <div className="seg">
            {(["ascent", "haven", "split", "bind"] as MapId[]).map(m => (
              <button
                key={m}
                type="button"
                data-active={filters.map === m}
                onClick={() => {
                  setFilters(f => ({ ...f, map: m }));
                  resetSelection();
                }}
                className="seg-btn"
              >
                {m}
              </button>
            ))}
          </div>

          {/* Side */}
          <div className="seg">
            {(["defense", "attack"] as Side[]).map(sd => (
              <button
                key={sd}
                type="button"
                data-active={filters.side === sd}
                data-tone={sd === "defense" ? "def" : "atk"}
                onClick={() => {
                  setFilters(f => ({ ...f, side: sd }));
                  resetSelection();
                }}
                className="seg-btn"
              >
                {sd === "defense" ? "Defense" : "Attack"}
              </button>
            ))}
          </div>

          {/* Time window */}
          <div className="seg">
            {[
              { id: "all", label: "Full Round" },
              { id: "early", label: "0–20s" },
              { id: "mid", label: "20–45s" },
              { id: "late", label: "45s+" }
            ].map(tw => (
              <button
                key={tw.id}
                type="button"
                data-active={filters.timeWindow === tw.id}
                data-tone="neutral"
                onClick={() => setFilters(f => ({ ...f, timeWindow: tw.id as TimeWindow }))}
                className="seg-btn font-mono-num"
              >
                {tw.label}
              </button>
            ))}
          </div>

          {/* Secondary filters */}
          <div className="flex flex-wrap items-center gap-1.5 sm:ml-auto">
            <select
              aria-label="Filter utility category"
              value={filters.category}
              onChange={e => setFilters(f => ({ ...f, category: e.target.value as UtilityCategory | "all" }))}
              className="select-chip"
            >
              <option value="all">All Utility</option>
              <option value="placeable">Placeable</option>
              <option value="smoke">Smokes</option>
              <option value="recon">Recon</option>
              <option value="flash">Flashes</option>
            </select>
            <select
              aria-label="Filter weapon"
              value={filters.weapon}
              onChange={e => setFilters(f => ({ ...f, weapon: e.target.value as "all" | "Operator" | "Odin" }))}
              className="select-chip"
            >
              <option value="all">Op + Odin</option>
              <option value="Operator">Operator</option>
              <option value="Odin">Odin</option>
            </select>
            <select
              aria-label="Filter patch"
              value={filters.patch}
              onChange={e => setFilters(f => ({ ...f, patch: e.target.value }))}
              className="select-chip"
            >
              <option value="all">All Patches</option>
              <option value="10.05">10.05</option>
              <option value="10.04">10.04</option>
            </select>
          </div>
        </section>

        {/* Main desk */}
        <section className="grid grid-cols-1 gap-3 lg:grid-cols-12 lg:gap-4">
          {/* LEFT: Tactical map */}
          <div className="tactical-panel flex flex-col gap-3 p-3 sm:p-4 lg:col-span-7">
            <div className="flex flex-wrap items-end justify-between gap-3 px-1">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <span className="micro-label text-[#00AEFF]">Live Scouting Feed</span>
                  {isSelfScout && (
                    <span className="chamfer-sm border border-[#00AEFF]/40 bg-[#00AEFF]/12 px-2 py-[1px] font-display text-[11px] font-bold tracking-[0.14em] text-[#7FD3FF]">
                      SELF-SCOUT
                    </span>
                  )}
                </div>
                <h1 className="mt-0.5 flex flex-wrap items-baseline gap-x-2 font-display text-[30px] font-extrabold uppercase leading-none tracking-[0.02em] text-white sm:text-[36px]">
                  <span>{effectiveTeam.name}</span>
                  <span className="text-[#3A4658]">/</span>
                  <span className="text-[#00AEFF]">{mapDef.name}</span>
                  <span
                    className={"chamfer-sm px-2 py-[2px] text-[15px] font-bold tracking-[0.12em] " +
                      (filters.side === "defense" ? "bg-[#10E59B]/15 text-[#10E59B]" : "bg-[#FF4655]/15 text-[#FF6B77]")}
                  >
                    {filters.side === "defense" ? "DEFENSE" : "ATTACK"}
                  </span>
                </h1>
                <p className="mt-1 text-[12px] text-[#8E9BB0]">
                  {mapDef.subtitle} · Tap any marker to overlay Cloud9&apos;s counter-play.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-[12px] font-semibold uppercase tracking-[0.08em] text-[#A7B3C5]">
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rotate-45 bg-[#F5B041]" />Placeable</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rotate-45 bg-[#00AEFF]" />Smoke</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rotate-45 bg-[#A878FF]" />Recon</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rotate-45 bg-[#FF4655]" />Aggro Op</span>
                <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rotate-45 bg-[#10E59B]" />C9 Counter</span>
              </div>
            </div>

            <div className="chamfer relative bg-[#06080C] p-1.5 sm:p-2">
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
            </div>

            {/* Round replay scrubber */}
            <div className="chamfer-sm flex flex-wrap items-center gap-3 border border-white/[0.06] bg-[#05070B]/80 px-3 py-2">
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
                className="ghost-btn"
              >
                {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 text-[#00AEFF]" />}
                {isPlaying ? "Pause" : "Replay Round"}
              </button>

              <div className="flex min-w-[140px] flex-1 items-center gap-2">
                <span className="font-mono-num text-[10px] text-[#5E6B80]">0:00</span>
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
                  className="h-1.5 flex-1 cursor-pointer"
                />
                <span className="font-mono-num text-[10px] text-[#5E6B80]">1:40</span>
              </div>

              <span className="font-mono-num chamfer-sm min-w-[92px] border border-[#00AEFF]/25 bg-[#00AEFF]/8 px-2 py-1 text-center text-[12px] font-bold text-[#7FD3FF]">
                {replayTimeSec === null ? "FULL ROUND" : "0:" + String(replayTimeSec).padStart(2, "0")}
              </span>

              {replayTimeSec !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setReplayTimeSec(null);
                  }}
                  className="ghost-btn !px-2"
                  aria-label="Reset replay"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Active Anti-Strat banner */}
            {activeAntiStrat && (
              <div className="chamfer relative overflow-hidden border border-[#10E59B]/35 bg-[linear-gradient(100deg,rgba(6,42,31,0.92),rgba(9,14,20,0.95)_55%,rgba(0,40,64,0.6))] p-3.5 sm:p-4">
                <div className="absolute inset-y-0 left-0 w-[3px] bg-[#10E59B] shadow-[0_0_18px_#10E59B]" />
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#10E59B]" />
                    <span className="micro-label text-[#10E59B]">Cloud9 Counter-Play</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-mono-num chamfer-sm bg-[#10E59B] px-2 py-[3px] text-[11px] font-bold text-[#03130D]">
                      +{activeAntiStrat.expectedWinLiftPct}% EST. WIN LIFT
                    </span>
                    <span className="font-mono-num chamfer-sm border border-[#00AEFF]/30 bg-[#00AEFF]/10 px-2 py-[3px] text-[11px] font-semibold text-[#7FD3FF]">
                      {activeAntiStrat.timingSec}
                    </span>
                  </div>
                </div>
                <h3 className="mt-1.5 font-display text-[22px] font-extrabold uppercase leading-tight tracking-[0.02em] text-white">
                  {activeAntiStrat.title}
                </h3>
                <p className="mt-1 text-[12.5px] leading-relaxed text-[#C9D3E0]">{activeAntiStrat.summary}</p>
                <p className="mt-1.5 text-[12.5px] font-medium text-[#10E59B]">
                  <span className="font-display text-[13px] font-bold uppercase tracking-[0.08em]">
                    Execute · {activeAntiStrat.c9Agent} · {activeAntiStrat.c9Ability}:
                  </span>{" "}
                  {activeAntiStrat.executionStep}
                </p>
              </div>
            )}
          </div>

          {/* RIGHT: Scouting rail */}
          <div className="flex flex-col gap-3 lg:col-span-5 lg:gap-4">
            {/* Broadcast stat bugs */}
            <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
              {[
                { label: "Sample Size", value: String(totalRounds), unit: "RDS", sub: effectiveTeam.matchesAnalyzed + " VCT Series", accent: kpiAccent[0] },
                { label: "Top Tendency", value: topCluster ? topCluster.frequencyPct + "%" : "—", unit: "", sub: topCluster ? topCluster.callout + " " + topCluster.ability : "No events", accent: kpiAccent[1] },
                { label: "Op Buy Rate", value: opProfile.buyRatePct + "%", unit: "", sub: opProfile.earlyHoldPct + "% held 0–20s", accent: kpiAccent[2] }
              ].map(kpi => (
                <div key={kpi.label} className="stat-bug p-2.5 sm:p-3.5" style={{ ["--accent" as string]: kpi.accent }}>
                  <div className="micro-label truncate">{kpi.label}</div>
                  <div className="mt-1 flex items-baseline gap-1">
                    <span className="font-mono-num text-[24px] font-bold leading-none sm:text-[30px]" style={{ color: kpi.accent }}>
                      {kpi.value}
                    </span>
                    {kpi.unit && <span className="font-display text-[13px] font-bold tracking-[0.1em] text-[#8E9BB0]">{kpi.unit}</span>}
                  </div>
                  <div className="mt-1.5 truncate text-[11px] text-[#A7B3C5]">{kpi.sub}</div>
                </div>
              ))}
            </div>

            {/* Insights */}
            <div className="tactical-panel p-3 sm:p-4">
              <div className="flex items-center justify-between px-1">
                <div className="flex items-center gap-2">
                  <Layers className="h-4 w-4 text-[#00AEFF]" />
                  <h2 className="font-display text-[20px] font-extrabold uppercase tracking-[0.04em] text-white">
                    {isSelfScout ? "Cloud9 Predictability Alerts" : "Data-Backed Tactical Insights"}
                  </h2>
                </div>
                <span className="micro-label hidden sm:inline">{insights.length} reads</span>
              </div>

              <div className="mt-3 space-y-2">
                {insights.map(ins => {
                  const isFocused =
                    (ins.clusterId && ins.clusterId === selectedClusterId) ||
                    (ins.opZoneId && ins.opZoneId === selectedOpZoneId);
                  const tone =
                    ins.kind === "operator"
                      ? { color: "#FF4655", bg: "rgba(255,70,85,0.12)", label: "Operator", Icon: Crosshair }
                      : ins.kind === "selfscout"
                      ? { color: "#00AEFF", bg: "rgba(0,174,255,0.12)", label: "Self-Scout", Icon: Shield }
                      : { color: "#F5B041", bg: "rgba(245,176,65,0.12)", label: "Utility", Icon: Flame };
                  const Icon = tone.Icon;
                  return (
                    <button
                      key={ins.id}
                      type="button"
                      data-active={Boolean(isFocused)}
                      onClick={() => {
                        setSelectedClusterId(ins.clusterId ?? null);
                        setSelectedOpZoneId(ins.opZoneId ?? null);
                        setActiveAntiStrat(ins.antiStrat);
                      }}
                      className="insight-card w-full p-3 text-left"
                    >
                      <div className="flex items-start gap-3">
                        <span
                          className="chamfer-sm mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center"
                          style={{ background: tone.bg, color: tone.color, boxShadow: "inset 0 0 0 1px " + tone.color + "55" }}
                        >
                          <Icon className="h-4 w-4" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <span className="font-display text-[12px] font-bold uppercase tracking-[0.14em]" style={{ color: tone.color }}>
                              {tone.label}
                              {ins.severity === "high" && <span className="ml-1.5 text-[#FF4655]">● High</span>}
                            </span>
                            <span className="font-mono-num chamfer-sm border border-white/[0.08] bg-black/40 px-1.5 py-[2px] text-[10.5px] font-semibold text-[#C9D3E0]">
                              {ins.evidenceBadge}
                            </span>
                          </div>
                          <p className="mt-1 text-[13px] font-semibold leading-snug text-white">{ins.headline}</p>
                          <p className="mt-0.5 text-[11.5px] text-[#8E9BB0]">{ins.detail}</p>
                          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                            <span className="truncate text-[11.5px] text-[#A7B3C5]">
                              <span className="text-[#5E6B80]">Counter · </span>
                              {ins.antiStrat.title}
                            </span>
                            <span className="action-chip">
                              {isFocused ? "✓ Counter On Map" : "Overlay Counter"} (+{ins.antiStrat.expectedWinLiftPct}% WR)
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <OperatorPanel summary={opProfile} teamName={effectiveTeam.shortName} />
          </div>
        </section>
      </main>

      <footer className="mt-4 border-t border-white/[0.06] bg-[#05070A]">
        <div className="mx-auto flex max-w-[1480px] flex-wrap items-center justify-between gap-2 px-3 py-3 text-[12px] text-[#7F8CA1] sm:px-6">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-display text-[15px] font-extrabold tracking-[0.06em] text-slate-200">STRAT<span className="text-[#00AEFF]">9</span></span>
            <span className="text-[#2E3848]">|</span>
            <span>Cloud9 × JetBrains Hackathon 2026 · Category 1: VALORANT Tactical Scouting</span>
            <span className="text-[#2E3848]">|</span>
            <span>Built with JetBrains WebStorm &amp; Junie · GRID Schema Ready</span>
          </div>
          <div>
            Designed, developed &amp; built by{" "}
            <a href="https://saddammalik.com" target="_blank" rel="noreferrer" className="font-semibold text-[#00AEFF] underline-offset-4 hover:underline">
              Saddam Malik
            </a>
          </div>
        </div>
      </footer>

      <GridImportModal open={importOpen} onClose={() => setImportOpen(false)} onImported={handleGridImport} />
    </div>
  );
}
