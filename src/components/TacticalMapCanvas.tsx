import React, { useEffect, useRef, useState } from "react";
import type {
  AntiStratPlay,
  MapId,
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

type Poly = [number, number][];
interface DetailShape {
  kind: "platform" | "cover" | "door";
  pts?: Poly;
  line?: [number, number, number, number];
}
interface MapArt {
  links: Poly[];
  detail: DetailShape[];
  sites: { label: string; x: number; y: number }[];
  spawns: { label: string; x: number; y: number; side: "atk" | "def" }[];
}

const box = (x1: number, y1: number, x2: number, y2: number): Poly => [[x1, y1], [x2, y1], [x2, y2], [x1, y2]];

// Visual-only minimap art (corridors that connect rooms + interior cover). Event coordinates are untouched.
const MAP_ART: Record<MapId, MapArt> = {
  ascent: {
    links: [
      box(300, 70, 350, 165), box(650, 70, 715, 160),
      box(250, 400, 360, 470), box(440, 380, 545, 400),
      box(610, 430, 715, 470), box(660, 300, 715, 345),
      box(255, 520, 360, 610), box(610, 540, 745, 620)
    ],
    detail: [
      { kind: "platform", pts: [[140, 165], [285, 165], [285, 330], [140, 330]] },
      { kind: "platform", pts: [[735, 215], [870, 215], [870, 395], [735, 395]] },
      { kind: "cover", pts: box(690, 330, 725, 392) },
      { kind: "cover", pts: box(150, 575, 200, 640) },
      { kind: "cover", pts: box(770, 520, 805, 600) },
      { kind: "cover", pts: box(360, 440, 405, 480) },
      { kind: "cover", pts: box(560, 600, 610, 650) },
      { kind: "door", line: [455, 300, 455, 350] },
      { kind: "door", line: [705, 255, 705, 300] },
      { kind: "door", line: [500, 390, 560, 390] }
    ],
    sites: [{ label: "B", x: 212, y: 240 }, { label: "A", x: 805, y: 300 }],
    spawns: [
      { label: "DEFENDER SPAWN", x: 500, y: 115, side: "def" },
      { label: "ATTACKER SPAWN", x: 500, y: 790, side: "atk" }
    ]
  },
  haven: {
    links: [
      box(265, 180, 315, 250), box(210, 200, 415, 245), box(585, 200, 730, 245),
      box(690, 180, 760, 240), box(265, 420, 285, 520), box(395, 540, 425, 600),
      box(575, 540, 670, 600), box(760, 480, 815, 560), box(215, 560, 285, 620),
      box(275, 650, 420, 700), box(580, 650, 670, 700), box(760, 650, 815, 700)
    ],
    detail: [
      { kind: "platform", pts: [[120, 190], [255, 190], [255, 335], [120, 335]] },
      { kind: "platform", pts: [[430, 240], [570, 240], [570, 385], [430, 385]] },
      { kind: "platform", pts: [[745, 215], [880, 215], [880, 375], [745, 375]] },
      { kind: "cover", pts: box(120, 420, 160, 470) },
      { kind: "cover", pts: box(840, 440, 880, 490) },
      { kind: "cover", pts: box(440, 470, 480, 520) },
      { kind: "cover", pts: box(690, 560, 725, 610) },
      { kind: "door", line: [405, 300, 405, 350] },
      { kind: "door", line: [595, 300, 595, 350] }
    ],
    sites: [{ label: "C", x: 185, y: 260 }, { label: "B", x: 500, y: 310 }, { label: "A", x: 815, y: 295 }],
    spawns: [
      { label: "DEFENDER SPAWN", x: 500, y: 118, side: "def" },
      { label: "ATTACKER SPAWN", x: 500, y: 792, side: "atk" }
    ]
  },
  split: {
    links: [
      box(305, 75, 350, 160), box(650, 75, 705, 160),
      box(240, 400, 400, 470), box(600, 410, 705, 470),
      box(245, 560, 400, 630), box(600, 560, 750, 630),
      box(180, 630, 260, 700), box(740, 640, 800, 700)
    ],
    detail: [
      { kind: "platform", pts: [[135, 190], [260, 190], [260, 380], [135, 380]] },
      { kind: "platform", pts: [[735, 190], [870, 190], [870, 390], [735, 390]] },
      { kind: "platform", pts: [[430, 340], [570, 340], [570, 470], [430, 470]] },
      { kind: "cover", pts: box(140, 520, 185, 575) },
      { kind: "cover", pts: box(800, 480, 845, 540) },
      { kind: "cover", pts: box(300, 250, 330, 320) },
      { kind: "cover", pts: box(670, 250, 700, 320) },
      { kind: "door", line: [390, 470, 390, 520] },
      { kind: "door", line: [610, 360, 610, 410] }
    ],
    sites: [{ label: "B", x: 200, y: 285 }, { label: "A", x: 800, y: 290 }],
    spawns: [
      { label: "DEFENDER SPAWN", x: 500, y: 118, side: "def" },
      { label: "ATTACKER SPAWN", x: 500, y: 792, side: "atk" }
    ]
  },
  bind: {
    links: [
      box(335, 80, 350, 160), box(575, 230, 655, 300), box(650, 80, 700, 170),
      box(200, 400, 260, 425), box(575, 350, 660, 430),
      box(205, 600, 260, 700), box(380, 560, 585, 640), box(730, 560, 795, 640)
    ],
    detail: [
      { kind: "platform", pts: [[135, 185], [320, 185], [320, 380], [135, 380]] },
      { kind: "platform", pts: [[670, 190], [860, 190], [860, 395], [670, 395]] },
      { kind: "cover", pts: box(280, 330, 325, 385) },
      { kind: "cover", pts: box(120, 460, 165, 510) },
      { kind: "cover", pts: box(820, 470, 870, 520) },
      { kind: "cover", pts: box(600, 500, 640, 555) },
      { kind: "door", line: [255, 415, 255, 450] },
      { kind: "door", line: [735, 400, 735, 430] }
    ],
    sites: [{ label: "B", x: 228, y: 285 }, { label: "A", x: 765, y: 292 }],
    spawns: [
      { label: "DEFENDER SPAWN", x: 500, y: 118, side: "def" },
      { label: "ATTACKER SPAWN", x: 500, y: 792, side: "atk" }
    ]
  }
};

const CATEGORY_COLORS: Record<UtilityCategory, { rgb: string; hex: string; label: string }> = {
  placeable: { rgb: "245, 176, 65", hex: "#F5B041", label: "Placeable" },
  smoke: { rgb: "0, 174, 255", hex: "#00AEFF", label: "Smoke" },
  recon: { rgb: "168, 120, 255", hex: "#A878FF", label: "Recon" },
  flash: { rgb: "255, 122, 184", hex: "#FF7AB8", label: "Flash" },
  stall: { rgb: "16, 229, 155", hex: "#10E59B", label: "Stall" }
};

interface HoverCard {
  screenX: number;
  screenY: number;
  title: string;
  subtitle: string;
  metric: string;
  accent: string;
}

interface Rect { x: number; y: number; w: number; h: number }

const overlaps = (a: Rect, b: Rect, pad = 3) =>
  a.x < b.x + b.w + pad && a.x + a.w + pad > b.x && a.y < b.y + b.h + pad && a.y + a.h + pad > b.y;

function tracePoly(ctx: CanvasRenderingContext2D, pts: Poly, s: (v: number) => number) {
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(s(px), s(py)) : ctx.lineTo(s(px), s(py))));
  ctx.closePath();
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
      setCanvasSize(Math.max(280, Math.min(w, 760)));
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
    const s = (v: number) => v * scale;
    const k = Math.max(0.78, Math.min(1.12, scale * 1.45)); // label scale that stays legible on mobile
    const art = MAP_ART[mapDef.id];

    let animId = 0;
    let frame = 0;

    const render = () => {
      frame += 1;
      const pulse = 0.5 + 0.5 * Math.sin(frame * 0.055);

      // ---------- 1. Obsidian radar backdrop ----------
      const bg = ctx.createRadialGradient(size * 0.5, size * 0.42, size * 0.05, size * 0.5, size * 0.5, size * 0.78);
      bg.addColorStop(0, "#0E131C");
      bg.addColorStop(0.6, "#0A0D14");
      bg.addColorStop(1, "#06080C");
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, size, size);

      // Fine radar grid + coordinate ticks A1–H8
      ctx.lineWidth = 1;
      const gridN = 8;
      const g0 = 40;
      const g1 = 960;
      const cell = (g1 - g0) / gridN;
      ctx.strokeStyle = "rgba(120, 150, 190, 0.07)";
      for (let i = 0; i <= gridN; i++) {
        const v = g0 + i * cell;
        ctx.beginPath(); ctx.moveTo(s(v), s(g0)); ctx.lineTo(s(v), s(g1)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s(g0), s(v)); ctx.lineTo(s(g1), s(v)); ctx.stroke();
      }
      ctx.font = "600 " + Math.max(8, Math.round(11 * k)) + "px 'JetBrains Mono', monospace";
      ctx.fillStyle = "rgba(150, 170, 200, 0.42)";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (let i = 0; i < gridN; i++) {
        const c = g0 + (i + 0.5) * cell;
        ctx.fillText(String.fromCharCode(65 + i), s(c), s(20));
        ctx.fillText(String(i + 1), s(20), s(c));
      }
      // Tick marks
      ctx.strokeStyle = "rgba(0, 174, 255, 0.35)";
      for (let i = 0; i <= gridN; i++) {
        const v = g0 + i * cell;
        ctx.beginPath(); ctx.moveTo(s(v), s(32)); ctx.lineTo(s(v), s(g0 - 2)); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(s(32), s(v)); ctx.lineTo(s(g0 - 2), s(v)); ctx.stroke();
      }

      // Broadcast corner brackets
      ctx.strokeStyle = "rgba(0, 174, 255, 0.55)";
      ctx.lineWidth = 1.5;
      const b = 10, L = 22;
      [[b, b, 1, 1], [size - b, b, -1, 1], [b, size - b, 1, -1], [size - b, size - b, -1, -1]].forEach(([x, y, dx, dy]) => {
        ctx.beginPath();
        ctx.moveTo(x + dx * L, y);
        ctx.lineTo(x, y);
        ctx.lineTo(x, y + dy * L);
        ctx.stroke();
      });

      // Faint radar rings
      ctx.strokeStyle = "rgba(0, 174, 255, 0.05)";
      ctx.lineWidth = 1;
      [180, 320, 460].forEach(r => {
        ctx.beginPath();
        ctx.arc(size / 2, size / 2, s(r), 0, Math.PI * 2);
        ctx.stroke();
      });

      // ---------- 2. Minimap blueprint ----------
      const walls = mapDef.polygons.filter(p => p.kind === "wall");
      const rooms = mapDef.polygons.filter(p => p.kind !== "wall");

      // Wall extrusion: thick dark stroke behind every room gives crisp outer walls
      ctx.lineJoin = "round";
      const drawOutline = (pts: Poly) => {
        tracePoly(ctx, pts, s);
        ctx.strokeStyle = "#020305";
        ctx.lineWidth = Math.max(5, 14 * scale);
        ctx.stroke();
      };
      art.links.forEach(drawOutline);
      rooms.forEach(p => drawOutline(p.points));

      // Inner edge line
      const drawEdge = (pts: Poly) => {
        tracePoly(ctx, pts, s);
        ctx.strokeStyle = "rgba(150, 176, 210, 0.55)";
        ctx.lineWidth = Math.max(1, 2.2 * scale);
        ctx.stroke();
      };

      // Floors
      const floorFor = (kind: string) => {
        if (kind === "site") return "#1B2A3C";
        if (kind === "elevated") return "#26374C";
        if (kind === "link") return "#1A2331";
        return "#1C2533";
      };
      art.links.forEach(pts => {
        tracePoly(ctx, pts, s);
        ctx.fillStyle = floorFor("link");
        ctx.fill();
      });
      rooms.forEach(p => {
        tracePoly(ctx, p.points, s);
        ctx.fillStyle = floorFor(p.kind);
        ctx.fill();
        // top-light sheen
        const ys = p.points.map(pt => pt[1]);
        const sheen = ctx.createLinearGradient(0, s(Math.min(...ys)), 0, s(Math.max(...ys)));
        sheen.addColorStop(0, "rgba(255,255,255,0.045)");
        sheen.addColorStop(1, "rgba(0,0,0,0.10)");
        ctx.fillStyle = sheen;
        ctx.fill();
      });
      art.links.forEach(drawEdge);
      rooms.forEach(p => drawEdge(p.points));

      // Site tint + hatch for elevated
      rooms.forEach(p => {
        if (p.kind === "site") {
          tracePoly(ctx, p.points, s);
          ctx.fillStyle = "rgba(0, 174, 255, 0.07)";
          ctx.fill();
        }
        if (p.kind === "elevated") {
          ctx.save();
          tracePoly(ctx, p.points, s);
          ctx.clip();
          ctx.strokeStyle = "rgba(190, 210, 235, 0.10)";
          ctx.lineWidth = 1;
          const xs = p.points.map(pt => pt[0]);
          const ys = p.points.map(pt => pt[1]);
          const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
          for (let d = x0 - (y1 - y0); d < x1; d += 14) {
            ctx.beginPath();
            ctx.moveTo(s(d), s(y1));
            ctx.lineTo(s(d + (y1 - y0)), s(y0));
            ctx.stroke();
          }
          ctx.restore();
          // elevation marker
          ctx.fillStyle = "rgba(190, 210, 235, 0.45)";
          ctx.font = "600 " + Math.max(7, Math.round(10 * k)) + "px 'JetBrains Mono', monospace";
          ctx.fillText("▲", s((x0 + x1) / 2), s(y0 + 14));
        }
      });

      // Interior detail: site platforms, cover, doorways
      art.detail.forEach(d => {
        if (d.kind === "door" && d.line) {
          const [x1, y1, x2, y2] = d.line;
          ctx.beginPath();
          ctx.moveTo(s(x1), s(y1));
          ctx.lineTo(s(x2), s(y2));
          ctx.strokeStyle = "rgba(0, 174, 255, 0.55)";
          ctx.lineWidth = Math.max(2, 5 * scale);
          ctx.stroke();
          return;
        }
        if (!d.pts) return;
        tracePoly(ctx, d.pts, s);
        if (d.kind === "platform") {
          ctx.fillStyle = "rgba(255, 255, 255, 0.035)";
          ctx.fill();
          ctx.strokeStyle = "rgba(170, 195, 225, 0.28)";
          ctx.setLineDash([4, 4]);
          ctx.lineWidth = 1;
          ctx.stroke();
          ctx.setLineDash([]);
        } else {
          ctx.fillStyle = "#0B0F16";
          ctx.fill();
          ctx.strokeStyle = "rgba(170, 195, 225, 0.42)";
          ctx.lineWidth = Math.max(1, 1.8 * scale);
          ctx.stroke();
        }
      });

      // Cover walls from data
      walls.forEach(p => {
        tracePoly(ctx, p.points, s);
        ctx.fillStyle = "#0A0D13";
        ctx.fill();
        ctx.strokeStyle = "rgba(190, 210, 235, 0.5)";
        ctx.lineWidth = Math.max(1, 2 * scale);
        ctx.stroke();
      });

      // Spike site rings with big chamfered letters
      art.sites.forEach(site => {
        const cx = s(site.x), cy = s(site.y);
        const R = s(62);
        ctx.beginPath();
        ctx.arc(cx, cy, R, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(0, 174, 255, 0.42)";
        ctx.lineWidth = Math.max(1.2, 2.2 * scale);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(cx, cy, R * 0.78, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(0, 174, 255, 0.16)";
        ctx.lineWidth = 1;
        ctx.setLineDash([3, 5]);
        ctx.stroke();
        ctx.setLineDash([]);
        // ring ticks
        for (let a = 0; a < 4; a++) {
          const ang = (a * Math.PI) / 2;
          ctx.beginPath();
          ctx.moveTo(cx + Math.cos(ang) * R, cy + Math.sin(ang) * R);
          ctx.lineTo(cx + Math.cos(ang) * (R + s(10)), cy + Math.sin(ang) * (R + s(10)));
          ctx.strokeStyle = "rgba(0, 174, 255, 0.55)";
          ctx.lineWidth = 1.5;
          ctx.stroke();
        }
        ctx.font = "700 " + Math.round(Math.max(22, 58 * scale)) + "px 'Barlow Condensed', 'Space Grotesk', sans-serif";
        ctx.fillStyle = "rgba(120, 205, 255, 0.20)";
        ctx.fillText(site.label, cx, cy + 1);
      });

      // Spawn zones
      art.spawns.forEach(sp => {
        const w = s(190), h = s(26);
        const x = s(sp.x) - w / 2, y = s(sp.y) - h / 2;
        const col = sp.side === "atk" ? "255, 70, 85" : "0, 174, 255";
        ctx.fillStyle = "rgba(" + col + ", 0.10)";
        ctx.strokeStyle = "rgba(" + col + ", 0.45)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(x + 8, y); ctx.lineTo(x + w, y); ctx.lineTo(x + w - 8, y + h); ctx.lineTo(x, y + h);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
        ctx.font = "700 " + Math.max(8, Math.round(12 * k)) + "px 'Barlow Condensed', sans-serif";
        ctx.fillStyle = "rgba(" + col + ", 0.9)";
        ctx.fillText(sp.label, s(sp.x), s(sp.y) + 0.5);
      });

      // Lane callouts (skip spawn labels; spawns are drawn as zones)
      ctx.font = "600 " + Math.max(8, Math.round(11.5 * k)) + "px 'Barlow Condensed', sans-serif";
      mapDef.zones.forEach(z => {
        if (z.type === "spawn" || z.type === "site") return;
        const txt = z.label.toUpperCase().split("").join("\u2009");
        ctx.fillStyle = "rgba(200, 214, 232, 0.42)";
        ctx.fillText(txt, s(z.x), s(z.y + 40));
      });

      // ---------- 3. Data layers ----------
      const showUtility = viewMode !== "operator";
      const showOperator = viewMode !== "utility";
      const placed: Rect[] = [];
      const obstacles: Rect[] = [];

      type Marker = {
        kind: "util" | "op";
        id: string;
        x: number; y: number; r: number;
        pill: string;
        color: string; rgb: string;
        selected: boolean;
        cluster?: UtilityCluster;
        zone?: OperatorZoneStat;
      };
      const markers: Marker[] = [];

      if (showUtility) {
        const eventsToHeat = replayTimeSec !== null
          ? rawUtilityEvents.filter(e => e.timestampSec <= replayTimeSec)
          : rawUtilityEvents;
        eventsToHeat.forEach(ev => {
          const cat = CATEGORY_COLORS[ev.category];
          const r = s(ev.radius * 1.15);
          const recent = replayTimeSec !== null && Math.abs(ev.timestampSec - replayTimeSec) <= 4;
          const a = recent ? 0.42 : 0.07;
          const g = ctx.createRadialGradient(s(ev.x), s(ev.y), 0, s(ev.x), s(ev.y), r);
          g.addColorStop(0, "rgba(" + cat.rgb + ", " + a + ")");
          g.addColorStop(0.45, "rgba(" + cat.rgb + ", " + a * 0.45 + ")");
          g.addColorStop(1, "rgba(" + cat.rgb + ", 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(s(ev.x), s(ev.y), r, 0, Math.PI * 2);
          ctx.fill();
          if (recent) {
            ctx.beginPath();
            ctx.arc(s(ev.x), s(ev.y), s(5), 0, Math.PI * 2);
            ctx.fillStyle = "rgba(" + cat.rgb + ", 0.95)";
            ctx.fill();
          }
        });

        clusters.forEach(c => {
          const cat = CATEGORY_COLORS[c.category];
          markers.push({
            kind: "util", id: c.id, x: s(c.x), y: s(c.y),
            r: Math.max(11, s(c.id === selectedClusterId ? 21 : 17)),
            pill: c.ability + "  " + c.count + "/" + c.totalRounds,
            color: cat.hex, rgb: cat.rgb,
            selected: c.id === selectedClusterId, cluster: c
          });
        });
      }

      if (showOperator) {
        const dim = viewMode === "operator" ? 1 : 0.8;
        operatorZones.forEach(z => {
          const ox = s(z.x), oy = s(z.y);
          const rad = (z.aimAngleDeg * Math.PI) / 180;
          const spread = (z.stance === "aggressive" ? 15 : 8) * (Math.PI / 180);
          const len = s(z.sightlineLen);
          const rgb = z.stance === "aggressive" ? "255, 70, 85" : "0, 174, 255";
          const sel = z.id === selectedOpZoneId;

          const cone = ctx.createRadialGradient(ox, oy, 2, ox, oy, len);
          cone.addColorStop(0, "rgba(" + rgb + ", " + 0.5 * dim + ")");
          cone.addColorStop(0.55, "rgba(" + rgb + ", " + 0.18 * dim + ")");
          cone.addColorStop(1, "rgba(" + rgb + ", 0)");
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.arc(ox, oy, len, rad - spread, rad + spread);
          ctx.closePath();
          ctx.fillStyle = cone;
          ctx.fill();
          // cone edges
          ctx.strokeStyle = "rgba(" + rgb + ", " + 0.45 * dim + ")";
          ctx.lineWidth = 1;
          [rad - spread, rad + spread].forEach(a => {
            ctx.beginPath();
            ctx.moveTo(ox, oy);
            ctx.lineTo(ox + Math.cos(a) * len, oy + Math.sin(a) * len);
            ctx.stroke();
          });
          // laser
          ctx.beginPath();
          ctx.moveTo(ox, oy);
          ctx.lineTo(ox + Math.cos(rad) * len, oy + Math.sin(rad) * len);
          ctx.strokeStyle = "rgba(" + rgb + ", " + 0.95 * dim + ")";
          ctx.lineWidth = sel ? 2.2 : 1.4;
          ctx.setLineDash([7, 5]);
          ctx.lineDashOffset = -frame * 0.6;
          ctx.stroke();
          ctx.setLineDash([]);
          ctx.lineDashOffset = 0;

          markers.push({
            kind: "op", id: z.id, x: ox, y: oy, r: Math.max(9, s(sel ? 17 : 14)),
            pill: z.weapon.toUpperCase() + " · " + z.callout + " · " + z.earlyPct + "% 0–20s",
            color: z.stance === "aggressive" ? "#FF4655" : "#00AEFF", rgb,
            selected: sel, zone: z
          });
        });
      }

      // Marker bodies
      markers.forEach(m => {
        obstacles.push({ x: m.x - m.r - 4, y: m.y - m.r - 4, w: m.r * 2 + 8, h: m.r * 2 + 8 });
        if (m.kind === "util" && m.cluster) {
          // outer frequency ring (arc proportional to frequency)
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r + 4, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(" + m.rgb + ", 0.22)";
          ctx.lineWidth = 2.5;
          ctx.stroke();
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r + 4, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * m.cluster.frequencyPct) / 100);
          ctx.strokeStyle = m.color;
          ctx.lineWidth = 2.5;
          ctx.stroke();
          if (m.selected) {
            ctx.beginPath();
            ctx.arc(m.x, m.y, m.r + 9 + pulse * 4, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(255,255,255," + (0.55 + pulse * 0.35) + ")";
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
          // core
          const core = ctx.createRadialGradient(m.x - m.r * 0.3, m.y - m.r * 0.3, 1, m.x, m.y, m.r);
          core.addColorStop(0, "#FFFFFF");
          core.addColorStop(0.25, m.color);
          core.addColorStop(1, "rgba(" + m.rgb + ", 0.85)");
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fillStyle = core;
          ctx.fill();
          ctx.strokeStyle = "rgba(5,7,11,0.9)";
          ctx.lineWidth = 1.5;
          ctx.stroke();
          ctx.font = "700 " + Math.max(9, Math.round(m.r * 0.82)) + "px 'JetBrains Mono', monospace";
          ctx.fillStyle = "#07090E";
          ctx.fillText(m.cluster.frequencyPct + "", m.x, m.y + 0.5);
        } else if (m.zone) {
          ctx.beginPath();
          ctx.arc(m.x, m.y, m.r + 3 + pulse * 3, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(" + m.rgb + ", " + (0.5 + pulse * 0.3) + ")";
          ctx.lineWidth = m.selected ? 2.2 : 1.4;
          ctx.stroke();
          // reticle crosshair
          ctx.save();
          ctx.translate(m.x, m.y);
          ctx.rotate(Math.PI / 4);
          ctx.fillStyle = "#07090E";
          ctx.fillRect(-m.r * 0.62, -m.r * 0.62, m.r * 1.24, m.r * 1.24);
          ctx.strokeStyle = m.color;
          ctx.lineWidth = 2;
          ctx.strokeRect(-m.r * 0.62, -m.r * 0.62, m.r * 1.24, m.r * 1.24);
          ctx.restore();
          ctx.beginPath();
          ctx.arc(m.x, m.y, 2.6, 0, Math.PI * 2);
          ctx.fillStyle = m.color;
          ctx.fill();
          ctx.strokeStyle = m.color;
          ctx.lineWidth = 1.4;
          [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([dx, dy]) => {
            ctx.beginPath();
            ctx.moveTo(m.x + dx * m.r * 0.45, m.y + dy * m.r * 0.45);
            ctx.lineTo(m.x + dx * m.r * 1.05, m.y + dy * m.r * 1.05);
            ctx.stroke();
          });
        }
      });

      // ---------- 4. Non-overlapping callout pills with leader lines ----------
      const pillH = Math.max(16, Math.round(20 * k));
      const pillFont = Math.max(9, Math.round(11.5 * k));
      ctx.font = "600 " + pillFont + "px 'Inter', sans-serif";
      const order = [...markers].sort((a, b) => Number(b.selected) - Number(a.selected));
      order.forEach(m => {
        const tw = ctx.measureText(m.pill).width + 14;
        const gap = m.r + 9;
        const cands: { x: number; y: number; ax: number; ay: number }[] = [
          { x: m.x - tw / 2, y: m.y - gap - pillH, ax: m.x, ay: m.y - gap - pillH },
          { x: m.x - tw / 2, y: m.y + gap, ax: m.x, ay: m.y + gap },
          { x: m.x + gap, y: m.y - pillH / 2, ax: m.x + gap, ay: m.y },
          { x: m.x - gap - tw, y: m.y - pillH / 2, ax: m.x - gap - tw, ay: m.y },
          { x: m.x + gap * 0.8, y: m.y - gap - pillH, ax: m.x + gap * 0.8, ay: m.y - gap - pillH },
          { x: m.x - gap * 0.8 - tw, y: m.y - gap - pillH, ax: m.x - gap * 0.8 - tw, ay: m.y - gap - pillH },
          { x: m.x + gap * 0.8, y: m.y + gap, ax: m.x + gap * 0.8, ay: m.y + gap },
          { x: m.x - gap * 0.8 - tw, y: m.y + gap, ax: m.x - gap * 0.8 - tw, ay: m.y + gap },
          { x: m.x - tw / 2, y: m.y - gap - pillH * 2 - 8, ax: m.x, ay: m.y - gap - pillH * 2 - 8 },
          { x: m.x - tw / 2, y: m.y + gap + pillH + 8, ax: m.x, ay: m.y + gap + pillH + 8 }
        ];
        let best: Rect | null = null;
        let bestScore = Infinity;
        cands.forEach((c, idx) => {
          const r: Rect = { x: c.x, y: c.y, w: tw, h: pillH };
          const out = r.x < 36 || r.y < 36 || r.x + r.w > size - 8 || r.y + r.h > size - 30;
          let score = idx * 1.2 + (out ? 1000 : 0);
          placed.forEach(p => { if (overlaps(r, p)) score += 200; });
          obstacles.forEach(o => {
            const own = o.x <= m.x && m.x <= o.x + o.w && o.y <= m.y && m.y <= o.y + o.h;
            if (!own && overlaps(r, o, 1)) score += 120;
          });
          if (score < bestScore) { bestScore = score; best = r; }
        });
        if (!best) return;
        const rect: Rect = best;
        rect.x = Math.max(34, Math.min(size - 6 - rect.w, rect.x));
        rect.y = Math.max(34, Math.min(size - 28 - rect.h, rect.y));
        placed.push(rect);

        // leader line from marker edge to nearest pill edge point
        const pcx = rect.x + rect.w / 2, pcy = rect.y + rect.h / 2;
        const dx = pcx - m.x, dy = pcy - m.y;
        const dist = Math.hypot(dx, dy) || 1;
        const lx = m.x + (dx / dist) * (m.r + 5);
        const ly = m.y + (dy / dist) * (m.r + 5);
        const ex = Math.max(rect.x, Math.min(pcx, rect.x + rect.w));
        const ey = Math.max(rect.y, Math.min(pcy, rect.y + rect.h));
        ctx.beginPath();
        ctx.moveTo(lx, ly);
        ctx.lineTo(ex, ey);
        ctx.strokeStyle = m.selected ? "#FFFFFF" : "rgba(" + m.rgb + ", 0.75)";
        ctx.lineWidth = 1;
        ctx.stroke();

        // chamfered pill
        const cut = 5;
        ctx.beginPath();
        ctx.moveTo(rect.x + cut, rect.y);
        ctx.lineTo(rect.x + rect.w, rect.y);
        ctx.lineTo(rect.x + rect.w, rect.y + rect.h - cut);
        ctx.lineTo(rect.x + rect.w - cut, rect.y + rect.h);
        ctx.lineTo(rect.x, rect.y + rect.h);
        ctx.lineTo(rect.x, rect.y + cut);
        ctx.closePath();
        ctx.fillStyle = m.selected ? "rgba(236, 246, 255, 0.96)" : "rgba(7, 9, 14, 0.92)";
        ctx.fill();
        ctx.strokeStyle = m.selected ? "#FFFFFF" : "rgba(" + m.rgb + ", 0.85)";
        ctx.lineWidth = 1;
        ctx.stroke();
        // color tab on left edge
        if (!m.selected) {
          ctx.fillStyle = m.color;
          ctx.fillRect(rect.x + 1, rect.y + cut, 2.5, rect.h - cut - 1);
        }
        ctx.font = "600 " + pillFont + "px 'Inter', sans-serif";
        ctx.fillStyle = m.selected ? "#07090E" : "#F2F6FB";
        ctx.fillText(m.pill, rect.x + rect.w / 2 + 1, rect.y + rect.h / 2 + 0.5);
      });

      // ---------- 5. Cloud9 Anti-Strat counter-play vector ----------
      if (activeAntiStrat) {
        const ax = s(activeAntiStrat.counterOrigin.x);
        const ay = s(activeAntiStrat.counterOrigin.y);
        const tx = s(activeAntiStrat.counterTarget.x);
        const ty = s(activeAntiStrat.counterTarget.y);
        const mx = (ax + tx) / 2 + s(34);
        const my = (ay + ty) / 2 - s(44);

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(mx, my, tx, ty);
        ctx.strokeStyle = "rgba(16, 229, 155, 0.22)";
        ctx.lineWidth = 9;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.quadraticCurveTo(mx, my, tx, ty);
        ctx.strokeStyle = "#10E59B";
        ctx.lineWidth = 2.6;
        ctx.setLineDash([10, 7]);
        ctx.lineDashOffset = -frame * 0.9;
        ctx.shadowColor = "rgba(16, 229, 155, 0.9)";
        ctx.shadowBlur = 12;
        ctx.stroke();
        ctx.restore();
        ctx.setLineDash([]);
        ctx.lineDashOffset = 0;

        // arrow head at target following curve tangent
        const tdx = tx - mx, tdy = ty - my;
        const tl = Math.hypot(tdx, tdy) || 1;
        const ux = tdx / tl, uy = tdy / tl;
        const stop = 26;
        const hx = tx - ux * stop, hy = ty - uy * stop;
        ctx.beginPath();
        ctx.moveTo(hx + ux * 12, hy + uy * 12);
        ctx.lineTo(hx - uy * 7, hy + ux * 7);
        ctx.lineTo(hx + uy * 7, hy - ux * 7);
        ctx.closePath();
        ctx.fillStyle = "#10E59B";
        ctx.fill();

        // C9 origin node (chamfered diamond)
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(Math.PI / 4);
        ctx.fillStyle = "#00AEFF";
        ctx.fillRect(-9, -9, 18, 18);
        ctx.strokeStyle = "#EAF7FF";
        ctx.lineWidth = 1.6;
        ctx.strokeRect(-9, -9, 18, 18);
        ctx.restore();
        ctx.font = "700 " + Math.max(8, Math.round(10 * k)) + "px 'JetBrains Mono', monospace";
        ctx.fillStyle = "#041018";
        ctx.fillText("C9", ax, ay + 0.5);

        // impact ring (expanding pulse)
        const ringT = (frame % 70) / 70;
        ctx.beginPath();
        ctx.arc(tx, ty, 22 + ringT * 22, 0, Math.PI * 2);
        ctx.strokeStyle = "rgba(16, 229, 155, " + (0.7 * (1 - ringT)) + ")";
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(tx, ty, 23 + pulse * 3, 0, Math.PI * 2);
        ctx.strokeStyle = "#10E59B";
        ctx.lineWidth = 2;
        ctx.stroke();

        // tag
        const tag = "C9 COUNTER · " + activeAntiStrat.c9Ability.toUpperCase() + " · +" + activeAntiStrat.expectedWinLiftPct + "% WR";
        ctx.font = "700 " + Math.max(9, Math.round(12 * k)) + "px 'Barlow Condensed', sans-serif";
        const tw = ctx.measureText(tag).width + 18;
        const bh = Math.max(18, Math.round(22 * k));
        const step = bh + 6;
        const tagCands: [number, number][] = [
          [mx, my - bh - 8], [mx, my + 12],
          [ax, ay + 22], [ax, ay - 22 - bh],
          [ax - tw / 2 - 18, ay - bh / 2], [ax + tw / 2 + 18, ay - bh / 2],
          [mx, my - bh - 8 - step], [mx, my + 12 + step],
          [tx, ty + 34], [tx, ty - 34 - bh],
          [mx - tw * 0.6, my], [mx + tw * 0.6, my],
          [ax, ay + 22 + step], [ax, ay - 22 - bh - step],
          [size / 2, size - 34 - bh], [size / 2, 40]
        ];
        let bx = mx, by = my - bh - 8, bestTag = Infinity;
        tagCands.forEach(([cx0, cy0], idx) => {
          const x0 = Math.max(tw / 2 + 36, Math.min(size - tw / 2 - 8, cx0));
          const y0 = Math.max(38, Math.min(size - 32 - bh, cy0));
          const r: Rect = { x: x0 - tw / 2, y: y0, w: tw, h: bh };
          let score = idx * 0.8;
          placed.forEach(p => { if (overlaps(r, p, 4)) score += 100; });
          art.spawns.forEach(sp => {
            const sr: Rect = { x: s(sp.x) - s(95), y: s(sp.y) - s(13), w: s(190), h: s(26) };
            if (overlaps(r, sr, 3)) score += 60;
          });
          obstacles.forEach(o => { if (overlaps(r, o, 3)) score += 80; });
          [0.25, 0.5, 0.75].forEach(t => {
            const qx = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * mx + t * t * tx;
            const qy = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * my + t * t * ty;
            if (qx > r.x - 4 && qx < r.x + r.w + 4 && qy > r.y - 4 && qy < r.y + r.h + 4) score += 30;
          });
          if (score < bestTag) { bestTag = score; bx = x0; by = y0; }
        });
        const tagRect: Rect = { x: bx - tw / 2, y: by, w: tw, h: bh };
        placed.push(tagRect);
        const cut = 6;
        ctx.beginPath();
        ctx.moveTo(tagRect.x + cut, tagRect.y);
        ctx.lineTo(tagRect.x + tagRect.w, tagRect.y);
        ctx.lineTo(tagRect.x + tagRect.w, tagRect.y + tagRect.h - cut);
        ctx.lineTo(tagRect.x + tagRect.w - cut, tagRect.y + tagRect.h);
        ctx.lineTo(tagRect.x, tagRect.y + tagRect.h);
        ctx.lineTo(tagRect.x, tagRect.y + cut);
        ctx.closePath();
        ctx.fillStyle = "rgba(4, 38, 28, 0.95)";
        ctx.fill();
        ctx.strokeStyle = "#10E59B";
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.fillStyle = "#D9FFF0";
        ctx.fillText(tag, bx, by + bh / 2 + 0.5);
      }

      // ---------- 6. Bottom telemetry stamp ----------
      ctx.textAlign = "left";
      ctx.font = "600 " + Math.max(8, Math.round(10.5 * k)) + "px 'JetBrains Mono', monospace";
      ctx.fillStyle = "rgba(150, 170, 200, 0.7)";
      ctx.fillText("MAP // " + mapDef.name.toUpperCase() + "  ·  GRID A1–H8", 38, size - 20);
      ctx.textAlign = "right";
      if (replayTimeSec !== null) {
        ctx.fillStyle = "#00AEFF";
        ctx.fillText("REPLAY 0:" + String(replayTimeSec).padStart(2, "0"), size - 18, size - 20);
      } else {
        ctx.fillStyle = "rgba(150, 170, 200, 0.55)";
        ctx.fillText("STRAT9 TACTICAL FEED", size - 38, size - 20);
      }
      ctx.textAlign = "center";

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

    if (viewMode !== "operator") {
      for (const c of clusters) {
        if (Math.hypot(c.x - x, c.y - y) < 40) {
          setHoverCard({
            screenX: e.clientX - rect.left,
            screenY: e.clientY - rect.top,
            title: c.agent + " · " + c.ability + " (" + c.callout + ")",
            subtitle: c.player + " · Avg cast 0:" + String(c.avgTimeSec).padStart(2, "0") + "s · " + c.winRatePct + "% WR",
            metric: c.frequencyPct + "% (" + c.count + "/" + c.totalRounds + " RDS)",
            accent: CATEGORY_COLORS[c.category].hex
          });
          return;
        }
      }
    }
    if (viewMode !== "utility") {
      for (const z of operatorZones) {
        if (Math.hypot(z.x - x, z.y - y) < 40) {
          setHoverCard({
            screenX: e.clientX - rect.left,
            screenY: e.clientY - rect.top,
            title: z.player + " · " + z.weapon + " (" + z.callout + ")",
            subtitle: z.stance.toUpperCase() + " angle · " + z.firstBloodPct + "% First Blood · " + z.survivalPct + "% Survival",
            metric: z.earlyPct + "% (0-20s) · " + z.midPct + "% (20-40s)",
            accent: z.stance === "aggressive" ? "#FF4655" : "#00AEFF"
          });
          return;
        }
      }
    }
    setHoverCard(null);
  };

  const handleClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1000;
    const y = ((e.clientY - rect.top) / rect.height) * 1000;

    if (viewMode !== "operator") {
      for (const c of clusters) {
        if (Math.hypot(c.x - x, c.y - y) < 44) {
          onSelectCluster(c);
          return;
        }
      }
    }
    if (viewMode !== "utility") {
      for (const z of operatorZones) {
        if (Math.hypot(z.x - x, z.y - y) < 44) {
          onSelectOpZone(z);
          return;
        }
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
        className="map-frame cursor-crosshair"
      />
      {hoverCard && (
        <div
          style={{
            left: Math.min(canvasSize - 236, Math.max(12, hoverCard.screenX + 16)),
            top: Math.max(12, hoverCard.screenY - 78)
          }}
          className="pointer-events-none absolute z-20 w-56 chamfer border border-white/10 bg-[#07090E]/95 p-2.5 shadow-2xl backdrop-blur-md"
        >
          <div className="flex items-center gap-1.5 text-xs font-semibold text-white">
            <span className="h-2 w-2" style={{ backgroundColor: hoverCard.accent }} />
            {hoverCard.title}
          </div>
          <div className="font-mono-num mt-1 text-xs font-bold text-[#7FD3FF]">{hoverCard.metric}</div>
          <div className="mt-0.5 text-[11px] text-slate-400">{hoverCard.subtitle}</div>
          <div className="mt-1 text-[10px] font-medium text-[#10E59B]">Click to overlay C9 Anti-Strat →</div>
        </div>
      )}
    </div>
  );
};
