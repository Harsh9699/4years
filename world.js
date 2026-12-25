// ============================================================
//  OUR LITTLE WORLD — Map Layout, Decorations & Postcard Art
// ============================================================

(function () {
  const WORLD_W = 2320;
  const WORLD_H = 1740;

  // Deterministic pseudo-random helper so every flower & tree stays placed cleanly
  function createRng(seed) {
    let s = seed >>> 0;
    return () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  const rng = createRng(708092026);

  // Landmarks (buildings, collision boxes, interact points)
  const spots = {
    home_tuition_7th: {
      id: "home_tuition_7th",
      x: 425,
      y: 785,
      interactX: 425,
      interactY: 800,
      interactRadius: 108,
      building: { x: 290, y: 560, w: 270, h: 165 },
      signPos: { x: 425, y: 745 },
      badgePos: { x: 425, y: 528 }
    },
    traveller_bus_nashik: {
      id: "traveller_bus_nashik",
      x: 470,
      y: 410,
      interactX: 470,
      interactY: 412,
      interactRadius: 120,
      building: { x: 335, y: 226, w: 270, h: 122 }, // bus body collision
      signPos: { x: 715, y: 398 },
      badgePos: { x: 470, y: 162 }
    },
    vijay_sir_tuition_9th: {
      id: "vijay_sir_tuition_9th",
      x: 1760,
      y: 788,
      interactX: 1760,
      interactY: 792,
      interactRadius: 118,
      building: { x: 1600, y: 540, w: 320, h: 180 },
      signPos: { x: 1760, y: 735 },
      badgePos: { x: 1760, y: 506 }
    },
    hindi_marathi_diwali: {
      id: "hindi_marathi_diwali",
      x: 1100,
      y: 1320,
      interactX: 1100,
      interactY: 1320,
      interactRadius: 130,
      building: { x: 935, y: 1070, w: 330, h: 160 },
      badgePos: { x: 1100, y: 1030 }
    },
    proposal_night: {
      id: "proposal_night",
      x: 1990,
      y: 382,
      interactX: 1990,
      interactY: 382,
      interactRadius: 140,
      building: { x: 1795, y: 248, w: 390, h: 78 },
      badgePos: { x: 1990, y: 185 }
    },
    chai_treat_stop: {
      id: "chai_treat_stop",
      x: 455,
      y: 1300,
      interactX: 455,
      interactY: 1300,
      interactRadius: 115,
      building: { x: 355, y: 1125, w: 200, h: 115 },
      swing: { x: 260, y: 1185 },
      badgePos: { x: 455, y: 1085 }
    },
    radha_krishna_temple: {
      id: "radha_krishna_temple",
      x: 1760,
      y: 1405,
      interactX: 1760,
      interactY: 1405,
      interactRadius: 165,
      building: { x: 1550, y: 1090, w: 420, h: 225 },
      badgePos: { x: 1760, y: 892 }
    },
    lantern_pier: {
      id: "lantern_pier",
      x: 1370,
      y: 330,
      interactX: 1370,
      interactY: 325,
      interactRadius: 110,
      pier: { x: 1300, y: 235, w: 140, h: 215 },
      arch: { x: 1370, y: 425 },
      badgePos: { x: 1370, y: 198 }
    }
  };

  // Pond (water collision except wooden pier deck)
  const pond = { x: 1370, y: 252, rx: 325, ry: 148 };

  // Solid collision rectangles (buildings + map fence margin)
  const colliders = [
    { x: 292, y: 590, w: 266, h: 132 }, // 7th std home tuition
    { x: 340, y: 252, w: 260, h: 94 },  // Nashik Traveller Bus
    { x: 1602, y: 572, w: 316, h: 144 }, // Vijay Sir's tuition
    { x: 938, y: 1102, w: 324, h: 124 }, // Anjali Ma'am's Tuition house
    { x: 1795, y: 256, w: 390, h: 66 },  // Moonlit train at Proposal stop
    { x: 357, y: 1148, w: 196, h: 90 },  // Chai & Treat stall
    { x: 1554, y: 1125, w: 412, h: 192 }, // Grand Shri Radha Krishna Mandir
    { x: 1068, y: 726, w: 64, h: 52 },  // Central wishing lantern planter
    // Subtle decorative benches
    { x: 958, y: 748, w: 54, h: 20 },
    { x: 1188, y: 748, w: 54, h: 20 }
  ];

  // Scenic paved / stepping-stone paths connecting every landmark
  const paths = [
    // Main horizontal boulevard (7th std <-> Square <-> Vijay Sir)
    { type: "line", x1: 425, y1: 795, x2: 1100, y2: 795, width: 78 },
    { type: "line", x1: 1100, y1: 795, x2: 1760, y2: 795, width: 78 },
    // North-South avenue (Square <-> Anjali Ma'am's Tuition courtyard)
    { type: "line", x1: 1100, y1: 795, x2: 1100, y2: 1320, width: 82 },
    // South promenade: Chai & Treat Stop <-> Anjali Ma'am's Tuition <-> Grand Shri Radha Krishna Mandir
    { type: "line", x1: 455, y1: 1310, x2: 1100, y2: 1320, width: 70 },
    { type: "line", x1: 1100, y1: 1320, x2: 1760, y2: 1405, width: 82 },
    // Scenic curve from 7th Std Tuition south to Chai & Treat Stop
    { type: "quad", x1: 425, y1: 800, cx: 245, cy: 1040, x2: 455, y2: 1300, width: 58 },
    // Scenic eastern curve from Shri Radha Krishna Mandir north toward Vijay Sir & Forever Pier
    { type: "quad", x1: 1760, y1: 1405, cx: 2130, cy: 1120, x2: 1760, y2: 805, width: 68 },
    // Scenic lane from Vijay Sir north-east to Proposal night train stop & east from Pier
    { type: "quad", x1: 1760, y1: 795, cx: 1980, cy: 615, x2: 1990, y2: 392, width: 62 },
    { type: "line", x1: 1445, y1: 445, x2: 1990, y2: 405, width: 52 },
    // Diagonal/curved road from Square to Traveller Bus road
    { type: "quad", x1: 1030, y1: 730, cx: 820, cy: 520, x2: 470, y2: 418, width: 68 },
    // Connector from 7th Std north to Traveller Bus (wide clearance around house corner)
    { type: "quad", x1: 425, y1: 800, cx: 185, cy: 615, x2: 415, y2: 418, width: 58 },
    // Romantic curved lane from Square to Lantern Pier
    { type: "quad", x1: 1140, y1: 725, cx: 1280, cy: 590, x2: 1370, y2: 445, width: 66 },
    // Plaza circles
    { type: "circle", x: 1100, y: 768, r: 115 },
    { type: "circle", x: 425, y: 805, r: 78 },
    { type: "circle", x: 1760, y: 802, r: 86 },
    { type: "circle", x: 1100, y: 1320, r: 112 },
    { type: "circle", x: 455, y: 1300, r: 88 },
    { type: "circle", x: 1760, y: 1405, r: 175 },
    { type: "circle", x: 1990, y: 392, r: 96 }
  ];

  // Decorative wooden lamp posts along paths
  const lamps = [
    { x: 985, y: 722 }, { x: 1215, y: 722 },
    { x: 760, y: 752 }, { x: 560, y: 752 },
    { x: 1410, y: 752 }, { x: 1580, y: 752 },
    { x: 1038, y: 970 }, { x: 1162, y: 970 },
    { x: 975, y: 1275 }, { x: 1225, y: 1275 },
    { x: 765, y: 1280 }, { x: 560, y: 1265 }, { x: 350, y: 1265 },
    { x: 1435, y: 1298 }, { x: 1560, y: 1345 }, { x: 1960, y: 1345 },
    { x: 1545, y: 1495 }, { x: 1975, y: 1495 },
    { x: 2055, y: 1060 },
    { x: 820, y: 550 }, { x: 645, y: 452 },
    { x: 1265, y: 560 }, { x: 1458, y: 445 },
    { x: 1860, y: 382 }, { x: 2120, y: 382 }, { x: 1955, y: 550 },
    { x: 1282, y: 445 }, { x: 1308, y: 245 }, { x: 1432, y: 245 }
  ];

  // Friendly village NPCs
  const npcs = [
    {
      id: "anjali_mam",
      name: "Anjali Ma'am",
      x: 1002,
      y: 1262,
      shirt: "#b8435b",
      shirtTrim: "#ffd875",
      pants: "#7a263a",
      skin: "#d8a07a",
      hair: "#8c8991",
      glasses: true,
      isElderWoman: true,
      lines: [
        "Namaskar bachchon! Welcome back to Hindi & Marathi tuition.",
        "I always noticed how brightly you two smiled coming to class together!",
        "Always stay kind, respectful, and joyful together — God bless you both."
      ]
    },
    {
      id: "vijay_sir",
      name: "Vijay Sir",
      x: 1680,
      y: 768,
      shirt: "#eef2ff",
      pants: "#465169",
      skin: "#d8a07a",
      hair: "#2f2933",
      glasses: true,
      lines: [
        "Welcome back, 9th std batch! Still the brightest pair in class.",
        "No passing secret chits during my lecture... save it for break time!",
        "Proud of you both — keep smiling like this forever."
      ]
    },
    {
      id: "bus_friend_1",
      name: "Bus Buddy",
      x: 618,
      y: 388,
      shirt: "#f48c57",
      pants: "#3a4559",
      skin: "#e0ab86",
      hair: "#2a2026",
      glasses: false,
      lines: [
        "Next stop: Nashik singing audition! Did everyone pack snacks?",
        "This Traveller has the best playlist ever!",
        "Collect the 4 floating musical notes around the bus!"
      ]
    },
    {
      id: "bus_friend_2",
      name: "Choir Friend",
      x: 315,
      y: 392,
      shirt: "#70b9a6",
      pants: "#43445f",
      skin: "#dda37c",
      hair: "#36252a",
      glasses: false,
      lines: [
        "Warm up your vocals — Nashik is just ahead!",
        "Everyone is laughing nonstop on this trip!"
      ]
    },
    {
      id: "pujari_ji",
      name: "Temple Priest",
      x: 1568,
      y: 1396,
      shirt: "#ff9f43",
      pants: "#fff1d0",
      skin: "#d8a07a",
      hair: "#4a3c3a",
      glasses: false,
      isTempleNpc: true,
      lines: [
        "Radhavallabh Shri Harivansh, naam jap karte rehna vaani paath karte rehna isi se hi Shri Radhavallabh lal ji prassann hoyenge. Grahasth mai rehkar uttam bhajan karna. Shri Harivansh 🙏",
        "May Shri Radha Krishna always bless your love with devotion, peace, and endless joy.",
        "Now move forward together with pure hearts! Shri Harivansh."
      ]
    },
    {
      id: "chai_uncle",
      name: "Chai Wala",
      x: 568,
      y: 1264,
      shirt: "#ffd166",
      pants: "#3a4559",
      skin: "#dfa77f",
      hair: "#2f2428",
      glasses: false,
      lines: [
        "Two cutting chais and an extra scoop of Malkin's favourite ice cream coming right up!",
        "This corner sees the best smiles in the whole town!"
      ]
    },
    {
      id: "cat_malkin",
      name: "Tuition Cat",
      kind: "cat",
      x: 590,
      y: 842,
      baseX: 590,
      baseY: 842,
      lines: window.WORLD_STORY.catMessages
    }
  ];

  // Collectibles near landmarks for playful micro-interaction
  const collectibles = [
    // Musical notes around the Nashik Traveller bus
    { id: "note_1", kind: "note", spot: "traveller_bus_nashik", x: 255, y: 398, glyph: "♪", color: "#ffd86b" },
    { id: "note_2", kind: "note", spot: "traveller_bus_nashik", x: 395, y: 446, glyph: "♫", color: "#8bd8ff" },
    { id: "note_3", kind: "note", spot: "traveller_bus_nashik", x: 560, y: 452, glyph: "♪", color: "#ff9eb8" },
    { id: "note_4", kind: "note", spot: "traveller_bus_nashik", x: 695, y: 356, glyph: "♫", color: "#a4f0c0" },
    // Chalk hearts outside 7th std home tuition
    { id: "chalk_1", kind: "heart", spot: "home_tuition_7th", x: 330, y: 818, glyph: "♥", color: "#ffb285" },
    { id: "chalk_2", kind: "heart", spot: "home_tuition_7th", x: 520, y: 812, glyph: "★", color: "#ffe17d" }
  ];

  // Sacred radiant aarti diyas lining Grand Shri Radha Krishna Mandir marble steps & plaza
  const diyas = [];
  for (let i = 0; i < 8; i++) {
    diyas.push({
      x: 1578 + i * 52,
      y: 1328,
      phase: 2 + i * 0.7
    });
  }
  diyas.push({ x: 1672, y: 1388, phase: 0.4 });
  diyas.push({ x: 1848, y: 1388, phase: 1.5 });
  diyas.push({ x: 1656, y: 1446, phase: 2.3 });
  diyas.push({ x: 1864, y: 1446, phase: 3.1 });

  // Generate cozy trees around the village perimeter & meadows (avoiding paths/buildings/pond)
  function isClearForDecor(x, y, pad = 70) {
    if (x < 90 || x > WORLD_W - 90 || y < 80 || y > WORLD_H - 70) return false;
    // Keep Nashik road clear
    if (x > 60 && x < 910 && y > 195 && y < 445) return false;
    // Keep pond clear
    const pdx = (x - pond.x) / (pond.rx + pad);
    const pdy = (y - pond.y) / (pond.ry + pad);
    if (pdx * pdx + pdy * pdy < 1) return false;
    // Keep landmarks clear
    const keepRects = [
      { x: 220, y: 490, w: 420, h: 400 },
      { x: 1520, y: 470, w: 480, h: 420 },
      { x: 860, y: 1000, w: 480, h: 440 },
      { x: 195, y: 1055, w: 430, h: 375 }, // Chai & Treat Garden
      { x: 1450, y: 855, w: 690, h: 760 }, // Grand Shri Radha Krishna Mandir plaza
      { x: 1730, y: 125, w: 530, h: 365 }, // Proposal night train stop
      { x: 920, y: 640, w: 360, h: 280 },
      { x: 1220, y: 380, w: 300, h: 200 }
    ];
    for (const r of keepRects) {
      if (x > r.x - pad * 0.3 && x < r.x + r.w + pad * 0.3 && y > r.y - pad * 0.3 && y < r.y + r.h + pad * 0.3) return false;
    }
    // Keep main paths clear
    if (y > 700 && y < 885 && x > 380 && x < 1800) return false;
    if (y > 1235 && y < 1395 && x > 380 && x < 1840) return false;
    if (x > 1005 && x < 1195 && y > 700 && y < 1380) return false;
    if (x > 180 && x < 395 && y > 400 && y < 1310) return false;
    if (x > 1920 && x < 2190 && y > 790 && y < 1450) return false;
    if (x > 1760 && x < 2060 && y > 360 && y < 800) return false;
    if (x > 1430 && x < 2020 && y > 370 && y < 480) return false;
    if (x > 640 && x < 1070 && y > 440 && y < 740) return false;
    if (x > 1130 && x < 1390 && y > 460 && y < 740) return false;
    return true;
  }

  const trees = [];
  const treeColors = [
    ["#35694e", "#4b8c60", "#72b073"], // lush green
    ["#2f5f4e", "#447e63", "#69a67d"], // deep mango green
    ["#854354", "#bd5e75", "#eb93a5"], // blossom / gulmohar pink
    ["#9e5a2d", "#d4843a", "#f5b858"]  // warm marigold / autumn gold
  ];

  // Hand-placed border framing trees for a picturesque edge
  for (let i = 0; i < 160; i++) {
    const x = 70 + rng() * (WORLD_W - 140);
    const y = 70 + rng() * (WORLD_H - 130);
    if (!isClearForDecor(x, y, 52)) continue;
    let tooClose = false;
    for (const t of trees) {
      if (Math.hypot(t.x - x, t.y - y) < 88) {
        tooClose = true;
        break;
      }
    }
    if (tooClose) continue;
    const paletteIdx = rng() < 0.16 ? 2 : (rng() < 0.14 ? 3 : (rng() < 0.5 ? 0 : 1));
    trees.push({
      x,
      y,
      r: 30 + rng() * 14,
      palette: treeColors[paletteIdx],
      swayPhase: rng() * Math.PI * 2,
      blossom: paletteIdx === 2
    });
  }
  trees.sort((a, b) => a.y - b.y);

  // Scatter delicate wildflowers & clover tufts across the meadow
  const flowers = [];
  const flowerPalette = ["#fff3c4", "#ff9fb5", "#ffbe55", "#f5d7ff", "#9ce8d6"];
  for (let i = 0; i < 240; i++) {
    const x = 80 + rng() * (WORLD_W - 160);
    const y = 80 + rng() * (WORLD_H - 150);
    if (!isClearForDecor(x, y, 16)) continue;
    flowers.push({
      x,
      y,
      color: flowerPalette[Math.floor(rng() * flowerPalette.length)],
      size: 2.5 + rng() * 2.5,
      phase: rng() * Math.PI * 2
    });
  }

  // Pond lotus pads
  const lotusPads = [
    { x: 1145, y: 245, r: 16, flower: true },
    { x: 1190, y: 292, r: 12, flower: false },
    { x: 1228, y: 215, r: 15, flower: true },
    { x: 1515, y: 235, r: 16, flower: true },
    { x: 1560, y: 290, r: 13, flower: false },
    { x: 1495, y: 325, r: 14, flower: true },
    { x: 1615, y: 240, r: 11, flower: false },
    { x: 1125, y: 315, r: 12, flower: true }
  ];

  // Guide trail polyline from spawn / current area to target spot
  const guidePoints = {
    home_tuition_7th: [{ x: 1000, y: 795 }, { x: 740, y: 795 }, { x: 425, y: 800 }],
    traveller_bus_nashik: [{ x: 1030, y: 730 }, { x: 820, y: 550 }, { x: 520, y: 420 }],
    vijay_sir_tuition_9th: [{ x: 1180, y: 795 }, { x: 1480, y: 795 }, { x: 1760, y: 792 }],
    hindi_marathi_diwali: [{ x: 1100, y: 845 }, { x: 1100, y: 1080 }, { x: 1100, y: 1320 }],
    proposal_night: [{ x: 1760, y: 795 }, { x: 1960, y: 580 }, { x: 1990, y: 382 }],
    chai_treat_stop: [{ x: 960, y: 1320 }, { x: 700, y: 1315 }, { x: 455, y: 1300 }],
    radha_krishna_temple: [{ x: 1240, y: 1320 }, { x: 1500, y: 1320 }, { x: 1760, y: 1320 }],
    lantern_pier: [{ x: 1140, y: 725 }, { x: 1275, y: 575 }, { x: 1370, y: 335 }]
  };

  // Bespoke illustrated SVG postcards for every memory (used if no custom photo is provided)
  function getPostcardSVG(id) {
    if (id === "home_tuition_7th") {
      return `
      <svg viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f7b267"/><stop offset="100%" stop-color="#f4845f"/>
          </linearGradient>
        </defs>
        <rect width="600" height="220" fill="url(#g1)"/>
        <circle cx="485" cy="58" r="34" fill="#fff2b2" opacity="0.88"/>
        <rect x="0" y="160" width="600" height="60" fill="#5e4b3c"/>
        <rect x="115" y="70" width="220" height="96" rx="6" fill="#fff1d6" stroke="#8a5a44" stroke-width="5"/>
        <rect x="128" y="84" width="128" height="66" rx="4" fill="#2d4c3e" stroke="#6f4e37" stroke-width="4"/>
        <text x="192" y="114" fill="#fff7d6" font-family="Georgia,serif" font-size="14" text-anchor="middle">7th Std</text>
        <text x="192" y="134" fill="#ffd6a5" font-family="Georgia,serif" font-size="11" text-anchor="middle">First Hello ♥</text>
        <polygon points="100,74 225,26 350,74" fill="#b5523b"/>
        <rect x="275" y="102" width="44" height="64" rx="4" fill="#8d5524"/>
        <circle cx="290" cy="134" r="3" fill="#ffd166"/>
        <rect x="380" y="128" width="90" height="10" rx="3" fill="#9c6644"/>
        <rect x="392" y="138" width="8" height="24" fill="#6f4e37"/>
        <rect x="450" y="138" width="8" height="24" fill="#6f4e37"/>
        <rect x="396" y="116" width="22" height="12" rx="2" fill="#ffe5ec" stroke="#d95980"/>
        <rect x="430" y="116" width="22" height="12" rx="2" fill="#dff4f0" stroke="#3c9d90"/>
        <text x="424" y="96" fill="#fff5d6" font-size="22" text-anchor="middle">♥</text>
        <circle cx="80" cy="160" r="24" fill="#4f8256"/><rect x="75" y="162" width="10" height="22" fill="#5e3d29"/>
        <circle cx="535" cy="155" r="28" fill="#4f8256"/><rect x="530" y="158" width="10" height="24" fill="#5e3d29"/>
      </svg>`;
    }
    if (id === "traveller_bus_nashik") {
      return `
      <svg viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2c3e6b"/><stop offset="60%" stop-color="#7c8ec9"/><stop offset="100%" stop-color="#f6c28b"/>
          </linearGradient>
        </defs>
        <rect width="600" height="220" fill="url(#g2)"/>
        <path d="M0 155 Q120 90 250 140 T520 120 L600 145 L600 220 L0 220Z" fill="#44527a"/>
        <rect x="0" y="168" width="600" height="52" fill="#2d3247"/>
        <line x1="20" y1="194" x2="580" y2="194" stroke="#ffd878" stroke-width="4" stroke-dasharray="28 22"/>
        <rect x="465" y="114" width="66" height="40" rx="6" fill="#fff7e2" stroke="#364466" stroke-width="3"/>
        <rect x="494" y="154" width="8" height="20" fill="#6f7b99"/>
        <text x="498" y="139" fill="#2d3b5c" font-family="sans-serif" font-weight="bold" font-size="11" text-anchor="middle">NASHIK →</text>
        <!-- Tempo Traveller -->
        <rect x="135" y="92" width="250" height="78" rx="18" fill="#fff7e8" stroke="#3b4d70" stroke-width="3"/>
        <rect x="138" y="138" width="244" height="14" fill="#f39c4b"/>
        <rect x="138" y="152" width="244" height="6" fill="#3a7bd5"/>
        <rect x="155" y="106" width="44" height="26" rx="4" fill="#ffd99a"/>
        <rect x="208" y="106" width="44" height="26" rx="4" fill="#ffd99a"/>
        <rect x="261" y="106" width="44" height="26" rx="4" fill="#ffd99a"/>
        <rect x="314" y="106" width="54" height="26" rx="6" fill="#8fd3ff"/>
        <rect x="165" y="79" width="175" height="13" rx="3" fill="#465878"/>
        <rect x="180" y="68" width="38" height="12" rx="3" fill="#eb6d8d"/>
        <rect x="226" y="65" width="44" height="15" rx="3" fill="#49b8a9"/>
        <circle cx="192" cy="170" r="18" fill="#1e2230"/><circle cx="192" cy="170" r="8" fill="#c7d0e0"/>
        <circle cx="332" cy="170" r="18" fill="#1e2230"/><circle cx="332" cy="170" r="8" fill="#c7d0e0"/>
        <polygon points="384,152 440,136 440,174 384,162" fill="#ffe699" opacity="0.5"/>
        <text x="205" y="48" fill="#ffe285" font-size="24">♪</text>
        <text x="295" y="40" fill="#ff9eb8" font-size="26">♫</text>
        <text x="385" y="54" fill="#99e4ff" font-size="22">♪</text>
        <text x="115" y="62" fill="#b4f2cc" font-size="20">♫</text>
      </svg>`;
    }
    if (id === "vijay_sir_tuition_9th") {
      return `
      <svg viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#2c6e59"/><stop offset="100%" stop-color="#1f493e"/>
          </linearGradient>
        </defs>
        <rect width="600" height="220" fill="#f5e6c8"/>
        <rect x="52" y="28" width="496" height="145" rx="10" fill="url(#g3)" stroke="#8b5a2b" stroke-width="10"/>
        <text x="300" y="76" fill="#fff9db" font-family="Georgia,serif" font-size="26" font-weight="bold" text-anchor="middle">Vijay Sir's Tuition Classes</text>
        <line x1="120" y1="92" x2="480" y2="92" stroke="#cfe8d5" stroke-width="2" stroke-dasharray="6 6"/>
        <text x="300" y="124" fill="#a8f0c2" font-family="Georgia,serif" font-size="18" text-anchor="middle">9th Std — Where Our Real Journey Began</text>
        <text x="300" y="152" fill="#ffd29d" font-size="16" text-anchor="middle">✦  ♥  ✦  ♥  ✦</text>
        <rect x="44" y="176" width="512" height="16" rx="4" fill="#9c6644"/>
        <rect x="110" y="166" width="28" height="10" rx="2" fill="#fff"/>
        <rect x="430" y="164" width="60" height="12" rx="2" fill="#ffe1ea" stroke="#d95980"/>
        <circle cx="490" cy="48" r="7" fill="#ffd966" opacity="0.6"/>
        <circle cx="96" cy="52" r="5" fill="#ffd966" opacity="0.5"/>
      </svg>`;
    }
    if (id === "chai_treat_stop") {
      return `
      <svg viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="g5" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#f8b498"/><stop offset="60%" stop-color="#ffd9c4"/><stop offset="100%" stop-color="#7fa987"/>
          </linearGradient>
        </defs>
        <rect width="600" height="220" fill="url(#g5)"/>
        <circle cx="110" cy="54" r="30" fill="#fff4c2" opacity="0.88"/>
        <!-- Fairy light string -->
        <path d="M40 38 Q300 84 560 38" fill="none" stroke="#6c4d4d" stroke-width="2"/>
        <circle cx="140" cy="54" r="5" fill="#ffe580"/><circle cx="220" cy="63" r="5" fill="#ff9eb8"/>
        <circle cx="300" cy="66" r="5" fill="#ffe580"/><circle cx="380" cy="63" r="5" fill="#ff9eb8"/>
        <circle cx="460" cy="54" r="5" fill="#ffe580"/>
        <!-- Cozy chai cart -->
        <rect x="215" y="114" width="170" height="62" rx="10" fill="#fff3e0" stroke="#9e5a63" stroke-width="4"/>
        <polygon points="200,116 300,76 400,116" fill="#eb6d8d" stroke="#a63c5b" stroke-width="3"/>
        <rect x="230" y="96" width="140" height="22" rx="6" fill="#63263d"/>
        <text x="300" y="111" fill="#ffe6a7" font-family="Georgia,serif" font-size="11" font-weight="bold" text-anchor="middle">Malkin's Treat Stop</text>
        <!-- Two steaming cups of chai & ice cream cone -->
        <rect x="256" y="132" width="18" height="20" rx="4" fill="#d97e24"/>
        <rect x="282" y="132" width="18" height="20" rx="4" fill="#d97e24"/>
        <path d="M262 128 Q266 120 262 114" fill="none" stroke="#fff" stroke-width="2"/>
        <path d="M289 128 Q293 120 289 114" fill="none" stroke="#fff" stroke-width="2"/>
        <polygon points="334,154 344,132 354,154" fill="#e6a96b"/>
        <circle cx="344" cy="129" r="9" fill="#ff9eb8"/>
        <circle cx="344" cy="120" r="7" fill="#fff6d6"/>
        <!-- Wheels -->
        <circle cx="242" cy="178" r="14" fill="#46323c"/><circle cx="358" cy="178" r="14" fill="#46323c"/>
        <!-- Wooden Jhula swing silhouette -->
        <line x1="88" y1="88" x2="152" y2="88" stroke="#6f462d" stroke-width="6"/>
        <line x1="100" y1="88" x2="100" y2="156" stroke="#8a5a44" stroke-width="3"/>
        <line x1="140" y1="88" x2="140" y2="156" stroke="#8a5a44" stroke-width="3"/>
        <rect x="92" y="156" width="56" height="9" rx="3" fill="#6f462d"/>
        <text x="480" y="142" fill="#fff" font-size="22" text-anchor="middle">♥</text>
      </svg>`;
    }
    if (id === "radha_krishna_temple") {
      return `
      <svg viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="divineSky" cx="50%" cy="46%" r="72%">
            <stop offset="0%" stop-color="#fffdf0"/>
            <stop offset="32%" stop-color="#ffe794"/>
            <stop offset="72%" stop-color="#f7b267"/>
            <stop offset="100%" stop-color="#d97254"/>
          </radialGradient>
          <radialGradient id="prabha" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fffef5" stop-opacity="1"/>
            <stop offset="55%" stop-color="#ffd966" stop-opacity="0.72"/>
            <stop offset="100%" stop-color="#ffaa33" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <!-- Bright, luminous divine morning sky -->
        <rect width="600" height="220" fill="url(#divineSky)"/>
        <!-- Sunburst rays radiating behind the Mandir -->
        <g stroke="#fff8d6" stroke-width="5" opacity="0.48">
          <line x1="300" y1="115" x2="80" y2="10"/><line x1="300" y1="115" x2="180" y2="0"/>
          <line x1="300" y1="115" x2="300" y2="0"/><line x1="300" y1="115" x2="420" y2="0"/>
          <line x1="300" y1="115" x2="520" y2="10"/><line x1="300" y1="115" x2="20" y2="95"/>
          <line x1="300" y1="115" x2="580" y2="95"/>
        </g>
        <!-- Temple marble floor & golden steps -->
        <rect x="0" y="182" width="600" height="38" fill="#f7e4c6"/>
        <rect x="145" y="170" width="310" height="14" rx="3" fill="#fff5e0" stroke="#c98d44" stroke-width="2"/>
        <!-- Grand glowing temple arch frame -->
        <rect x="135" y="24" width="330" height="150" rx="18" fill="#fff8e8" stroke="#d49335" stroke-width="5"/>
        <path d="M175 172 L175 88 Q300 10 425 88 L425 172 Z" fill="#fff2cc" stroke="#e09f2d" stroke-width="4"/>
        <!-- Marigold garland across arch -->
        <g fill="#ff9914">
          <circle cx="195" cy="94" r="6"/><circle cx="218" cy="72" r="6"/><circle cx="246" cy="54" r="6"/>
          <circle cx="273" cy="44" r="6"/><circle cx="300" cy="41" r="6"/><circle cx="327" cy="44" r="6"/>
          <circle cx="354" cy="54" r="6"/><circle cx="382" cy="72" r="6"/><circle cx="405" cy="94" r="6"/>
        </g>
        <!-- Divine radiant Prabhamandal halo behind Shri Radha Krishna -->
        <circle cx="300" cy="112" r="88" fill="url(#prabha)"/>
        <!-- Decorative brass bells -->
        <circle cx="196" cy="108" r="7" fill="#ffd166" stroke="#b37414" stroke-width="1.5"/>
        <circle cx="404" cy="108" r="7" fill="#ffd166" stroke="#b37414" stroke-width="1.5"/>

        <!-- SHRI KRISHNA (Left) -->
        <!-- Golden Pitambara dhoti & waist sash -->
        <path d="M236 172 L246 116 L282 116 L294 172 Z" fill="#ffbe0b" stroke="#e07a16" stroke-width="2.5"/>
        <!-- Shyam sky-blue torso -->
        <rect x="247" y="114" width="34" height="32" rx="10" fill="#5da9e9"/>
        <!-- Vaijayanti marigold garland -->
        <path d="M249 118 Q264 146 279 118" fill="none" stroke="#fff3b0" stroke-width="4"/>
        <!-- Graceful Shyam face -->
        <circle cx="264" cy="101" r="15" fill="#63b3ed" stroke="#3c7bb8" stroke-width="1"/>
        <!-- Dark curls, golden mukut & glowing emerald peacock feather (Mor-Pankh)! -->
        <path d="M249 100 Q248 84 279 86 Q281 99 277 109 L274 94 L254 94 Z" fill="#1e2438"/>
        <polygon points="251,90 264,70 277,90" fill="#ffd166" stroke="#b57414" stroke-width="1.5"/>
        <ellipse cx="252" cy="68" rx="7" ry="11" transform="rotate(-24 252 68)" fill="#1ca3a6" stroke="#ffd166" stroke-width="2"/>
        <circle cx="252" cy="68" r="3.2" fill="#1d2d6b"/>
        <!-- Golden Tilak, serene eyes & gentle smile -->
        <line x1="264" y1="91" x2="264" y2="97" stroke="#fff6cf" stroke-width="2"/>
        <circle cx="259" cy="101" r="1.8" fill="#1a1f36"/><circle cx="269" cy="101" r="1.8" fill="#1a1f36"/>
        <path d="M259 108 Q264 112 269 108" fill="none" stroke="#1e2438" stroke-width="1.5"/>
        <!-- Iconic Golden Bansuri (Flute) held across hands -->
        <line x1="232" y1="128" x2="295" y2="117" stroke="#ffd166" stroke-width="5" stroke-linecap="round"/>
        <line x1="232" y1="128" x2="295" y2="117" stroke="#fff8d6" stroke-width="1.6" stroke-linecap="round"/>

        <!-- SHRI RADHA RANI (Right) -->
        <!-- Flowing Rani-pink & gold lehenga & odhani -->
        <path d="M308 172 L320 118 L352 118 L366 172 Z" fill="#e63973" stroke="#ffd166" stroke-width="2.5"/>
        <path d="M356 120 Q368 138 362 158" fill="none" stroke="#ffd166" stroke-width="4"/>
        <!-- Arms & pink lotus -->
        <path d="M348 124 L334 138" stroke="#ffdab3" stroke-width="6" stroke-linecap="round"/>
        <circle cx="332" cy="134" r="6" fill="#ff9eb8"/>
        <!-- Neck & graceful face -->
        <circle cx="336" cy="103" r="15" fill="#ffe2c2" stroke="#d99f6c" stroke-width="1"/>
        <!-- Dark hair, golden crown & mang-tikka -->
        <path d="M321 102 Q322 82 351 88 Q352 100 350 114 L346 96 L326 96 Z" fill="#2d1b2e"/>
        <polygon points="324,92 336,74 348,92" fill="#ffd166" stroke="#b57414" stroke-width="1.5"/>
        <circle cx="336" cy="95" r="2.2" fill="#e63973"/>
        <circle cx="331" cy="103" r="1.8" fill="#2d1b2e"/><circle cx="341" cy="103" r="1.8" fill="#2d1b2e"/>
        <path d="M331 110 Q336 114 341 110" fill="none" stroke="#c9466e" stroke-width="1.5"/>
        <!-- Flower garland -->
        <path d="M322 121 Q336 142 350 121" fill="none" stroke="#ff9f1c" stroke-width="4"/>

        <!-- Lotus & glowing aarti diyas -->
        <ellipse cx="176" cy="166" rx="11" ry="5" fill="#c96f32"/><polygon points="176,144 170,163 182,163" fill="#fff078"/>
        <ellipse cx="424" cy="166" rx="11" ry="5" fill="#c96f32"/><polygon points="424,144 418,163 430,163" fill="#fff078"/>
        <text x="300" y="205" fill="#6b2e19" font-family="Georgia,serif" font-size="14" font-weight="bold" text-anchor="middle">Radhe Radhe • Shri Radha Krishna Darshan &amp; Blessings</text>
      </svg>`;
    }
    if (id === "hindi_marathi_diwali") {
      // Cozy Hindi & Marathi Home Tuition postcard (Anjali Ma'am) — no proposal refs here!
      return `
      <svg viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="anjaliSky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#8b5e8c"/><stop offset="62%" stop-color="#d49aa9"/><stop offset="100%" stop-color="#f7cfa8"/>
          </linearGradient>
        </defs>
        <rect width="600" height="220" fill="url(#anjaliSky)"/>
        <rect x="0" y="168" width="600" height="52" fill="#5e4b52"/>
        <!-- Cozy cream tuition veranda -->
        <rect x="135" y="74" width="330" height="100" rx="10" fill="#fff2de" stroke="#6f4e42" stroke-width="4"/>
        <polygon points="118,78 300,26 482,78" fill="#6c4b6e" stroke="#452f47" stroke-width="3"/>
        <rect x="188" y="48" width="224" height="28" rx="8" fill="#4a324d" stroke="#ffd97d" stroke-width="2"/>
        <text x="300" y="66" fill="#fff8dc" font-family="sans-serif" font-weight="bold" font-size="13" text-anchor="middle">Anjali Ma'am • हिंदी • मराठी</text>
        <!-- Warm windows & doorway -->
        <rect x="164" y="100" width="60" height="44" rx="6" fill="#ffe09a" stroke="#7a4e36" stroke-width="3"/>
        <rect x="376" y="100" width="60" height="44" rx="6" fill="#ffe09a" stroke="#7a4e36" stroke-width="3"/>
        <rect x="270" y="108" width="60" height="66" rx="6" fill="#7a4e36"/>
        <!-- Two notebooks resting on the veranda desk -->
        <rect x="155" y="156" width="54" height="18" rx="3" fill="#ffe1eb" stroke="#a63c5b" stroke-width="2"/>
        <text x="182" y="169" fill="#63263d" font-size="9" font-weight="bold" text-anchor="middle">हिंदी</text>
        <rect x="391" y="156" width="54" height="18" rx="3" fill="#dff4f0" stroke="#2d7a6f" stroke-width="2"/>
        <text x="418" y="169" fill="#1d544d" font-size="9" font-weight="bold" text-anchor="middle">मराठी</text>
        <text x="300" y="202" fill="#fff7e2" font-family="Georgia,serif" font-size="12" text-anchor="middle">Where we quietly grew closer every afternoon ♥</text>
      </svg>`;
    }
    // proposal_night: Split-scene Snapchat Proposal postcard: 7:00 PM Home <-> 12:38 AM Night Train to Wedding
    return `
    <svg viewBox="0 0 600 220" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="nightLeft" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#2b3159"/><stop offset="65%" stop-color="#6b4e71"/><stop offset="100%" stop-color="#d4936a"/>
        </linearGradient>
        <linearGradient id="nightRight" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#111633"/><stop offset="70%" stop-color="#222a54"/><stop offset="100%" stop-color="#3d3966"/>
        </linearGradient>
      </defs>
      <!-- Left half: 7:00 PM Home -->
      <rect x="0" y="0" width="298" height="220" fill="url(#nightLeft)"/>
      <!-- Right half: 12:38 AM Wedding Train -->
      <rect x="302" y="0" width="298" height="220" fill="url(#nightRight)"/>
      <!-- Center glowing dashed divider -->
      <line x1="300" y1="0" x2="300" y2="220" stroke="#ffe580" stroke-width="3" stroke-dasharray="6 6" opacity="0.7"/>

      <!-- Left scene: Cozy Home Window & Snapchat 7:00 PM -->
      <text x="150" y="24" fill="#ffe8b3" font-family="sans-serif" font-weight="bold" font-size="11" text-anchor="middle">7:00 PM • At Home</text>
      <rect x="78" y="102" width="144" height="84" rx="8" fill="#fff0d4" stroke="#6f4e37" stroke-width="3"/>
      <polygon points="68,104 150,58 232,104" fill="#8e4b52"/>
      <rect x="122" y="124" width="56" height="44" rx="6" fill="#ffd98a" stroke="#6f4e37" stroke-width="3"/>
      <!-- Glowing Snapchat-yellow message bubble -->
      <rect x="64" y="34" width="172" height="32" rx="14" fill="#fffc59" stroke="#d4b31c" stroke-width="2"/>
      <text x="150" y="54" fill="#2c2420" font-family="sans-serif" font-weight="bold" font-size="12" text-anchor="middle">"I love you" ♥</text>
      <text x="150" y="206" fill="#fff5d6" font-family="Georgia,serif" font-size="11" text-anchor="middle">Sent on Snapchat at 7:00 PM</text>

      <!-- Right scene: Stars, Moon & Night Train -->
      <circle cx="536" cy="40" r="14" fill="#fff2b2" opacity="0.9"/>
      <circle cx="542" cy="36" r="12" fill="#171d40"/>
      <circle cx="348" cy="34" r="2" fill="#fff5cc"/><circle cx="486" cy="28" r="1.8" fill="#ffd97d"/>
      <circle cx="430" cy="48" r="2.2" fill="#fff5cc"/><circle cx="566" cy="78" r="1.6" fill="#ffd97d"/>
      <text x="448" y="24" fill="#ffe8b3" font-family="sans-serif" font-weight="bold" font-size="11" text-anchor="middle">12:38 AM • On Train to Wedding</text>

      <!-- Two adorable midnight reply bubbles -->
      <rect x="330" y="42" width="132" height="28" rx="12" fill="#fff7fa" stroke="#eb6d8d" stroke-width="2"/>
      <text x="396" y="60" fill="#8f2d4f" font-family="sans-serif" font-weight="bold" font-size="11.5" text-anchor="middle">"still confused"</text>

      <rect x="408" y="76" width="122" height="28" rx="12" fill="#ff6b93" stroke="#fff2b2" stroke-width="2"/>
      <text x="469" y="94" fill="#ffffff" font-family="sans-serif" font-weight="bold" font-size="12" text-anchor="middle">"but yes" ♥</text>

      <!-- Night Train Silhouette & warm lit windows -->
      <line x1="302" y1="184" x2="600" y2="184" stroke="#8f98b8" stroke-width="4"/>
      <line x1="302" y1="190" x2="600" y2="190" stroke="#535c7d" stroke-width="3" stroke-dasharray="10 8"/>
      <!-- Coach 1 -->
      <rect x="322" y="132" width="118" height="46" rx="8" fill="#3a4c7a" stroke="#b9c6e8" stroke-width="2"/>
      <rect x="336" y="144" width="20" height="16" rx="3" fill="#ffe08a"/>
      <rect x="368" y="144" width="20" height="16" rx="3" fill="#ffe08a"/>
      <rect x="400" y="144" width="20" height="16" rx="3" fill="#ffe08a"/>
      <!-- Coach 2 (Engine) -->
      <rect x="448" y="132" width="116" height="46" rx="10" fill="#46598f" stroke="#b9c6e8" stroke-width="2"/>
      <rect x="462" y="144" width="20" height="16" rx="3" fill="#ffe08a"/>
      <rect x="494" y="144" width="20" height="16" rx="3" fill="#ffe08a"/>
      <rect x="526" y="142" width="28" height="20" rx="4" fill="#8fd3ff"/>
      <polygon points="564,162 598,150 598,180 564,172" fill="#ffe580" opacity="0.45"/>
      <!-- Wheels -->
      <circle cx="344" cy="180" r="6" fill="#181c2e"/><circle cx="418" cy="180" r="6" fill="#181c2e"/>
      <circle cx="470" cy="180" r="6" fill="#181c2e"/><circle cx="542" cy="180" r="6" fill="#181c2e"/>
      <text x="450" y="206" fill="#ffd9e6" font-family="Georgia,serif" font-size="11" text-anchor="middle">Best midnight message ever ♥</text>
    </svg>`;
  }

  window.WORLD_DATA = {
    WORLD_W,
    WORLD_H,
    spots,
    pond,
    colliders,
    paths,
    lamps,
    npcs,
    collectibles,
    diyas,
    trees,
    flowers,
    lotusPads,
    guidePoints,
    getPostcardSVG
  };
})();
