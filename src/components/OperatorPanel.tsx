import React from "react";
import { Crosshair, ArrowRightLeft } from "lucide-react";
import type { OperatorSummary } from "../types/telemetry";

interface OperatorPanelProps {
  summary: OperatorSummary;
  teamName: string;
}

export const OperatorPanel: React.FC<OperatorPanelProps> = ({ summary, teamName }) => {
  return (
    <div className="tactical-panel p-3 sm:p-4">
      <div className="flex items-center justify-between gap-2 px-1">
        <div className="flex items-center gap-2">
          <Crosshair className="h-4 w-4 text-[#FF4655]" />
          <h3 className="font-display text-[20px] font-extrabold uppercase tracking-[0.04em] text-white">Operator &amp; Sniper Profiler</h3>
        </div>
        <span className="font-mono-num chamfer-sm border border-[#FF4655]/35 bg-[#FF4655]/10 px-2 py-[3px] text-[11px] font-semibold text-[#FF8A94]">
          {summary.weaponRounds}/{summary.totalRounds} RDS · {summary.buyRatePct}%
        </span>
      </div>

      {/* Stance split */}
      <div className="mt-3 px-1">
        <div className="flex items-center justify-between font-display text-[13px] font-bold uppercase tracking-[0.08em]">
          <span className="text-[#FF6B77]">Aggressive {summary.aggressivePct}%</span>
          <span className="text-[#7FD3FF]">Passive Pixel {summary.passivePct}%</span>
        </div>
        <div className="mt-1.5 flex h-2 w-full gap-[3px] overflow-hidden">
          <div
            style={{ width: summary.aggressivePct + "%" }}
            className="bg-[linear-gradient(90deg,#C9263A,#FF4655)] transition-all duration-300 [clip-path:polygon(4px_0,100%_0,calc(100%-4px)_100%,0_100%)]"
          />
          <div
            style={{ width: summary.passivePct + "%" }}
            className="bg-[linear-gradient(90deg,#0090D6,#00AEFF)] transition-all duration-300 [clip-path:polygon(4px_0,100%_0,calc(100%-4px)_100%,0_100%)]"
          />
        </div>
      </div>

      <div className="mt-3 grid grid-cols-2 gap-2">
        <div className="stat-bug p-2.5" style={{ ["--accent" as string]: "#FF4655" }}>
          <div className="micro-label">Early Hold · 0–20s</div>
          <div className="font-mono-num mt-1 text-[24px] font-bold leading-none text-white">{summary.earlyHoldPct}%</div>
          <div className="mt-1 text-[10.5px] text-[#FF8A94]">Opening duel pressure</div>
        </div>
        <div className="stat-bug p-2.5" style={{ ["--accent" as string]: "#00AEFF" }}>
          <div className="micro-label">Mid Hold · 20–40s</div>
          <div className="font-mono-num mt-1 text-[24px] font-bold leading-none text-white">{summary.midHoldPct}%</div>
          <div className="mt-1 text-[10.5px] text-[#7FD3FF]">Re-peek / rotate anchor</div>
        </div>
      </div>

      <div className="chamfer-sm mt-3 flex items-start gap-2 border border-[#F5B041]/25 bg-[#F5B041]/[0.06] p-2.5">
        <ArrowRightLeft className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#F5B041]" />
        <p className="text-[11.5px] leading-relaxed text-[#F3E2C4]">
          <span className="font-semibold text-[#F5B041]">Carrier Shift ({teamName}):</span> {summary.carrierShiftNote}
        </p>
      </div>

      {summary.carriers.length > 0 && (
        <div className="mt-3 space-y-1.5">
          {summary.carriers.map((c, idx) => (
            <div key={c.player + "-" + c.agent} className="chamfer-sm border border-white/[0.06] bg-black/30 px-2.5 py-2">
              <div className="flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono-num text-[10px] text-[#5E6B80]">#{idx + 1}</span>
                  <span className="font-semibold text-white">{c.player}</span>
                  <span className="chamfer-sm bg-white/[0.06] px-1.5 py-[1px] font-display text-[11px] font-bold uppercase tracking-[0.08em] text-[#C9D3E0]">{c.agent}</span>
                </div>
                <div className="font-mono-num flex items-center gap-3 text-[11px]">
                  <span className="text-[#7FD3FF]">{c.sharePct}%</span>
                  <span className="text-[#10E59B]">{c.firstBloodPct}% FB</span>
                  <span className="text-[#8E9BB0]">{c.survivalPct}% surv</span>
                </div>
              </div>
              <div className="mt-1.5 h-[3px] w-full bg-white/[0.05]">
                <div className="h-full bg-[linear-gradient(90deg,#00AEFF,#7FD3FF)]" style={{ width: c.sharePct + "%" }} />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
