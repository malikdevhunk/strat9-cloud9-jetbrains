import type { MapId, TacticalMapDef } from "../types/telemetry";

export const TACTICAL_MAPS: Record<MapId, TacticalMapDef> = {
  ascent: {
    id: "ascent",
    name: "Ascent",
    subtitle: "Venice, Italy · 2 Sites · Mid Control Meta",
    gridScaleMeters: 112,
    polygons: [
      // Defender Spawn
      { kind: "playable", points: [[340, 60], [660, 60], [660, 170], [340, 170]] },
      // B Site & Boat House
      { kind: "site", label: "B SITE", points: [[110, 140], [310, 140], [310, 390], [110, 390]] },
      // B Market & Pizza
      { kind: "playable", points: [[310, 190], [455, 190], [455, 390], [310, 390]] },
      // B Main & Lobby
      { kind: "playable", points: [[110, 390], [260, 390], [260, 670], [150, 670], [150, 560], [110, 560]] },
      // Mid Courtyard & Tiles
      { kind: "playable", points: [[350, 390], [620, 390], [620, 660], [350, 660]] },
      // Mid Catwalk (elevated)
      { kind: "elevated", points: [[535, 310], [665, 310], [665, 450], [535, 450]] },
      // A Tree / Garden
      { kind: "playable", points: [[560, 180], [705, 180], [705, 315], [560, 315]] },
      // A Site
      { kind: "site", label: "A SITE", points: [[705, 150], [895, 150], [895, 425], [705, 425]] },
      // A Heaven (elevated)
      { kind: "elevated", points: [[660, 110], [785, 110], [785, 195], [660, 195]] },
      // A Main & Lobby
      { kind: "playable", points: [[735, 425], [895, 425], [895, 690], [735, 690]] },
      // Attacker Spawn
      { kind: "playable", points: [[220, 670], [800, 670], [800, 895], [220, 895]] },
      // Obstacles / Cover blocks
      { kind: "wall", points: [[180, 235], [240, 235], [240, 295], [180, 295]] },
      { kind: "wall", points: [[775, 250], [835, 250], [835, 310], [775, 310]] },
      { kind: "wall", points: [[445, 490], [520, 490], [520, 555], [445, 555]] }
    ],
    siteLabels: [
      { label: "B", x: 210, y: 210 },
      { label: "A", x: 805, y: 225 }
    ],
    zones: [
      { id: "b-main", label: "B Main", x: 195, y: 470, type: "choke" },
      { id: "b-site", label: "B Site", x: 215, y: 295, type: "site" },
      { id: "b-market", label: "B Market", x: 375, y: 290, type: "choke" },
      { id: "mid-top", label: "Mid Top", x: 485, y: 585, type: "mid" },
      { id: "mid-cat", label: "Catwalk", x: 595, y: 380, type: "mid" },
      { id: "a-tree", label: "A Tree", x: 635, y: 255, type: "choke" },
      { id: "a-heaven", label: "A Heaven", x: 725, y: 155, type: "choke" },
      { id: "a-site", label: "A Site", x: 805, y: 335, type: "site" },
      { id: "a-main", label: "A Main", x: 815, y: 515, type: "choke" },
      { id: "def-spawn", label: "Def Spawn", x: 500, y: 112, type: "spawn" },
      { id: "atk-spawn", label: "Atk Spawn", x: 500, y: 805, type: "spawn" }
    ]
  },
  haven: {
    id: "haven",
    name: "Haven",
    subtitle: "Thimphu, Bhutan · 3 Sites · Fast Rotate Meta",
    gridScaleMeters: 118,
    polygons: [
      { kind: "playable", points: [[310, 65], [690, 65], [690, 175], [310, 175]] },
      { kind: "site", label: "C SITE", points: [[95, 165], [275, 165], [275, 385], [95, 385]] },
      { kind: "playable", points: [[110, 385], [215, 385], [215, 705], [110, 705]] }, // C Long
      { kind: "playable", points: [[275, 290], [405, 290], [405, 565], [275, 565]] }, // Garage
      { kind: "site", label: "B SITE", points: [[405, 215], [595, 215], [595, 415], [405, 415]] },
      { kind: "playable", points: [[415, 415], [585, 415], [585, 655], [415, 655]] }, // Mid Courtyard
      { kind: "site", label: "A SITE", points: [[720, 160], [905, 160], [905, 405], [720, 405]] },
      { kind: "elevated", points: [[685, 120], [790, 120], [790, 210], [685, 210]] }, // A Heaven
      { kind: "playable", points: [[660, 405], [770, 405], [770, 665], [660, 665]] }, // A Short / Sewers
      { kind: "playable", points: [[805, 405], [905, 405], [905, 710], [805, 710]] }, // A Long
      { kind: "playable", points: [[160, 685], [840, 685], [840, 895], [160, 895]] },
      { kind: "wall", points: [[470, 285], [530, 285], [530, 345], [470, 345]] },
      { kind: "wall", points: [[165, 245], [220, 245], [220, 300], [165, 300]] },
      { kind: "wall", points: [[790, 245], [845, 245], [845, 305], [790, 305]] }
    ],
    siteLabels: [
      { label: "C", x: 185, y: 215 },
      { label: "B", x: 500, y: 255 },
      { label: "A", x: 815, y: 215 }
    ],
    zones: [
      { id: "c-long", label: "C Long", x: 165, y: 515, type: "choke" },
      { id: "c-site", label: "C Site", x: 190, y: 315, type: "site" },
      { id: "garage", label: "Garage", x: 340, y: 425, type: "choke" },
      { id: "b-site", label: "B Site", x: 500, y: 340, type: "site" },
      { id: "mid-window", label: "Mid Window", x: 500, y: 545, type: "mid" },
      { id: "a-short", label: "A Short", x: 715, y: 505, type: "choke" },
      { id: "a-long", label: "A Long", x: 855, y: 540, type: "choke" },
      { id: "a-heaven", label: "A Heaven", x: 735, y: 165, type: "choke" },
      { id: "a-site", label: "A Site", x: 815, y: 325, type: "site" },
      { id: "def-spawn", label: "Def Spawn", x: 500, y: 115, type: "spawn" },
      { id: "atk-spawn", label: "Atk Spawn", x: 500, y: 805, type: "spawn" }
    ]
  },
  split: {
    id: "split",
    name: "Split",
    subtitle: "Tokyo, Japan · 2 Sites · Vertical Rope Control",
    gridScaleMeters: 106,
    polygons: [
      { kind: "playable", points: [[340, 65], [660, 65], [660, 175], [340, 175]] },
      { kind: "site", label: "B SITE", points: [[110, 165], [315, 165], [315, 415], [110, 415]] },
      { kind: "elevated", points: [[265, 215], [405, 215], [405, 355], [265, 355]] }, // B Heaven
      { kind: "playable", points: [[120, 415], [250, 415], [250, 685], [120, 685]] }, // B Main / Garage
      { kind: "playable", points: [[390, 320], [610, 320], [610, 650], [390, 650]] }, // Mid & Mail
      { kind: "elevated", points: [[595, 215], [735, 215], [735, 355], [595, 355]] }, // A Rafters / Vents
      { kind: "site", label: "A SITE", points: [[695, 165], [895, 165], [895, 425], [695, 425]] },
      { kind: "playable", points: [[740, 425], [890, 425], [890, 685], [740, 685]] }, // A Main / Ramp
      { kind: "playable", points: [[200, 685], [800, 685], [800, 895], [200, 895]] },
      { kind: "wall", points: [[180, 265], [240, 265], [240, 325], [180, 325]] },
      { kind: "wall", points: [[765, 255], [825, 255], [825, 315], [765, 315]] }
    ],
    siteLabels: [
      { label: "B", x: 205, y: 215 },
      { label: "A", x: 795, y: 215 }
    ],
    zones: [
      { id: "b-garage", label: "B Main", x: 185, y: 505, type: "choke" },
      { id: "b-site", label: "B Site", x: 210, y: 345, type: "site" },
      { id: "b-heaven", label: "B Heaven", x: 335, y: 280, type: "choke" },
      { id: "mid-mail", label: "Mid Mail", x: 500, y: 420, type: "mid" },
      { id: "mid-vent", label: "A Vents", x: 645, y: 295, type: "choke" },
      { id: "a-ramp", label: "A Ramp", x: 775, y: 495, type: "choke" },
      { id: "a-site", label: "A Site", x: 800, y: 340, type: "site" },
      { id: "a-main", label: "A Main", x: 825, y: 565, type: "choke" },
      { id: "def-spawn", label: "Def Spawn", x: 500, y: 115, type: "spawn" },
      { id: "atk-spawn", label: "Atk Spawn", x: 500, y: 805, type: "spawn" }
    ]
  },
  bind: {
    id: "bind",
    name: "Bind",
    subtitle: "Rabat, Morocco · 2 Sites · Dual Teleporters",
    gridScaleMeters: 108,
    polygons: [
      { kind: "playable", points: [[340, 65], [660, 65], [660, 175], [340, 175]] },
      { kind: "site", label: "B SITE", points: [[110, 160], [345, 160], [345, 415], [110, 415]] },
      { kind: "playable", points: [[105, 415], [210, 415], [210, 695], [105, 695]] }, // B Long
      { kind: "elevated", points: [[255, 415], [385, 415], [385, 615], [255, 615]] }, // Hookah / B Window
      { kind: "playable", points: [[420, 210], [580, 210], [580, 355], [420, 355]] }, // Elbow / CT Link
      { kind: "site", label: "A SITE", points: [[645, 165], [885, 165], [885, 425], [645, 425]] },
      { kind: "playable", points: [[575, 425], [735, 425], [735, 675], [575, 675]] }, // A Short / Lamps
      { kind: "playable", points: [[785, 425], [895, 425], [895, 685], [785, 685]] }, // Showers / A Bath
      { kind: "playable", points: [[180, 685], [820, 685], [820, 895], [180, 895]] },
      { kind: "wall", points: [[205, 250], [265, 250], [265, 315], [205, 315]] },
      { kind: "wall", points: [[735, 255], [795, 255], [795, 315], [735, 315]] }
    ],
    siteLabels: [
      { label: "B", x: 225, y: 210 },
      { label: "A", x: 765, y: 215 }
    ],
    zones: [
      { id: "b-long", label: "B Long", x: 158, y: 525, type: "choke" },
      { id: "hookah", label: "B Hookah", x: 320, y: 495, type: "choke" },
      { id: "b-site", label: "B Site", x: 235, y: 340, type: "site" },
      { id: "a-lamps", label: "A Lamps", x: 645, y: 480, type: "choke" },
      { id: "a-short", label: "A Short", x: 660, y: 585, type: "choke" },
      { id: "a-bath", label: "A Showers", x: 840, y: 525, type: "choke" },
      { id: "a-site", label: "A Site", x: 765, y: 335, type: "site" },
      { id: "def-spawn", label: "Def Spawn", x: 500, y: 115, type: "spawn" },
      { id: "atk-spawn", label: "Atk Spawn", x: 500, y: 805, type: "spawn" }
    ]
  }
};
