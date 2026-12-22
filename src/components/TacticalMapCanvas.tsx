import React, { useEffect, useRef, useState } from "react";
import type {
  AntiStratPlay,
  OperatorZoneStat,
  TacticalMapDef,
  UtilityCategory,
  UtilityCluster,
  UtilityEvent,
  ViewMode
} from "../types/telemetry";

interface TacticalMapCanvasProps {
  mapDef: TacticalMapDef;
  viewMode: ViewMode;
  clusters: UtilityCluster[];
  rawUtilityEvents: UtilityEvent[];
  operatorZones: OperatorZoneStat[];
  activeAntiStrat: AntiStratPlay | null;
  selectedClusterId: string | null;
  selectedOpZoneId: string | null;
  replayTimeSec: number | null;
  onSelectCluster: (cluster: UtilityCluster) => void;
  onSelectOpZone: (zone: OperatorZoneStat) => void;
}

const CATEGORY_COLORS: Record<UtilityCategory, { rgb: string; hex: string; label: string }> = {
  placeable: { rgb: "245, 158, 11", hex: "#F59E0B", label: "Placeable" },
  smoke: { rgb: "0, 174, 239", hex: "#00AEEF", label: "Smoke" },
  recon: { rgb: "168, 85, 247", hex: "#A855F7", label: "Recon" },
  flash: { rgb: "236, 72, 153", hex: "#EC4899", label: "Flash" },
  stall: { rgb: "16, 185, 129", hex: "#10B981", label: "Stall" }
};

interface HoverCard {
  screenX: number;
  screenY: number;
  title: string;
  subtitle: string;
  metric: string;
  accent: string;
}

export const TacticalMapCanvas: React.FC<TacticalMapCanvasProps> = ({
  mapDef,
  viewMode,
  clusters,
  rawUtilityEvents,
  operatorZones,
  activeAntiStrat,
  selectedClusterId,
  selectedOpZoneId,
  replayTimeSec,
  onSelectCluster,
  onSelectOpZone
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [hoverCard, setHoverCard] = useState<HoverCard | null>(null);
  const [canvasSize, setCanvasSize] = useState(640);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const update = () => {
      const w = Math.floor(el.clientWidth);
      setCanvasSize(Math.max(300, Math.min(w, 720)));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = canvasSize;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const scale = size / 1000;
    const sx = (v: number) => v * scale;
    const sy = (v: number) => v * scale;

    let animId = 0;
    let frame = 0;

    const render = () => {
      frame += 1;
      const pulse = 0.5 + 0.5 * Math.sin(frame * 0.06);

      // 1. Tactical dark slate background
      ctx.fillStyle = "#080E18";
      ctx.fillRect(0, 0, size, size);

      // Subtle tactical coordinate grid
      ctx.strokeStyle = "rgba(56, 189, 248, 0.055)";
      ctx.lineWidth = 1;
      const step = 100;
      for (let g = step; g < 1000; g += step) {
        ctx.beginPath();
        ctx.moveTo(sx(g), 0);
        ctx.lineTo(sx(g), size);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, sy(g));
        ctx.lineTo(size, sy(g));
        ctx.stroke();
      }

      // Outer tactical reticle frame
      ctx.strokeStyle = "rgba(0, 174, 239, 0.18)";
      ctx.lineWidth = 1;
      ctx.strokeRect(10, 10, size - 20, size - 20);

      // 2. Architectural Map Polygons
      for (const poly of mapDef.polygons) {
        ctx.beginPath();
        poly.points.forEach(([px, py], i) => {
          if (i === 0) ctx.moveTo(sx(px), sy(py));
          else ctx.lineTo(sx(px), sy(py));
        });
        ctx.closePath();

        if (poly.kind === "playable") {
          ctx.fillStyle = "rgba(22, 34, 54, 0.92)";
          ctx.strokeStyle = "rgba(100, 136, 178, 0.32)";
          ctx.lineWidth = 1.2;
          ctx.fill();
          ctx.stroke();
        } else if (poly.kind === "site") {
          ctx.fillStyle = "rgba(0, 174, 239, 0.11)";
          ctx.strokeStyle = "rgba(0, 174, 239, 0.45)";
          ctx.lineWidth = 1.6;
          ctx.fill();
          ctx.stroke();
        } else if (poly.kind === "elevated") {
          ctx.fillStyle = "rgba(38, 55, 82, 0.85)";
          ctx.strokeStyle = "rgba(148, 163, 184, 0.45)";
          ctx.lineWidth = 1.2;
          ctx.fill();
          ctx.stroke();
        } else if (poly.kind === "wall") {
          ctx.fillStyle = "#0B1220";
          ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
          ctx.lineWidth = 1;
          ctx.fill();
          ctx.stroke();
        }
      }

      // 3. Site watermark labels (A / B / C)
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const sl of mapDef.siteLabels) {
        ctx.font = `700 ${Math.round(30 * scale)}px "Space Grotesk", sans-serif`;
        ctx.fillStyle = "rgba(0, 174, 239, 0.24)";
        ctx.fillText(sl.label, sx(sl.x), sy(sl.y));
      }

      // 4. Callout zone labels
      ctx.font = `600 ${Math.max(9, Math.round(13 * scale))}px "JetBrains Mono", monospace`;
      for (const z of mapDef.zones) {
        ctx.fillStyle =
          z.type === "spawn"
            ? "rgba(148, 163, 184, 0.45)"
            : "rgba(203, 213, 225, 0.52)";
        ctx.fillText(z.label.toUpperCase(), sx(z.x), sy(z.y + 34));
      }

      const showUtility = viewMode === "utility" || viewMode === "antistrat" || viewMode === "selfscout";
      const showOperator = viewMode === "operator" || viewMode === "antistrat" || viewMode === "selfscout";

      // 5. Utility Density Heatmaps
      if (showUtility) {
        const eventsToHeat =
          replayTimeSec !== null
            ? rawUtilityEvents.filter(e => e.timestampSec <= replayTimeSec)
            : rawUtilityEvents;

        for (const ev of eventsToHeat) {
          const cat = CATEGORY_COLORS[ev.category];
          const r = sx(ev.radius * 0.92);
          const grad = ctx.createRadialGradient(sx(ev.x), sy(ev.y), 0, sx(ev.x), sy(ev.y), r);
          const isRecentReplay = replayTimeSec !== null && Math.abs(ev.timestampSec - replayTimeSec) <= 4;
          const alpha = isRecentReplay ? 0.34 : 0.085;
          grad.addColorStop(0, `rgba(${cat.rgb}, ${alpha})`);
          grad.addColorStop(0.6, `rgba(${cat.rgb}, ${alpha * 0.45})`);
          grad.addColorStop(1, `rgba(${cat.rgb}, 0)`);
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(sx(ev.x), sy(ev.y), r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Cluster pins + frequency badges
        for (const c of clusters) {
          const cat = CATEGORY_COLORS[c.category];
          const isSelected = c.id === selectedClusterId;
          const cx = sx(c.x);
          const cy = sy(c.y);
          const pinR = sx(isSelected ? 18 : 13);

          // Outer glow ring
          ctx.beginPath();
          ctx.arc(cx, cy, pinR + (isSelected ? 5 + pulse * 4 : 3), 0, Math.PI * 2);
          ctx.strokeStyle = isSelected ? "#FFFFFF" : `rgba(${cat.rgb}, 0.65)`;
          ctx.lineWidth = isSelected ? 2.2 : 1.4;
          ctx.stroke();

          // Core circle
          ctx.beginPath();
          ctx.arc(cx, cy, pinR, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(${cat.rgb}, 0.92)`;
          ctx.fill();

          // Percentage inside/above pin
          ctx.font = `700 ${Math.max(9, Math.round(13 * scale))}px "JetBrains Mono", monospace`;
          ctx.fillStyle = "#060A12";
          ctx.fillText(`${c.frequencyPct}%`, cx, cy + 0.5);

          // Pill badge under pin
          const badgeText = `${c.ability} · ${c.count}/${c.totalRounds}`;
          ctx.font = `600 ${Math.max(9, Math.round(12 * scale))}px "Inter", sans-serif`;
          const tw = ctx.measureText(badgeText).width + 12;
          const bh = Math.max(15, Math.round(20 * scale));
          const by = cy - pinR - bh - 5;
          ctx.fillStyle = isSelected ? "rgba(0, 174, 239, 0.94)" : "rgba(9, 15, 26, 0.88)";
          ctx.strokeStyle = isSelected ? "#FFFFFF" : `rgba(${cat.rgb}, 0.7)`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(cx - tw / 2, by, tw, bh, 5);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isSelected ? "#040810" : "#F1F5F9";
          ctx.fillText(badgeText, cx, by + bh / 2 + 0.5);
        }
      }

      // 6. Operator Sightline Cones
      if (showOperator) {
        const opOpacity = viewMode === "operator" ? 1 : 0.72;
        for (const z of operatorZones) {
          const isSelected = z.id === selectedOpZoneId;
          const ox = sx(z.x);
          const oy = sy(z.y);
          const rad = (z.aimAngleDeg * Math.PI) / 180;
          const spread = (z.stance === "aggressive" ? 16 : 9) * (Math.PI / 180);
          const len = sx(z.sightlineLen);
          const coneRgb = z.stance === "aggressive" ? "255, 70, 85" : "56, 189, 248";

          // Vision cone
          const coneGrad = ctx.createRadialGradient(ox, oy, 4, ox, oy, len);
          coneGrad.addColorStop(0, `rgba(${coneRgb}, ${0.44 * opOpacity})`);
          coneGrad.addColorStop(0.7, `rgba(${coneRgb}, ${0.16 * opOpacity})`);
          coneGrad.addColorStop(1, `rgba(${coneRgb}, 0.02)`);

          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.arc(ox, oy, len, rad - spread, rad + spread);
          ctx.closePath();
          ctx.fillStyle = coneGrad;
          ctx.fill();

          // Center sniper laser line
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(ox + Math.cos(rad) * len, oy + Math.sin(rad) * len);
          ctx.strokeStyle = `rgba(${coneRgb}, ${0.85 * opOpacity})`;
          ctx.lineWidth = isSelected ? 2.4 : 1.4;
          ctx.setLineDash([6, 4]);
          ctx.stroke();
          ctx.setLineDash([]);

          // Sniper origin crosshair
          const r = sx(isSelected ? 15 : 11);
          ctx.beginPath();
          ctx.arc(ox, oy, r + pulse * 3, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(${coneRgb}, 0.9)`;
          ctx.lineWidth = isSelected ? 2.4 : 1.5;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(ox, oy, sx(6), 0, Math.PI * 2);
          ctx.fillStyle = z.stance === "aggressive" ? "#FF4655" : "#38BDF8";
          ctx.fill();

          if (viewMode === "operator" || isSelected) {
            const label = `${z.weapon.toUpperCase()} · ${z.earlyPct}% (0-20s)`;
            ctx.font = `700 ${Math.max(9, Math.round(12 * scale))}px "JetBrains Mono", monospace`;
            const tw = ctx.measureText(label).width + 12;
            const bh = Math.max(16, Math.round(20 * scale));
            ctx.fillStyle = "rgba(9, 15, 26, 0.92)";
            ctx.strokeStyle = z.stance === "aggressive" ? "#FF4655" : "#38BDF8";
            ctx.lineWidth = 1.2;
            ctx.beginPath();
            ctx.roundRect(ox - tw / 2, oy - r - bh - 6, tw, bh, 5);
            ctx.fill();
            ctx.stroke();
            ctx.fillStyle = "#F8FAFC";
            ctx.fillText(label, ox, oy - r - bh / 2 - 5.5);
          }
        }
      }

      // 7. Cloud9 Anti-Strat Counter-Play Vector Overlay
      if (activeAntiStrat) {
        const ax = sx(activeAntiStrat.counterOrigin.x);
        const ay = sy(activeAntiStrat.counterOrigin.y);
        const tx = sx(activeAntiStrat.counterTarget.x);
        const ty = sy(activeAntiStrat.counterTarget.y);
        const mx = (ax + tx) / 2 + sx(28);
        const my = (ay + ty) / 2 - sy(38);

        // Curved animated counter-play arc
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(mx, my, tx, ty);
        ctx.strokeStyle = "#10B981";
        ctx.lineWidth = 3;
        ctx.setLineDash([8, 6]);
        ctx.lineDashOffset = -(frame * 0.8);
        ctx.shadowColor = "rgba(16, 185, 129, 0.8)";
        ctx.shadowBlur = 10;
        ctx.stroke();
        ctx.restore();

        // Origin C9 badge
        ctx.beginPath();
        ctx.arc(ax, ay, sx(11), 0, Math.PI * 2);
        ctx.fillStyle = "#00AEEF";
        ctx.fill();
        ctx.strokeStyle = "#FFFFFF";
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.font = `700 ${Math.max(9, Math.round(11 * scale))}px "JetBrains Mono", monospace`;
        ctx.fillStyle = "#FFFFFF";
        ctx.fillText("C9", ax, ay + 0.5);

        // Target impact ring
        ctx.beginPath();
        ctx.arc(tx, ty, sx(22 + pulse * 6), 0, Math.PI * 2);
        ctx.strokeStyle = "#10B981";
        ctx.lineWidth = 2.4;
        ctx.stroke();

        // Counter-strat tag
        const tag = `COUNTER: ${activeAntiStrat.c9Ability} (+${activeAntiStrat.expectedWinLiftPct}% WR)`;
        ctx.font = `700 ${Math.max(9, Math.round(12 * scale))}px "Inter", sans-serif`;
        const tw = ctx.measureText(tag).width + 14;
        const bh = Math.max(18, Math.round(22 * scale));
        const bx = Math.max(tw / 2 + 12, Math.min(size - tw / 2 - 12, mx));
        const by = Math.max(18, Math.min(size - bh - 12, my - bh - 4));
        ctx.fillStyle = "rgba(6, 78, 59, 0.94)";
        ctx.strokeStyle = "#34D399";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.roundRect(bx - tw / 2, by, tw, bh, 6);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ECFDF5";
        ctx.fillText(tag, bx, by + bh / 2 + 0.5);
      }

      // 8. Corner map telemetry stamp
      ctx.textAlign = "left";
      ctx.font = `600 ${Math.max(9, Math.round(12 * scale))}px "JetBrains Mono", monospace`;
      ctx.fillStyle = "rgba(148, 163, 184, 0.72)";
      ctx.fillText(`MAP // ${mapDef.name.toUpperCase()} · GRID 1000x1000`, 20, size - 20);

      if (replayTimeSec !== null) {
        ctx.textAlign = "right";
        ctx.fillStyle = "#00AEEF";
        ctx.fillText(`REPLAY CLOCK // 0:${String(replayTimeSec).padStart(2, "0")}s`, size - 20, size - 20);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [
    mapDef,
    viewMode,
    clusters,
    rawUtilityEvents,
    operatorZones,
    activeAntiStrat,
    selectedClusterId,
    selectedOpZoneId,
    replayTimeSec,
    canvasSize
  ]);

  const handlePointerMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1000;
    const y = ((e.clientY - rect.top) / rect.height) * 1000;

    for (const c of clusters) {
      if (Math.hypot(c.x - x, c.y - y) < 38) {
        setHoverCard({
          screenX: e.clientX - rect.left,
          screenY: e.clientY - rect.top,
          title: `${c.agent} · ${c.ability} (${c.callout})`,
          subtitle: `${c.player} · Avg cast 0:${String(c.avgTimeSec).padStart(2, "0")}s · ${c.winRatePct}% WR`,
          metric: `${c.frequencyPct}% (${c.count}/${c.totalRounds} RDS)`,
          accent: CATEGORY_COLORS[c.category].hex
        });
        return;
      }
    }

    for (const z of operatorZones) {
      if (Math.hypot(z.x - x, z.y - y) < 38) {
        setHoverCard({
          screenX: e.clientX - rect.left,
          screenY: e.clientY - rect.top,
          title: `${z.player} · ${z.weapon} (${z.callout})`,
          subtitle: `${z.stance.toUpperCase()} angle · ${z.firstBloodPct}% First Blood · ${z.survivalPct}% Survival`,
          metric: `${z.earlyPct}% (0-20s) · ${z.midPct}% (20-40s)`,
          accent: z.stance === "aggressive" ? "#FF4655" : "#38BDF8"
        });
        return;
      }
    }

    setHoverCard(null);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1000;
    const y = ((e.clientY - rect.top) / rect.height) * 1000;

    for (const c of clusters) {
      if (Math.hypot(c.x - x, c.y - y) < 42) {
        onSelectCluster(c);
        return;
      }
    }
    for (const z of operatorZones) {
      if (Math.hypot(z.x - x, z.y - y) < 42) {
        onSelectOpZone(z);
        return;
      }
    }
  };

  return (
    <div ref={containerRef} className="relative flex w-full items-center justify-center">
      <canvas
        ref={canvasRef}
        style={{ width: canvasSize, height: canvasSize }}
        onMouseMove={handlePointerMove}
        onMouseLeave={() => setHoverCard(null)}
        onClick={handleClick}
        className="cursor-crosshair rounded-xl border border-sky-400/20 bg-[#080E18] shadow-2xl"
      />
      {hoverCard && (
        <div
          style={{
            left: Math.min(canvasSize - 230, Math.max(12, hoverCard.screenX + 14)),
            top: Math.max(12, hoverCard.screenY - 72)
          }}
          className="pointer-events-none absolute z-20 w-56 rounded-lg border border-sky-400/30 bg-slate-950/95 p-2.5 shadow-xl backdrop-blur-md"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
            <span className="h-2 w-2 rounded-full" style={{ backgroundColor: hoverCard.accent }} />
            {hoverCard.title}
          </div>
          <div className="font-mono-num mt-1 text-xs font-bold text-sky-300">{hoverCard.metric}</div>
          <div className="mt-0.5 text-[11px] text-slate-400">{hoverCard.subtitle}</div>
          <div className="mt-1 text-[10px] font-medium text-emerald-400">Click pin to overlay C9 Anti-Strat →</div>
        </div>
      )}
    </div>
  );
};
