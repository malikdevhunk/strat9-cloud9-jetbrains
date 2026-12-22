import React from "react";
import { Crosshair, ShieldAlert, ArrowRightLeft } from "lucide-react";
import type { OperatorSummary } from "../types/telemetry";

interface OperatorPanelProps {
  summary: OperatorSummary;
  teamName: string;
}

export const OperatorPanel: React.FC<OperatorPanelProps> = ({ summary, teamName }) => {
  return (
    <div className="tactical-panel rounded-xl p-4">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Crosshair className="h-4 w-4 text-[#FF4655]" />
          <h3 className="text-sm font-bold tracking-tight text-white">Operator &amp; Sniper Tendency Profiler</h3>
        </div>
        <span className="font-mono-num rounded-md border border-rose-500/30 bg-rose-500/10 px-2 py-0.5 text-[11px] font-semibold text-rose-300">
          {summary.weaponRounds}/{summary.totalRounds} RDS ({summary.buyRatePct}%)
        </span>
      </div>

      {/* Stance Split Bar */}
      <div className="mt-3">
        <div className="flex items-center justify-between text-[11px]">
          <span className="font-semibold text-rose-400">Aggressive Forward ({summary.aggressivePct}%)</span>
          <span className="font-semibold text-sky-400">Passive Pixel ({summary.passivePct}%)</span>
        </div>
        <div className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            style={{ width: `${summary.aggressivePct}%` }}
            className="bg-gradient-to-r from-rose-600 to-rose-400 transition-all duration-300"
          />
          <div
            style={{ width: `${summary.passivePct}%` }}
            className="bg-gradient-to-r from-sky-500 to-cyan-300 transition-all duration-300"
          />
        </div>
      </div>

      {/* Timing Window Split */}
      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Early Hold (0–20s)</div>
          <div className="font-mono-num mt-0.5 text-lg font-bold text-white">{summary.earlyHoldPct}%</div>
          <div className="text-[10px] text-rose-300">Opening duel pressure</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-slate-900/70 p-2.5">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Mid Hold (20–40s)</div>
          <div className="font-mono-num mt-0.5 text-lg font-bold text-white">{summary.midHoldPct}%</div>
          <div className="text-[10px] text-sky-300">Re-peek / rotate anchor</div>
        </div>
      </div>

      {/* Carrier Shift Detection */}
      <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-400/20 bg-amber-500/8 p-2.5">
        <ArrowRightLeft className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-400" />
        <p className="text-[11px] leading-relaxed text-amber-100/90">
          <span className="font-semibold text-amber-300">Carrier Shift ({teamName}):</span> {summary.carrierShiftNote}
        </p>
      </div>

      {/* Carrier Rows */}
      {summary.carriers.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {summary.carriers.map(c => (
            <div
              key={`${c.player}-${c.agent}`}
              className="flex items-center justify-between rounded-lg border border-slate-800/90 bg-slate-950/60 px-2.5 py-1.5 text-xs"
            >
              <div className="flex items-center gap-2">
                <ShieldAlert className="h-3.5 w-3.5 text-rose-400" />
                <span className="font-semibold text-white">{c.player}</span>
                <span className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-300">{c.agent}</span>
              </div>
              <div className="font-mono-num flex items-center gap-3 text-[11px]">
                <span className="text-sky-300">{c.sharePct}% share</span>
                <span className="text-emerald-400">{c.firstBloodPct}% FB</span>
                <span className="text-slate-400">{c.survivalPct}% surv</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
