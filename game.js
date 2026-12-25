// ============================================================
//  OUR LITTLE WORLD — Main Game Engine & Cozy Renderer
// ============================================================

(function () {
  const STORY = window.WORLD_STORY;
  const WORLD = window.WORLD_DATA;
  const AUDIO = window.CozyAudio;
  const SAVE_KEY = "our_little_world_meethudi_v1";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  // UI refs
  const titleOverlay = document.getElementById("titleOverlay");
  const p1NameInput = document.getElementById("p1NameInput");
  const p2NameInput = document.getElementById("p2NameInput");
  const modeCoopBtn = document.getElementById("modeCoopBtn");
  const modeSoloBtn = document.getElementById("modeSoloBtn");
  const modeOnlineBtn = document.getElementById("modeOnlineBtn");
  const inviteBox = document.getElementById("inviteBox");
  const inviteStatus = document.getElementById("inviteStatus");
  const shareInviteBtn = document.getElementById("shareInviteBtn");
  const copyInviteBtn = document.getElementById("copyInviteBtn");
  const joinRow = document.getElementById("joinRow");
  const joinCodeInput = document.getElementById("joinCodeInput");
  const joinCodeBtn = document.getElementById("joinCodeBtn");
  const onlinePill = document.getElementById("onlinePill");
  const onlinePillText = document.getElementById("onlinePillText");
  const pingBtn = document.getElementById("pingBtn");
  const startBtn = document.getElementById("startBtn");
  const ONLINE = window.OnlineCoop;

  const hud = document.getElementById("hud");
  const lanternSlots = document.getElementById("lanternSlots");
  const progressText = document.getElementById("progressText");
  const objectiveText = document.getElementById("objectiveText");
  const fullscreenBtn = document.getElementById("fullscreenBtn");
  const zoomOutBtn = document.getElementById("zoomOutBtn");
  const zoomInBtn = document.getElementById("zoomInBtn");
  const zoomSlider = document.getElementById("zoomSlider");
  const rotateOverlay = document.getElementById("rotateOverlay");
  const enterLandscapeBtn = document.getElementById("enterLandscapeBtn");
  const dismissRotateBtn = document.getElementById("dismissRotateBtn");
  const journalBtn = document.getElementById("journalBtn");
  const modeToggleBtn = document.getElementById("modeToggleBtn");
  const soundBtn = document.getElementById("soundBtn");
  const helpBtn = document.getElementById("helpBtn");

  const bottomBar = document.getElementById("bottomBar");
  const interactBtn = document.getElementById("interactBtn");
  const interactIcon = document.getElementById("interactIcon");
  const interactLabel = document.getElementById("interactLabel");
  const holdHandsBtn = document.getElementById("holdHandsBtn");
  const hugBtn = document.getElementById("hugBtn");
  const lanternBtn = document.getElementById("lanternBtn");

  const touchControls = document.getElementById("touchControls");
  const touchSwitchPlayer = document.getElementById("touchSwitchPlayer");
  const touchInteractBtn = document.getElementById("touchInteractBtn");

  const toastEl = document.getElementById("toast");
  const npcBanner = document.getElementById("npcBanner");
  const npcNameEl = document.getElementById("npcName");
  const npcLineEl = document.getElementById("npcLine");

  const memoryModal = document.getElementById("memoryModal");
  const postcardVisual = document.getElementById("postcardVisual");
  const memEra = document.getElementById("memEra");
  const memBadge = document.getElementById("memBadge");
  const memTitle = document.getElementById("memTitle");
  const memStory = document.getElementById("memStory");
  const memDialogue = document.getElementById("memDialogue");
  const memActionBtn = document.getElementById("memActionBtn");

  const letterModal = document.getElementById("letterModal");
  const letterTitle = document.getElementById("letterTitle");
  const letterBody = document.getElementById("letterBody");
  const letterSignoff = document.getElementById("letterSignoff");
  const launchWishBtn = document.getElementById("launchWishBtn");
  const openCouponsFromLetterBtn = document.getElementById("openCouponsFromLetterBtn");

  const journalModal = document.getElementById("journalModal");
  const memoriesTab = document.getElementById("memoriesTab");
  const couponsTab = document.getElementById("couponsTab");
  const resetProgressBtn = document.getElementById("resetProgressBtn");

  const helpModal = document.getElementById("helpModal");
  const p1HelpInput = document.getElementById("p1HelpInput");
  const p2HelpInput = document.getElementById("p2HelpInput");
  const saveNamesBtn = document.getElementById("saveNamesBtn");

  // Save state
  const state = {
    started: false,
    mode: "solo", // "online" | "solo" | "coop"
    onlineRole: "p1",
    onlineConnected: false,
    pendingRoomCode: "",
    touchControlTarget: "both", // "both" | "p1" | "p2"
    p1Name: STORY.defaultP1Name,
    p2Name: STORY.defaultP2Name,
    unlockedMemories: [],
    collectedIds: [],
    redeemedCoupons: [],
    holdingHands: false,
    finaleUnlockedToastShown: false,
    lanternCount: 0,
    starlightLit: false,
    modalOpen: false
  };

  function loadSave() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved.p1Name) state.p1Name = String(saved.p1Name).slice(0, 16);
      if (saved.p2Name) state.p2Name = String(saved.p2Name).slice(0, 16);
      if (saved.mode === "coop" || saved.mode === "solo") state.mode = saved.mode;
      if (Array.isArray(saved.unlockedMemories)) state.unlockedMemories = saved.unlockedMemories;
      if (Array.isArray(saved.collectedIds)) state.collectedIds = saved.collectedIds;
      if (Array.isArray(saved.redeemedCoupons)) state.redeemedCoupons = saved.redeemedCoupons;
      if (saved.starlightLit) state.starlightLit = true;
      if (saved.finaleUnlockedToastShown) state.finaleUnlockedToastShown = true;
    } catch (_) {}
  }

  function persistSave() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        p1Name: state.p1Name,
        p2Name: state.p2Name,
        mode: state.mode,
        unlockedMemories: state.unlockedMemories,
        collectedIds: state.collectedIds,
        redeemedCoupons: state.redeemedCoupons,
        starlightLit: state.starlightLit,
        finaleUnlockedToastShown: state.finaleUnlockedToastShown
      }));
    } catch (_) {}
  }

  loadSave();
  p1NameInput.value = state.p1Name;
  p2NameInput.value = state.p2Name;

  // Players spawn right in front of the grand glowing Shri Radha Krishna Mandir!
  const players = [
    {
      id: "p1",
      x: 1718,
      y: 1445,
      vx: 0,
      vy: 0,
      facing: "up",
      walkPhase: 0,
      hopTimer: 0,
      stepTimer: 0,
      shirt: "#3c9d90",
      shirtTrim: "#8ce0d2",
      pants: "#2d3b55",
      hair: "#2b2126",
      skin: "#e3af89",
      hasCrown: false
    },
    {
      id: "p2",
      x: 1802,
      y: 1445,
      vx: 0,
      vy: 0,
      facing: "up",
      walkPhase: 0,
      hopTimer: 0,
      stepTimer: 0,
      shirt: "#e66789",
      shirtTrim: "#ffd875",
      pants: "#8b3658",
      hair: "#261c22",
      skin: "#e9b995",
      hasCrown: true
    }
  ];

  // Camera
  const cam = { x: 1100, y: 800, zoom: 1 };
  let vw = window.innerWidth;
  let vh = window.innerHeight;

  let rotateDismissed = false;
  let userZoom = null; // null = ultra-wide auto default; number = manual slider/pinch zoom
  try {
    const savedZ = parseFloat(localStorage.getItem("olw_zoom_v1") || "");
    if (Number.isFinite(savedZ) && savedZ >= 0.3 && savedZ <= 1.4) userZoom = savedZ;
  } catch (_) {}

  function getMinFitZoom() {
    return Math.max(vw / WORLD.WORLD_W, vh / WORLD.WORLD_H);
  }

  function applyUserZoom(val, showFeedback = false) {
    const minZ = getMinFitZoom();
    const clamped = Math.max(minZ, Math.min(1.4, val));
    userZoom = clamped;
    if (zoomSlider) {
      zoomSlider.min = minZ.toFixed(2);
      zoomSlider.value = clamped.toFixed(2);
    }
    try { localStorage.setItem("olw_zoom_v1", clamped.toFixed(2)); } catch (_) {}
    if (showFeedback) {
      showToast(`🔍 Zoom: ${Math.round(clamped * 100)}%`, 1100);
    }
  }

  function isMobileDevice() {
    return window.matchMedia("(pointer: coarse)").matches || /android|iphone|ipad|ipod/i.test(navigator.userAgent);
  }

  function updateRotatePrompt() {
    const isPortrait = window.innerHeight > window.innerWidth;
    const shouldShow = isMobileDevice() && isPortrait && !rotateDismissed && !state.modalOpen;
    rotateOverlay.classList.toggle("hidden", !shouldShow);
  }

  async function enterFullscreenLandscape() {
    try {
      const el = document.documentElement;
      const req = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
      if (req && !document.fullscreenElement && !document.webkitFullscreenElement) {
        await Promise.resolve(req.call(el, { navigationUI: "hide" })).catch(() => {});
      }
    } catch (_) {}
    try {
      if (screen.orientation && screen.orientation.lock) {
        await screen.orientation.lock("landscape").catch(() => {});
      }
    } catch (_) {}
    setTimeout(() => {
      resize();
      updateRotatePrompt();
    }, 180);
  }

  async function toggleFullscreenLandscape() {
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      try {
        const ex = document.exitFullscreen || document.webkitExitFullscreen;
        if (ex) await ex.call(document);
      } catch (_) {}
    } else {
      await enterFullscreenLandscape();
    }
    setTimeout(resize, 180);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    vw = window.visualViewport ? Math.round(window.visualViewport.width) : window.innerWidth;
    vh = window.visualViewport ? Math.round(window.visualViewport.height) : window.innerHeight;
    canvas.width = Math.floor(vw * dpr);
    canvas.height = Math.floor(vh * dpr);
    canvas.style.width = vw + "px";
    canvas.style.height = vh + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    updateRotatePrompt();
  }
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => setTimeout(resize, 220));
  document.addEventListener("fullscreenchange", () => setTimeout(resize, 160));
  document.addEventListener("webkitfullscreenchange", () => setTimeout(resize, 160));
  if (window.visualViewport) window.visualViewport.addEventListener("resize", resize);
  resize();

  // Particles & ambiance
  const fireflies = Array.from({ length: 65 }, (_, i) => ({
    x: Math.random() * WORLD.WORLD_W,
    y: Math.random() * WORLD.WORLD_H,
    phase: Math.random() * Math.PI * 2,
    speed: 0.4 + Math.random() * 0.7,
    size: 1.8 + Math.random() * 2.2,
    hue: i % 3 === 0 ? "#ffe580" : (i % 3 === 1 ? "#ffd0e0" : "#b8ffdb")
  }));

  const hearts = [];
  const fireworks = [];
  const skyLanterns = [];
  const petals = [];
  const floatingTexts = [];
  let activeInteraction = null;
  let npcBannerTimer = 0;
  let npcLineIdx = {};
  let toastTimer = null;
  let proximityHeartTimer = 0;
  let leashToastTimer = 0;
  let sendPosTimer = 0;
  let pingIdx = 0;
  let walkTarget = null; // Phone tap/drag-anywhere-to-walk target
  let pointerWalkActive = false;
  const remoteTarget = { x: 1802, y: 1445, active: false };
  const QUICK_PINGS = ["Come here ♥", "Wait for me! ♥", "Shri Harivansh 🙏", "Malkin! 👑", "I love you! ❤️"];
  let simTime = 0;
  let lanternAutoTimer = 0;
  let duskBlend = 0; // smoothly 0 (golden dusk) -> 0.55 (starry evening) -> 0.85 (forever night)

  // Input state
  const keys = new Set();
  const touchDirs = new Set();

  function showToast(msg, duration = 2900) {
    toastEl.textContent = msg;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), duration);
  }

  function showNpcLine(name, text, duration = 3800) {
    npcNameEl.textContent = name;
    npcLineEl.textContent = text;
    npcBanner.classList.remove("hidden");
    npcBannerTimer = duration / 1000;
  }

  function spawnHeartBurst(x, y, count = 12, colors = ["#ff7ea2", "#ffd166", "#ffadc6", "#fff0c2"]) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 28 + Math.random() * 76;
      hearts.push({
        x,
        y,
        vx: Math.cos(a) * spd * 0.75,
        vy: -42 - Math.random() * 68,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.7,
        size: 7 + Math.random() * 6,
        color: colors[i % colors.length],
        glyph: Math.random() < 0.25 ? "✦" : "♥"
      });
    }
  }

  function spawnFloatingText(x, y, text, color = "#fff4cf") {
    floatingTexts.push({ x, y, text, color, life: 0, maxLife: 1.7 });
  }

  function spawnFirework(x, y) {
    const palettes = [
      ["#ffd166", "#ff9e4f", "#fff4c2"],
      ["#ff8fab", "#ffc2d4", "#ffe599"],
      ["#72efdd", "#a8f5c7", "#fff7d6"],
      ["#c792ff", "#ff9ec4", "#ffd97d"]
    ];
    const pal = palettes[Math.floor(Math.random() * palettes.length)];
    const count = 24;
    for (let i = 0; i < count; i++) {
      const a = (i / count) * Math.PI * 2 + (Math.random() - 0.5) * 0.14;
      const spd = 55 + Math.random() * 88;
      fireworks.push({
        x,
        y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd,
        life: 0,
        maxLife: 1.05 + Math.random() * 0.45,
        color: pal[i % pal.length],
        size: 2.5 + Math.random() * 2.5
      });
    }
    AUDIO.playSparkleChime();
  }

  function spawnSkyLantern(x, y, label = "") {
    skyLanterns.push({
      x,
      y,
      vx: (Math.random() - 0.5) * 18,
      vy: -34 - Math.random() * 22,
      sway: Math.random() * Math.PI * 2,
      scale: 0.78 + Math.random() * 0.42,
      life: 0,
      maxLife: 9 + Math.random() * 4,
      label
    });
  }

  function spawnPetalShower(cx, cy, count = 22) {
    const cols = ["#ffbe55", "#ff8fab", "#ffd97d", "#ff9f43"];
    for (let i = 0; i < count; i++) {
      petals.push({
        x: cx + (Math.random() - 0.5) * 460,
        y: cy - 180 - Math.random() * 140,
        vx: (Math.random() - 0.5) * 35,
        vy: 38 + Math.random() * 42,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 4,
        color: cols[i % cols.length],
        life: 0,
        maxLife: 4.5 + Math.random() * 2.5
      });
    }
  }

  function launchCoupleLantern(fromRemote = false, customWish = "", rx = null, ry = null) {
    const wishes = STORY.finale.lanternWishes;
    const wish = customWish || wishes[state.lanternCount % wishes.length];
    state.lanternCount++;
    const mx = rx !== null ? rx : (players[0].x + players[1].x) * 0.5;
    const my = ry !== null ? ry : (players[0].y + players[1].y) * 0.5 - 30;
    spawnSkyLantern(mx, my, wish);
    spawnHeartBurst(mx, my, 8, ["#ffd166", "#ff9eb8", "#fff0c2"]);
    AUDIO.playLanternLaunch();
    showToast(`🏮 Wish lantern released: "${wish}"`, 3200);
    if (!fromRemote && state.mode === "online" && ONLINE) {
      ONLINE.send({ type: "lantern", x: mx, y: my, wish });
    }
  }

  // ==================== COLLISION HELPERS ====================
  function isBlocked(x, y, radius = 14) {
    // World boundary with cozy fence margin
    if (x < 68 + radius || x > WORLD.WORLD_W - 68 - radius || y < 86 + radius || y > WORLD.WORLD_H - 58 - radius) {
      return true;
    }
    // Buildings & props
    for (const r of WORLD.colliders) {
      if (x + radius > r.x && x - radius < r.x + r.w && y + radius > r.y && y - radius < r.y + r.h) {
        return true;
      }
    }
    // Pond water (allow walking on wooden pier deck!)
    const pier = WORLD.spots.lantern_pier.pier;
    const onPier = x > pier.x + 10 && x < pier.x + pier.w - 10 && y > pier.y + 16 && y < pier.y + pier.h + 18;
    // Lock pier arch gently until all 4 memories are unlocked
    const finaleUnlocked = state.unlockedMemories.length >= STORY.memories.length;
    if (!finaleUnlocked && x > pier.x - 10 && x < pier.x + pier.w + 10 && y < 430 && y > 390) {
      return true;
    }
    if (!onPier) {
      const p = WORLD.pond;
      const dx = (x - p.x) / p.rx;
      const dy = (y - p.y) / p.ry;
      if (dx * dx + dy * dy < 0.94) return true;
    }
    return false;
  }

  function moveWithSlide(ent, dx, dy) {
    if (dx === 0 && dy === 0) return;
    if (!isBlocked(ent.x + dx, ent.y)) ent.x += dx;
    if (!isBlocked(ent.x, ent.y + dy)) ent.y += dy;
    if (Math.abs(dx) > Math.abs(dy)) {
      ent.facing = dx > 0 ? "right" : "left";
    } else if (dy !== 0) {
      ent.facing = dy > 0 ? "down" : "up";
    }
  }

  function findSafeSpotNear(x, y, preferredOffsets) {
    for (const [ox, oy] of preferredOffsets) {
      const tx = x + ox;
      const ty = y + oy;
      if (!isBlocked(tx, ty)) return { x: tx, y: ty };
    }
    for (let r = 20; r <= 180; r += 16) {
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2;
        const tx = x + Math.cos(a) * r;
        const ty = y + Math.sin(a) * r;
        if (!isBlocked(tx, ty)) return { x: tx, y: ty };
      }
    }
    return { x: 1068, y: 806 };
  }

  function resolveUnstuck(ent) {
    if (!isBlocked(ent.x, ent.y)) return;
    const safe = findSafeSpotNear(ent.x, ent.y, [[0, 24], [0, -24], [24, 0], [-24, 0]]);
    ent.x = safe.x;
    ent.y = safe.y;
  }

  // ==================== STORY & HUD ====================
  function getNextTargetId() {
    for (const mem of STORY.memories) {
      if (!state.unlockedMemories.includes(mem.id)) return mem.id;
    }
    return "lantern_pier";
  }

  function updateHUD() {
    lanternSlots.innerHTML = "";
    STORY.memories.forEach((m) => {
      const dot = document.createElement("span");
      dot.className = "lantern-dot" + (state.unlockedMemories.includes(m.id) ? " lit" : "");
      dot.title = m.locationLabel;
      lanternSlots.appendChild(dot);
    });
    const count = state.unlockedMemories.length;
    const total = STORY.memories.length;
    progressText.textContent = count >= total ? `All ${total} Memories • Forever Pier Unlocked!` : `${count} / ${total} Memories`;

    const nextId = getNextTargetId();
    if (nextId === "lantern_pier") {
      objectiveText.textContent = "Follow the fireflies north to Our Forever Lantern Pier";
      lanternBtn.classList.remove("hidden");
    } else {
      const mem = STORY.memories.find((m) => m.id === nextId);
      objectiveText.textContent = mem ? mem.shortHint : "Explore together!";
    }

    modeToggleBtn.textContent = state.mode === "online" ? "🌐" : (state.mode === "coop" ? "2P" : "1P+");
    holdHandsBtn.classList.toggle("active", state.holdingHands);
    soundBtn.textContent = AUDIO.isMuted() ? "🔇" : "🎵";
    pingBtn.classList.toggle("hidden", state.mode !== "online");
    onlinePill.classList.toggle("hidden", state.mode !== "online");
    onlinePill.classList.toggle("connected", state.onlineConnected);
  }

  function checkFinaleUnlock() {
    if (state.unlockedMemories.length >= STORY.memories.length && !state.finaleUnlockedToastShown) {
      state.finaleUnlockedToastShown = true;
      AUDIO.setMode("finale");
      persistSave();
      setTimeout(() => {
        showToast("✨ All memories glowing! Walk north to Our Forever Lantern Pier!", 4800);
        spawnFirework(WORLD.spots.lantern_pier.x, WORLD.spots.lantern_pier.y - 60);
        spawnSkyLantern(WORLD.spots.lantern_pier.x - 30, WORLD.spots.lantern_pier.y, "Forever ♥");
        spawnSkyLantern(WORLD.spots.lantern_pier.x + 30, WORLD.spots.lantern_pier.y + 10, "Malkin 👑");
      }, 650);
    }
  }

  function openMemoryModal(memId, fromRemote = false) {
    const mem = STORY.memories.find((m) => m.id === memId);
    if (!mem) return;
    // Gently ask players to take Shri Radha Krishna's blessings FIRST before visiting other places
    if (!fromRemote && mem.id !== "radha_krishna_temple" && !state.unlockedMemories.includes("radha_krishna_temple")) {
      AUDIO.playTempleBell();
      showToast("🙏 First, let's take blessings of Shri Radha Krishna together!", 3800);
      return;
    }
    const firstTime = !state.unlockedMemories.includes(memId);
    if (firstTime) {
      state.unlockedMemories.push(memId);
      persistSave();
    }
    if (!fromRemote && state.mode === "online" && ONLINE) {
      ONLINE.send({ type: "memory", id: memId });
    }

    // Special midnight starlight moment at Proposal stop or sacred temple blessings!
    if (mem.isProposal) {
      state.starlightLit = true;
      AUDIO.setMode("starlight");
      AUDIO.playProposalFanfare();
      spawnHeartBurst(1990, 340, 24, ["#fffc59", "#ff8fab", "#ffd166", "#fff5cc"]);
      spawnSkyLantern(1915, 325, "7:00 PM: I love you ♥");
      spawnSkyLantern(2060, 315, "still confused");
      spawnSkyLantern(1990, 285, "but yes (12:38 AM) ♥");
      persistSave();
    } else if (mem.isTemple) {
      AUDIO.playTempleBell();
      spawnPetalShower(1760, 1340, 44);
      spawnHeartBurst(1760, 1300, 20, ["#ffd166", "#ff9eb8", "#fff8d6", "#72efdd"]);
    } else if (firstTime) {
      AUDIO.playMemoryUnlock();
      spawnHeartBurst(WORLD.spots[memId].x, WORLD.spots[memId].y - 30, 18);
    } else {
      AUDIO.playClick();
    }

    // Populate postcard (real photo if configured, otherwise custom SVG art!)
    postcardVisual.innerHTML = "";
    if (mem.photo) {
      const img = document.createElement("img");
      img.src = mem.photo;
      img.alt = mem.title;
      img.onerror = () => {
        postcardVisual.innerHTML = WORLD.getPostcardSVG(mem.id);
      };
      postcardVisual.appendChild(img);
    } else {
      postcardVisual.innerHTML = WORLD.getPostcardSVG(mem.id);
    }

    memEra.textContent = mem.era;
    memBadge.textContent = mem.badgeText;
    memTitle.textContent = mem.title;
    memStory.innerHTML = mem.story.map((p) => `<p>${escapeHtml(p)}</p>`).join("");

    memDialogue.innerHTML = mem.dialogue.map((d) => {
      const cls = d.speaker === "npc" ? "npc" : d.speaker;
      const spName = d.speaker === "p1" ? state.p1Name : (d.speaker === "p2" ? state.p2Name : (d.name || "Friend"));
      return `<div class="dlg-row"><span class="dlg-speaker ${cls}">${escapeHtml(spName)}</span><span>${escapeHtml(d.text)}</span></div>`;
    }).join("");

    memActionBtn.textContent = mem.buttonText || "Keep in Our Heart ♥";
    memActionBtn.onclick = () => {
      closeAllModals();
      if (mem.isProposal) {
        AUDIO.playProposalFanfare();
        spawnSkyLantern(players[0].x - 36, players[0].y - 24, "still confused");
        spawnSkyLantern(players[1].x + 36, players[1].y - 36, "but yes (12:38 AM) ♥");
        spawnHeartBurst((players[0].x + players[1].x) * 0.5, players[0].y - 20, 26, ["#fffc59", "#ff8fab", "#ffd166", "#fff6cf"]);
        showToast("💛 12:38 AM: \"still confused\" ... \"but yes ♥\"", 4200);
      } else if (mem.isTemple) {
        AUDIO.playTempleBell();
        spawnPetalShower((players[0].x + players[1].x) * 0.5, players[0].y, 44);
        spawnHeartBurst((players[0].x + players[1].x) * 0.5, players[0].y - 24, 22, ["#ffd166", "#ff9eb8", "#fff8d6"]);
        showToast("🙏 Radhe Radhe! Blessings received — now let's walk through our story!", 4600);
      }
      updateHUD();
      checkFinaleUnlock();
    };

    openModal(memoryModal);
    updateHUD();
  }

  function openLetterModal() {
    AUDIO.playProposalFanfare();
    letterTitle.textContent = STORY.finale.letterTitle;
    letterBody.innerHTML = STORY.finale.letterParagraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("");
    letterSignoff.textContent = STORY.finale.letterSignoff;
    openModal(letterModal);
    spawnFirework(WORLD.spots.lantern_pier.x - 100, WORLD.spots.lantern_pier.y - 60);
    spawnFirework(WORLD.spots.lantern_pier.x + 100, WORLD.spots.lantern_pier.y - 75);
  }

  function renderJournal() {
    memoriesTab.innerHTML = STORY.memories.map((mem) => {
      const unlocked = state.unlockedMemories.includes(mem.id);
      return `
        <div class="journal-item ${unlocked ? "" : "locked"}">
          <div class="j-icon">${unlocked ? (mem.isProposal ? "🌙" : (mem.isTemple ? "🙏" : (mem.id === "chai_treat_stop" ? "☕" : "💛"))) : "🔒"}</div>
          <div class="j-info">
            <div class="j-title">${unlocked ? escapeHtml(mem.title) : `Chapter 0${mem.order} — Locked`}</div>
            <div class="j-sub">${unlocked ? escapeHtml(mem.era) : escapeHtml(mem.shortHint)}</div>
          </div>
          ${unlocked ? `<button class="coupon-btn" data-replay="${mem.id}" type="button">Replay</button>` : ""}
        </div>`;
    }).join("");

    memoriesTab.querySelectorAll("[data-replay]").forEach((btn) => {
      btn.addEventListener("click", () => {
        closeAllModals();
        openMemoryModal(btn.getAttribute("data-replay"));
      });
    });

    couponsTab.innerHTML = STORY.coupons.map((c) => {
      const used = state.redeemedCoupons.includes(c.id);
      return `
        <div class="coupon-card ${used ? "redeemed" : ""}">
          <div class="j-icon">${c.icon}</div>
          <div class="j-info">
            <div class="j-title">${escapeHtml(c.title)}</div>
            <div class="j-sub">${escapeHtml(c.desc)}</div>
          </div>
          <button class="coupon-btn" data-coupon="${c.id}" type="button">${used ? "Used ♥" : "Redeem"}</button>
        </div>`;
    }).join("");

    couponsTab.querySelectorAll("[data-coupon]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.getAttribute("data-coupon");
        if (state.redeemedCoupons.includes(id)) {
          state.redeemedCoupons = state.redeemedCoupons.filter((x) => x !== id);
        } else {
          state.redeemedCoupons.push(id);
          AUDIO.playHug();
          showToast("👑 Coupon claimed! Show this screen to redeem!", 3200);
        }
        persistSave();
        renderJournal();
      });
    });
  }

  function openModal(el) {
    closeAllModals();
    el.classList.remove("hidden");
    state.modalOpen = true;
    keys.clear();
    touchDirs.clear();
  }

  function closeAllModals() {
    [memoryModal, letterModal, journalModal, helpModal].forEach((m) => m.classList.add("hidden"));
    state.modalOpen = false;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
  }

  // ==================== INTERACTIONS ====================
  function findNearestInteraction() {
    const mx = (players[0].x + players[1].x) * 0.5;
    const my = (players[0].y + players[1].y) * 0.5;
    const distToSpot = (sx, sy) => Math.min(
      Math.hypot(players[0].x - sx, players[0].y - sy),
      Math.hypot(players[1].x - sx, players[1].y - sy),
      Math.hypot(mx - sx, my - sy)
    );

    // Check memory spots first
    for (const mem of STORY.memories) {
      const s = WORLD.spots[mem.id];
      if (distToSpot(s.interactX, s.interactY) < s.interactRadius) {
        const visited = state.unlockedMemories.includes(mem.id);
        return {
          type: "memory",
          id: mem.id,
          icon: mem.isProposal ? "🌙" : (mem.isTemple ? "🙏" : (mem.id === "chai_treat_stop" ? "☕" : (mem.id === "traveller_bus_nashik" ? "🚌" : "✨"))),
          label: visited ? `Revisit ${mem.locationLabel}` : mem.locationLabel
        };
      }
    }

    // Check Forever Lantern Pier
    const pierSpot = WORLD.spots.lantern_pier;
    const finaleUnlocked = state.unlockedMemories.length >= STORY.memories.length;
    if (distToSpot(pierSpot.interactX, pierSpot.interactY) < pierSpot.interactRadius) {
      if (finaleUnlocked) {
        return { type: "finale", icon: "💌", label: "Open Our Love Letter" };
      }
    } else if (!finaleUnlocked && distToSpot(pierSpot.arch.x, pierSpot.arch.y + 30) < 75) {
      const left = STORY.memories.length - state.unlockedMemories.length;
      return { type: "locked_pier", icon: "🔒", label: `Unlock ${left} more ${left === 1 ? "memory" : "memories"}` };
    }

    // Check NPCs & Cat
    for (const npc of WORLD.npcs) {
      if (distToSpot(npc.x, npc.y) < 76) {
        return {
          type: "npc",
          npc,
          icon: npc.kind === "cat" ? "🐾" : "💬",
          label: npc.kind === "cat" ? "Pet the Cat" : `Talk to ${npc.name}`
        };
      }
    }

    return null;
  }

  function triggerInteract() {
    if (!state.started || state.modalOpen) return;
    if (!activeInteraction) return;
    if (activeInteraction.type === "memory") {
      openMemoryModal(activeInteraction.id);
    } else if (activeInteraction.type === "finale") {
      openLetterModal();
    } else if (activeInteraction.type === "locked_pier") {
      showToast(`✨ Visit all ${STORY.memories.length} memory spots to open Our Forever Lantern Pier!`, 3200);
    } else if (activeInteraction.type === "npc") {
      const npc = activeInteraction.npc;
      const idx = npcLineIdx[npc.id] || 0;
      const line = npc.lines[idx % npc.lines.length];
      npcLineIdx[npc.id] = idx + 1;
      if (npc.kind === "cat") {
        AUDIO.playCat();
        spawnHeartBurst(npc.x, npc.y - 16, 7);
        spawnFloatingText(npc.x, npc.y - 28, "Meow! ♥", "#ffd166");
      } else if (npc.isTempleNpc) {
        AUDIO.playTempleBell();
        spawnPetalShower(npc.x + 80, npc.y - 40, 18);
        spawnFloatingText(npc.x, npc.y - 36, "Shri Harivansh 🙏", "#ffd166");
      } else {
        AUDIO.playClick();
      }
      showNpcLine(npc.name, line, npc.isTempleNpc ? 7500 : 3800);
    }
  }

  function toggleHoldHands(fromRemote = false) {
    state.holdingHands = !state.holdingHands;
    AUDIO.playClick();
    if (state.holdingHands) {
      // Gently snap partner beside P1 if close enough, or pull closer smoothly
      const d = Math.hypot(players[0].x - players[1].x, players[0].y - players[1].y);
      if (d > 140) {
        const safe = findSafeSpotNear(players[0].x, players[0].y, [[34, 0], [-34, 0], [0, 32], [0, -32]]);
        players[1].x = safe.x;
        players[1].y = safe.y;
      }
      showToast(`🤝 ${state.p1Name} & ${state.p2Name} are holding hands!`);
      spawnHeartBurst((players[0].x + players[1].x) * 0.5, (players[0].y + players[1].y) * 0.5 - 24, 8);
    } else {
      showToast("Walking freely together!");
    }
    if (!fromRemote && state.mode === "online" && ONLINE) {
      ONLINE.send({ type: "hold", holdingHands: state.holdingHands });
    }
    updateHUD();
  }

  function triggerHug(fromRemote = false) {
    if (!state.started || state.modalOpen) return;
    AUDIO.playHug();
    const mx = (players[0].x + players[1].x) * 0.5;
    const my = (players[0].y + players[1].y) * 0.5;
    if (Math.hypot(players[0].x - players[1].x, players[0].y - players[1].y) < 120) {
      players[0].hopTimer = 0.38;
      players[1].hopTimer = 0.38;
      spawnHeartBurst(mx, my - 26, 18);
      spawnFloatingText(mx, my - 46, "♥ Hug! ♥", "#ffadc6");
    } else {
      players[0].hopTimer = 0.28;
      players[1].hopTimer = 0.28;
      spawnHeartBurst(players[0].x, players[0].y - 26, 6);
      spawnHeartBurst(players[1].x, players[1].y - 26, 6);
      showToast("Come closer for a warm hug! ♥");
    }
    if (!fromRemote && state.mode === "online" && ONLINE) {
      ONLINE.send({ type: "hug" });
    }
  }

  function sendQuickPing() {
    const me = state.mode === "online" && state.onlineRole === "p2" ? players[1] : players[0];
    const msg = QUICK_PINGS[pingIdx % QUICK_PINGS.length];
    pingIdx++;
    spawnFloatingText(me.x, me.y - 68, msg, "#fff59d");
    AUDIO.playClick();
    if (state.mode === "online" && ONLINE) {
      ONLINE.send({ type: "ping", text: msg });
    }
  }

  // ==================== ONLINE 2-PHONE HELPERS ====================
  function makeOnlineCallbacks() {
    return {
      onStatus({ text, connected, roomCode }) {
        state.onlineConnected = !!connected;
        inviteStatus.textContent = text;
        onlinePillText.textContent = connected ? `Live ♥ (${roomCode})` : `Room ${roomCode || "..."}`;
        updateHUD();
      },
      onMessage(msg) {
        const partnerIdx = state.onlineRole === "p1" ? 1 : 0;
        const partner = players[partnerIdx];
        if (msg.type === "hello") {
          const pName = msg.role === "p1" ? state.p1Name : state.p2Name;
          showToast(`💚 ${pName} is here with you!`, 3400);
          spawnHeartBurst(partner.x, partner.y - 24, 14);
          AUDIO.playHug();
          const me = players[state.onlineRole === "p1" ? 0 : 1];
          ONLINE.send({ type: "pos", x: Math.round(me.x), y: Math.round(me.y), facing: me.facing, name: state.onlineRole === "p1" ? state.p1Name : state.p2Name });
        } else if (msg.type === "pos") {
          remoteTarget.x = Number(msg.x) || partner.x;
          remoteTarget.y = Number(msg.y) || partner.y;
          remoteTarget.active = true;
          if (msg.facing) partner.facing = msg.facing;
          if (msg.name) {
            if (partnerIdx === 0) state.p1Name = String(msg.name).slice(0, 16);
            else state.p2Name = String(msg.name).slice(0, 16);
          }
        } else if (msg.type === "hold") {
          if (Boolean(msg.holdingHands) !== state.holdingHands) toggleHoldHands(true);
        } else if (msg.type === "hug") {
          triggerHug(true);
        } else if (msg.type === "memory" && msg.id) {
          openMemoryModal(msg.id, true);
        } else if (msg.type === "lantern") {
          launchCoupleLantern(true, msg.wish || "", msg.x, msg.y);
        } else if (msg.type === "ping" && msg.text) {
          spawnFloatingText(partner.x, partner.y - 68, String(msg.text), "#fff59d");
          AUDIO.playClick();
        }
      }
    };
  }

  function setModeButtons(selected) {
    state.mode = selected;
    modeOnlineBtn.classList.toggle("active", selected === "online");
    modeSoloBtn.classList.toggle("active", selected === "solo");
    modeCoopBtn.classList.toggle("active", selected === "coop");
    inviteBox.classList.toggle("hidden", selected !== "online");
  }

  async function shareInviteLink() {
    if (!ONLINE.getRoomCode()) {
      await ONLINE.hostRoom(makeOnlineCallbacks());
    }
    const url = ONLINE.getInviteUrl();
    const shareText = `Oye Malkin 👑 Aao humare Our Little World mein saath khelte hain! 💛`;
    if (navigator.share) {
      try {
        await navigator.share({ title: "Our Little World ♥", text: shareText, url });
        return;
      } catch (_) {}
    }
    copyInviteLink(url);
  }

  async function copyInviteLink(customUrl = "") {
    if (!customUrl && !ONLINE.getRoomCode()) {
      await ONLINE.hostRoom(makeOnlineCallbacks());
    }
    const url = customUrl || ONLINE.getInviteUrl();
    try {
      await navigator.clipboard.writeText(url);
      showToast("📋 Invite link copied! Send it on WhatsApp / Snapchat ♥", 3600);
    } catch (_) {
      window.prompt("Copy & send this invite link to Meethudi:", url);
    }
  }

  // ==================== EVENT LISTENERS ====================
  modeOnlineBtn.addEventListener("click", async () => {
    setModeButtons("online");
    state.onlineRole = "p1";
    persistSave();
    if (!ONLINE.isActive()) {
      await ONLINE.hostRoom(makeOnlineCallbacks());
    }
  });

  modeCoopBtn.addEventListener("click", () => {
    setModeButtons("coop");
    if (ONLINE.isActive()) ONLINE.disconnect();
    persistSave();
  });

  modeSoloBtn.addEventListener("click", () => {
    setModeButtons("solo");
    if (ONLINE.isActive()) ONLINE.disconnect();
    persistSave();
  });

  shareInviteBtn.addEventListener("click", shareInviteLink);
  copyInviteBtn.addEventListener("click", () => copyInviteLink());
  onlinePill.addEventListener("click", shareInviteLink);
  pingBtn.addEventListener("click", sendQuickPing);

  joinCodeBtn.addEventListener("click", async () => {
    const code = (joinCodeInput.value || "").trim().toUpperCase();
    if (!code) return showToast("Enter the 4-letter room code first!");
    state.onlineRole = "p2";
    state.pendingRoomCode = code;
    await ONLINE.joinRoom(code, makeOnlineCallbacks());
  });

  // Auto-detect ?room=XXXX invite link when she opens your WhatsApp/Snapchat link!
  const urlRoom = ONLINE ? ONLINE.getUrlRoomCode() : "";
  if (urlRoom) {
    setModeButtons("online");
    state.onlineRole = "p2";
    state.pendingRoomCode = urlRoom;
    joinRow.classList.add("hidden");
    shareInviteBtn.classList.add("hidden");
    copyInviteBtn.classList.add("hidden");
    inviteStatus.textContent = `Invite found! Tap Start to join Room ${urlRoom} as ${state.p2Name} ♥`;
  } else {
    setModeButtons(state.mode === "online" ? "solo" : state.mode);
  }

  startBtn.addEventListener("click", async () => {
    state.p1Name = p1NameInput.value.trim() || STORY.defaultP1Name;
    state.p2Name = p2NameInput.value.trim() || STORY.defaultP2Name;
    state.started = true;
    AUDIO.unlock();
    AUDIO.playHug();
    if (isMobileDevice()) enterFullscreenLandscape();
    if (state.unlockedMemories.length >= STORY.memories.length) AUDIO.setMode("finale");
    else if (state.starlightLit) AUDIO.setMode("starlight");
    persistSave();

    if (state.mode === "online" && ONLINE) {
      if (state.pendingRoomCode && state.onlineRole === "p2" && !ONLINE.isActive()) {
        await ONLINE.joinRoom(state.pendingRoomCode, makeOnlineCallbacks());
      } else if (!ONLINE.isActive()) {
        await ONLINE.hostRoom(makeOnlineCallbacks());
      }
    }

    titleOverlay.classList.remove("visible");
    setTimeout(() => titleOverlay.classList.add("hidden"), 450);
    hud.classList.remove("hidden");
    bottomBar.classList.remove("hidden");
    touchControls.classList.remove("hidden");
    updateHUD();
    showToast(
      state.mode === "online"
        ? (state.onlineRole === "p2" ? `Joined together as ${state.p2Name} (Malkin)! ♥` : "Tap the top green pill anytime to share your Invite Link! 💌")
        : `Welcome to Our Little World, ${state.p2Name} (Malkin)! ♥`,
      4200
    );
  });

  interactBtn.addEventListener("click", triggerInteract);
  touchInteractBtn.addEventListener("click", triggerInteract);
  holdHandsBtn.addEventListener("click", () => toggleHoldHands(false));
  hugBtn.addEventListener("click", () => triggerHug(false));
  lanternBtn.addEventListener("click", () => launchCoupleLantern(false));

  modeToggleBtn.addEventListener("click", () => {
    if (state.mode === "online") {
      shareInviteLink();
      return;
    }
    state.mode = state.mode === "coop" ? "solo" : "coop";
    AUDIO.playClick();
    updateHUD();
    persistSave();
    showToast(state.mode === "coop" ? "2 Players Mode: WASD + Arrow Keys!" : "Hold Hands Mode: Partner follows you!");
  });

  soundBtn.addEventListener("click", () => {
    const m = AUDIO.toggleMute();
    updateHUD();
    showToast(m ? "Music muted" : "Music playing ♪");
  });

  fullscreenBtn.addEventListener("click", () => {
    AUDIO.playClick();
    toggleFullscreenLandscape();
  });

  if (zoomOutBtn) {
    zoomOutBtn.addEventListener("click", () => {
      const cur = userZoom !== null ? userZoom : cam.zoom;
      applyUserZoom(cur - 0.08, true);
    });
  }
  if (zoomInBtn) {
    zoomInBtn.addEventListener("click", () => {
      const cur = userZoom !== null ? userZoom : cam.zoom;
      applyUserZoom(cur + 0.08, true);
    });
  }
  if (zoomSlider) {
    zoomSlider.addEventListener("input", () => {
      applyUserZoom(parseFloat(zoomSlider.value) || 0.45, false);
    });
  }

  // Mouse wheel zoom (desktop) + 2-finger pinch zoom (phones!)
  canvas.addEventListener("wheel", (e) => {
    if (!state.started || state.modalOpen) return;
    e.preventDefault();
    const cur = userZoom !== null ? userZoom : cam.zoom;
    applyUserZoom(cur + (e.deltaY > 0 ? -0.06 : 0.06), false);
  }, { passive: false });

  let pinchStartDist = 0;
  let pinchStartZoom = 0.5;
  canvas.addEventListener("touchstart", (e) => {
    if (e.touches.length === 2) {
      pointerWalkActive = false;
      walkTarget = null;
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      pinchStartDist = Math.hypot(dx, dy);
      pinchStartZoom = userZoom !== null ? userZoom : cam.zoom;
    }
  }, { passive: true });
  canvas.addEventListener("touchmove", (e) => {
    if (e.touches.length === 2 && pinchStartDist > 10) {
      const dx = e.touches[0].clientX - e.touches[1].clientX;
      const dy = e.touches[0].clientY - e.touches[1].clientY;
      const d = Math.hypot(dx, dy);
      applyUserZoom(pinchStartZoom * (d / pinchStartDist), false);
    }
  }, { passive: true });
  canvas.addEventListener("touchend", (e) => {
    if (e.touches.length < 2) pinchStartDist = 0;
  }, { passive: true });

  enterLandscapeBtn.addEventListener("click", () => {
    rotateDismissed = false;
    enterFullscreenLandscape();
  });

  dismissRotateBtn.addEventListener("click", () => {
    rotateDismissed = true;
    rotateOverlay.classList.add("hidden");
  });

  journalBtn.addEventListener("click", () => {
    AUDIO.playClick();
    renderJournal();
    openModal(journalModal);
  });

  helpBtn.addEventListener("click", () => {
    AUDIO.playClick();
    p1HelpInput.value = state.p1Name;
    p2HelpInput.value = state.p2Name;
    openModal(helpModal);
  });

  saveNamesBtn.addEventListener("click", () => {
    state.p1Name = p1HelpInput.value.trim() || STORY.defaultP1Name;
    state.p2Name = p2HelpInput.value.trim() || STORY.defaultP2Name;
    persistSave();
    closeAllModals();
    showToast(`Saved: ${state.p1Name} ♥ ${state.p2Name}`);
  });

  launchWishBtn.addEventListener("click", () => {
    closeAllModals();
    launchCoupleLantern();
    spawnFirework(WORLD.spots.lantern_pier.x - 80, WORLD.spots.lantern_pier.y - 80);
    spawnFirework(WORLD.spots.lantern_pier.x + 80, WORLD.spots.lantern_pier.y - 70);
  });

  openCouponsFromLetterBtn.addEventListener("click", () => {
    renderJournal();
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === "couponsTab"));
    memoriesTab.classList.remove("active");
    couponsTab.classList.add("active");
    openModal(journalModal);
  });

  document.querySelectorAll(".modal-close").forEach((btn) => {
    btn.addEventListener("click", () => {
      AUDIO.playClick();
      closeAllModals();
    });
  });

  document.querySelectorAll(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      AUDIO.playClick();
      document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
      document.getElementById(btn.dataset.tab).classList.add("active");
    });
  });

  resetProgressBtn.addEventListener("click", () => {
    state.unlockedMemories = [];
    state.collectedIds = [];
    state.redeemedCoupons = [];
    state.starlightLit = false;
    state.finaleUnlockedToastShown = false;
    state.holdingHands = false;
    players[0].x = 1718; players[0].y = 1445;
    players[1].x = 1802; players[1].y = 1445;
    AUDIO.setMode("dusk");
    persistSave();
    renderJournal();
    updateHUD();
    showToast("Journey reset — ready to relive it all together!");
  });

  // Keyboard handlers
  window.addEventListener("keydown", (e) => {
    const tag = e.target && e.target.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA") return;

    const k = e.key.toLowerCase();
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
      e.preventDefault();
    }

    if (k === "escape" && state.modalOpen) {
      closeAllModals();
      return;
    }
    if (!state.started) {
      if (k === "enter") startBtn.click();
      return;
    }
    if (state.modalOpen) return;

    keys.add(k);
    if (k === "e" || k === "enter") triggerInteract();
    else if (k === "h") toggleHoldHands();
    else if (k === " ") triggerHug();
    else if (k === "m") { AUDIO.toggleMute(); updateHUD(); }
    else if (k === "j") { renderJournal(); openModal(journalModal); }
    else if (k === "l" && state.unlockedMemories.length >= STORY.memories.length) launchCoupleLantern();
  });

  window.addEventListener("keyup", (e) => {
    keys.delete(e.key.toLowerCase());
  });

  // Touch D-Pad controls (always visible & super responsive with active press glow!)
  document.querySelectorAll(".dpad-btn[data-dir]").forEach((btn) => {
    const dir = btn.dataset.dir;
    const press = (e) => {
      e.preventDefault();
      touchDirs.add(dir);
      btn.classList.add("pressed");
      if (btn.setPointerCapture && e.pointerId !== undefined) {
        try { btn.setPointerCapture(e.pointerId); } catch (_) {}
      }
    };
    const release = (e) => {
      if (e) e.preventDefault();
      touchDirs.delete(dir);
      btn.classList.remove("pressed");
    };
    btn.addEventListener("pointerdown", press);
    btn.addEventListener("pointerup", release);
    btn.addEventListener("pointercancel", release);
    btn.addEventListener("lostpointercapture", release);
  });

  touchSwitchPlayer.addEventListener("click", () => {
    if (state.mode === "online") {
      triggerHug(false);
      return;
    }
    const order = ["both", "p1", "p2"];
    const next = order[(order.indexOf(state.touchControlTarget) + 1) % order.length];
    state.touchControlTarget = next;
    touchSwitchPlayer.textContent = next === "both" ? "♥" : (next === "p1" ? "P1" : "P2");
    showToast(next === "both" ? "Moving together" : (next === "p1" ? `Moving ${state.p1Name}` : `Moving ${state.p2Name}`));
  });

  // Tap/hold anywhere on canvas to walk smoothly on phones, OR tap a glowing spot to open!
  function screenToWorld(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left - vw * 0.5) / cam.zoom + cam.x,
      y: (clientY - rect.top - vh * 0.5) / cam.zoom + cam.y
    };
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (!state.started || state.modalOpen) return;
    if (e.target !== canvas) return;
    const { x: wx, y: wy } = screenToWorld(e.clientX, e.clientY);

    if (activeInteraction) {
      const targetSpot = activeInteraction.type === "memory"
        ? WORLD.spots[activeInteraction.id]
        : (activeInteraction.type === "npc" ? activeInteraction.npc : WORLD.spots.lantern_pier);
      if (targetSpot && Math.hypot(wx - targetSpot.x, wy - targetSpot.y) < 120) {
        triggerInteract();
        return;
      }
    }
    if (state.starlightLit && Math.hypot(wx - 1990, wy - 360) < 180) {
      spawnHeartBurst(wx, wy, 10, ["#fffc59", "#ff8fab", "#ffe580"]);
      AUDIO.playSparkleChime();
    }
    // Set smooth tap/drag-to-walk destination!
    walkTarget = { x: wx, y: wy };
    pointerWalkActive = true;
  });

  canvas.addEventListener("pointermove", (e) => {
    if (!pointerWalkActive || !state.started || state.modalOpen) return;
    walkTarget = screenToWorld(e.clientX, e.clientY);
  });

  window.addEventListener("pointerup", () => {
    pointerWalkActive = false;
  });

  // ==================== UPDATE LOOP ====================
  function update(dt) {
    simTime += dt;

    // Target atmosphere blend: 0 -> sunset dusk, 0.5 -> cozy starlight, 0.85 -> starry finale night
    const memRatio = state.unlockedMemories.length / STORY.memories.length;
    const targetDusk = state.unlockedMemories.length >= STORY.memories.length ? 0.85 : (state.starlightLit ? 0.58 : memRatio * 0.45);
    duskBlend += (targetDusk - duskBlend) * Math.min(1, dt * 1.6);

    // Update NPC banner
    if (npcBannerTimer > 0) {
      npcBannerTimer -= dt;
      if (npcBannerTimer <= 0) npcBanner.classList.add("hidden");
    }

    // Gentle tuition cat wander
    const cat = WORLD.npcs.find((n) => n.kind === "cat");
    if (cat) {
      cat.x = cat.baseX + Math.sin(simTime * 0.7) * 24;
      cat.y = cat.baseY + Math.cos(simTime * 1.1) * 7;
    }

    // Player movement
    const speed = 205;
    if (state.started && !state.modalOpen) {
      let p1dx = (keys.has("d") ? 1 : 0) - (keys.has("a") ? 1 : 0);
      let p1dy = (keys.has("s") ? 1 : 0) - (keys.has("w") ? 1 : 0);
      let p2dx = (keys.has("arrowright") ? 1 : 0) - (keys.has("arrowleft") ? 1 : 0);
      let p2dy = (keys.has("arrowdown") ? 1 : 0) - (keys.has("arrowup") ? 1 : 0);

      // Apply touch D-pad
      const tdx = (touchDirs.has("right") ? 1 : 0) - (touchDirs.has("left") ? 1 : 0);
      const tdy = (touchDirs.has("down") ? 1 : 0) - (touchDirs.has("up") ? 1 : 0);
      if (tdx !== 0 || tdy !== 0) {
        if (state.touchControlTarget === "p1") { p1dx += tdx; p1dy += tdy; }
        else if (state.touchControlTarget === "p2") { p2dx += tdx; p2dy += tdy; }
        else { p1dx += tdx; p1dy += tdy; }
      }

      if (tdx !== 0 || tdy !== 0 || p1dx !== 0 || p1dy !== 0 || p2dx !== 0 || p2dy !== 0) {
        walkTarget = null;
      }

      if (state.mode === "online") {
        // 2-Phone Online Co-op: move YOUR OWN character (p1 for host, p2 for guest)
        const myIdx = state.onlineRole === "p2" ? 1 : 0;
        const partnerIdx = 1 - myIdx;
        const me = players[myIdx];
        const partner = players[partnerIdx];
        let dx = p1dx || p2dx || tdx;
        let dy = p1dy || p2dy || tdy;
        if (dx === 0 && dy === 0 && walkTarget) {
          const wdx = walkTarget.x - me.x;
          const wdy = walkTarget.y - me.y;
          const wdist = Math.hypot(wdx, wdy);
          if (wdist > 14) { dx = wdx / wdist; dy = wdy / wdist; }
          else walkTarget = null;
        }
        const mag = Math.hypot(dx, dy);
        if (mag > 0) {
          moveWithSlide(me, (dx / mag) * speed * dt, (dy / mag) * speed * dt);
          me.walkPhase += dt * 11;
          me.stepTimer -= dt;
          if (me.stepTimer <= 0) { AUDIO.playStep(); me.stepTimer = 0.28; }
        }
        // Smoothly interpolate partner's live position from the other phone (or follow beside if not yet joined)
        if (remoteTarget.active) {
          const rdx = remoteTarget.x - partner.x;
          const rdy = remoteTarget.y - partner.y;
          if (Math.hypot(rdx, rdy) > 2) {
            partner.x += rdx * Math.min(1, dt * 10);
            partner.y += rdy * Math.min(1, dt * 10);
            partner.walkPhase += dt * 10;
          }
        } else {
          const tx = me.x + (myIdx === 0 ? 36 : -36);
          const ty = me.y + 8;
          const fdx = tx - partner.x;
          const fdy = ty - partner.y;
          const fdist = Math.hypot(fdx, fdy);
          if (fdist > 180) {
            const safe = findSafeSpotNear(me.x, me.y, [[34, 6], [-34, 6], [0, 32]]);
            partner.x = safe.x; partner.y = safe.y;
          } else if (fdist > 6) {
            const step = Math.min(fdist, speed * 1.04 * dt);
            moveWithSlide(partner, (fdx / fdist) * step, (fdy / fdist) * step);
            partner.walkPhase += dt * 10;
          }
        }
        // Broadcast own position cleanly (~15 Hz)
        sendPosTimer -= dt;
        if (sendPosTimer <= 0 && ONLINE && ONLINE.isActive()) {
          sendPosTimer = 0.065;
          ONLINE.send({
            type: "pos",
            x: Math.round(me.x),
            y: Math.round(me.y),
            facing: me.facing,
            name: myIdx === 0 ? state.p1Name : state.p2Name
          });
        }
      } else if (state.mode === "solo" || state.holdingHands) {
        // Combine WASD, Arrows & tap-to-walk so either hand moves the couple smoothly
        let dx = p1dx || p2dx;
        let dy = p1dy || p2dy;
        if (dx === 0 && dy === 0 && walkTarget) {
          const wdx = walkTarget.x - players[0].x;
          const wdy = walkTarget.y - players[0].y;
          const wdist = Math.hypot(wdx, wdy);
          if (wdist > 14) { dx = wdx / wdist; dy = wdy / wdist; }
          else walkTarget = null;
        }
        const mag = Math.hypot(dx, dy);
        if (mag > 0) {
          dx = (dx / mag) * speed * dt;
          dy = (dy / mag) * speed * dt;
          moveWithSlide(players[0], dx, dy);
          players[0].walkPhase += dt * 11;
          players[0].stepTimer -= dt;
          if (players[0].stepTimer <= 0) { AUDIO.playStep(); players[0].stepTimer = 0.28; }
        }
        // Partner smoothly glides right alongside/behind
        const targetX = players[0].x + (state.holdingHands ? 34 : (players[0].facing === "right" ? -34 : 34));
        const targetY = players[0].y + (state.holdingHands ? 0 : 10);
        const fdx = targetX - players[1].x;
        const fdy = targetY - players[1].y;
        const fdist = Math.hypot(fdx, fdy);
        if (fdist > 180) {
          // Anti-stuck catchup to a verified safe spot so partner never gets trapped inside a wall
          const safe = findSafeSpotNear(players[0].x, players[0].y, [
            [players[0].facing === "right" ? -30 : 30, 8],
            [players[0].facing === "right" ? 30 : -30, 8],
            [0, 34],
            [0, -34]
          ]);
          players[1].x = safe.x;
          players[1].y = safe.y;
        } else if (fdist > 4) {
          const step = Math.min(fdist, speed * 1.08 * dt);
          moveWithSlide(players[1], (fdx / fdist) * step, (fdy / fdist) * step);
          players[1].walkPhase += dt * 10;
        }
      } else {
        // True 2-player local co-op!
        const m1 = Math.hypot(p1dx, p1dy);
        if (m1 > 0) {
          moveWithSlide(players[0], (p1dx / m1) * speed * dt, (p1dy / m1) * speed * dt);
          players[0].walkPhase += dt * 11;
          players[0].stepTimer -= dt;
          if (players[0].stepTimer <= 0) { AUDIO.playStep(); players[0].stepTimer = 0.3; }
        }
        const m2 = Math.hypot(p2dx, p2dy);
        if (m2 > 0) {
          moveWithSlide(players[1], (p2dx / m2) * speed * dt, (p2dy / m2) * speed * dt);
          players[1].walkPhase += dt * 11;
        }

        // Collision-safe gentle leash so neither player can ever be pushed inside a building
        if (leashToastTimer > 0) leashToastTimer -= dt;
        const maxDist = Math.min(760, Math.max(460, vw * 0.72));
        const ddx = players[1].x - players[0].x;
        const ddy = players[1].y - players[0].y;
        const dist = Math.hypot(ddx, ddy);
        if (dist > maxDist) {
          const pull = Math.min(dist - maxDist, speed * 1.4 * dt + 4);
          const nx = ddx / dist;
          const ny = ddy / dist;
          if (m1 > 0 && m2 === 0) {
            // Pull idle P2 smoothly along instead of trapping P1!
            moveWithSlide(players[1], -nx * pull, -ny * pull);
          } else if (m2 > 0 && m1 === 0) {
            moveWithSlide(players[0], nx * pull, ny * pull);
          } else {
            moveWithSlide(players[0], nx * pull * 0.5, ny * pull * 0.5);
            moveWithSlide(players[1], -nx * pull * 0.5, -ny * pull * 0.5);
          }
          if (leashToastTimer <= 0) {
            leashToastTimer = 2.8;
            spawnFloatingText(
              (players[0].x + players[1].x) * 0.5,
              Math.min(players[0].y, players[1].y) - 52,
              "Wait for me! ♥",
              "#ffd6e5"
            );
          }
        }
      }

      // Safety net: ensure neither player can ever remain stuck inside a collider
      resolveUnstuck(players[0]);
      resolveUnstuck(players[1]);

      // Check playful collectibles (Nashik music notes + 7th std chalk hearts!)
      for (const item of WORLD.collectibles) {
        if (state.collectedIds.includes(item.id)) continue;
        const d0 = Math.hypot(players[0].x - item.x, players[0].y - item.y);
        const d1 = Math.hypot(players[1].x - item.x, players[1].y - item.y);
        if (d0 < 36 || d1 < 36) {
          state.collectedIds.push(item.id);
          const count = WORLD.collectibles.filter((c) => c.kind === item.kind && state.collectedIds.includes(c.id)).length;
          AUDIO.playNotePickup(Math.max(0, count - 1));
          spawnHeartBurst(item.x, item.y - 8, 7, [item.color, "#fff5cc"]);
          spawnFloatingText(item.x, item.y - 18, item.glyph + " +1", item.color);
          if (item.kind === "note") {
            const totalNotes = WORLD.collectibles.filter((c) => c.kind === "note").length;
            if (count === totalNotes) {
              showToast("🎵 All 4 Nashik audition notes found! Step up to the Traveller bus!", 3600);
            }
          }
          persistSave();
        }
      }

      // Proximity sweet floating hearts when standing close together
      const coupleDist = Math.hypot(players[0].x - players[1].x, players[0].y - players[1].y);
      if (coupleDist < 64) {
        proximityHeartTimer -= dt;
        if (proximityHeartTimer <= 0) {
          proximityHeartTimer = state.holdingHands ? 0.55 : 0.85;
          hearts.push({
            x: (players[0].x + players[1].x) * 0.5 + (Math.random() - 0.5) * 14,
            y: (players[0].y + players[1].y) * 0.5 - 38,
            vx: (Math.random() - 0.5) * 14,
            vy: -26 - Math.random() * 14,
            life: 0,
            maxLife: 1.4,
            size: 7.5,
            color: Math.random() < 0.5 ? "#ff8fab" : "#ffd166",
            glyph: "♥"
          });
        }
      }

      // Update nearest interact prompt
      activeInteraction = findNearestInteraction();
      if (activeInteraction) {
        interactBtn.classList.remove("hidden");
        interactIcon.textContent = activeInteraction.icon;
        interactLabel.textContent = activeInteraction.label;
      } else {
        interactBtn.classList.add("hidden");
      }
    }

    // Hop decay
    players.forEach((p) => { if (p.hopTimer > 0) p.hopTimer = Math.max(0, p.hopTimer - dt); });

    // Gentle floating wish lanterns in starlight / finale mode
    if (state.starlightLit || state.unlockedMemories.length >= STORY.memories.length) {
      lanternAutoTimer -= dt;
      if (lanternAutoTimer <= 0) {
        lanternAutoTimer = state.unlockedMemories.length >= STORY.memories.length ? 4.2 : 6.0;
        spawnSkyLantern(
          cam.x + (Math.random() - 0.5) * 560,
          cam.y + 180 + Math.random() * 60,
          ""
        );
      }
    }

    // Camera smoothly frames both players with a wide, scenic field of view (never showing blank edges!)
    const minFitZoom = getMinFitZoom();
    if (zoomSlider && Math.abs(parseFloat(zoomSlider.min) - minFitZoom) > 0.02) {
      zoomSlider.min = minFitZoom.toFixed(2);
    }
    if (!state.started) {
      cam.x = 1760 + Math.sin(simTime * 0.25) * 40;
      cam.y = 1235 + Math.cos(simTime * 0.2) * 18;
      cam.zoom = Math.max(minFitZoom, Math.min(0.66, vw / 1650));
    } else {
      let mx = (players[0].x + players[1].x) * 0.5;
      let my = (players[0].y + players[1].y) * 0.5;
      if (state.mode === "online" && remoteTarget.active) {
        const me = players[state.onlineRole === "p2" ? 1 : 0];
        const sepNow = Math.hypot(players[0].x - players[1].x, players[0].y - players[1].y);
        if (sepNow > 460) { mx = me.x; my = me.y; }
      }
      const sep = Math.hypot(players[0].x - players[1].x, players[0].y - players[1].y);
      const isLandscapePhone = vh <= 540 && vw > vh;
      const defaultZoom = isLandscapePhone ? 0.44 : (vw < 680 ? 0.50 : 0.62);
      const chosenZoom = userZoom !== null ? userZoom : defaultZoom;
      const targetZoom = state.mode === "online"
        ? Math.max(minFitZoom, chosenZoom)
        : Math.max(minFitZoom, Math.min(chosenZoom, chosenZoom - Math.max(0, sep - 320) * 0.00035));
      if (zoomSlider && document.activeElement !== zoomSlider && userZoom === null) {
        zoomSlider.value = Math.max(minFitZoom, chosenZoom).toFixed(2);
      }
      cam.zoom += (targetZoom - cam.zoom) * Math.min(1, dt * 6);
      cam.x += (mx - cam.x) * Math.min(1, dt * 5.2);
      cam.y += (my - cam.y) * Math.min(1, dt * 5.2);

      // Clamp camera nicely inside world edges
      const halfW = (vw * 0.5) / cam.zoom;
      const halfH = (vh * 0.5) / cam.zoom;
      if (WORLD.WORLD_W > halfW * 2) cam.x = Math.max(halfW, Math.min(WORLD.WORLD_W - halfW, cam.x));
      if (WORLD.WORLD_H > halfH * 2) cam.y = Math.max(halfH, Math.min(WORLD.WORLD_H - halfH, cam.y));
    }

    // Clamp title screen camera inside world bounds too so there's never a dark edge strip
    if (!state.started) {
      const halfW = (vw * 0.5) / cam.zoom;
      const halfH = (vh * 0.5) / cam.zoom;
      if (WORLD.WORLD_W > halfW * 2) cam.x = Math.max(halfW, Math.min(WORLD.WORLD_W - halfW, cam.x));
      if (WORLD.WORLD_H > halfH * 2) cam.y = Math.max(halfH, Math.min(WORLD.WORLD_H - halfH, cam.y));
    }

    // Update particles
    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i];
      h.life += dt;
      h.x += h.vx * dt;
      h.y += h.vy * dt;
      h.vy += 26 * dt;
      if (h.life >= h.maxLife) hearts.splice(i, 1);
    }
    for (let i = fireworks.length - 1; i >= 0; i--) {
      const f = fireworks[i];
      f.life += dt;
      f.x += f.vx * dt;
      f.y += f.vy * dt;
      f.vx *= 0.96;
      f.vy = f.vy * 0.96 + 48 * dt;
      if (f.life >= f.maxLife) fireworks.splice(i, 1);
    }
    for (let i = skyLanterns.length - 1; i >= 0; i--) {
      const l = skyLanterns[i];
      l.life += dt;
      l.x += (l.vx + Math.sin(simTime * 1.4 + l.sway) * 14) * dt;
      l.y += l.vy * dt;
      if (l.life >= l.maxLife) skyLanterns.splice(i, 1);
    }
    for (let i = petals.length - 1; i >= 0; i--) {
      const p = petals[i];
      p.life += dt;
      p.x += (p.vx + Math.sin(simTime * 2 + p.rot) * 20) * dt;
      p.y += p.vy * dt;
      p.rot += p.vrot * dt;
      if (p.life >= p.maxLife) petals.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const t = floatingTexts[i];
      t.life += dt;
      t.y -= 28 * dt;
      if (t.life >= t.maxLife) floatingTexts.splice(i, 1);
    }
  }

  // ==================== DRAWING HELPERS ====================
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
  }

  function drawGlow(x, y, r, color, alpha = 0.35) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, color);
    g.addColorStop(1, "rgba(255,180,80,0)");
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGround() {
    // Rich lush meadow gradient
    const mg = ctx.createLinearGradient(0, 0, 0, WORLD.WORLD_H);
    mg.addColorStop(0, "#4f8d63");
    mg.addColorStop(0.5, "#63a36d");
    mg.addColorStop(1, "#4e8a5c");
    ctx.fillStyle = mg;
    ctx.fillRect(0, 0, WORLD.WORLD_W, WORLD.WORLD_H);

    // Subtle meadow patches for organic handcrafted feel
    ctx.fillStyle = "rgba(148, 212, 130, 0.16)";
    for (let i = 0; i < 18; i++) {
      const px = (i * 257) % WORLD.WORLD_W;
      const py = (i * 193) % WORLD.WORLD_H;
      ctx.beginPath();
      ctx.ellipse(px, py, 140, 88, 0.25, 0, Math.PI * 2);
      ctx.fill();
    }

    // Highway strip for the Nashik Tempo Traveller Bus
    ctx.save();
    ctx.fillStyle = "#53586b";
    ctx.beginPath();
    ctx.roundRect(45, 295, 845, 102, 22);
    ctx.fill();
    ctx.strokeStyle = "#8d8a9c";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.strokeStyle = "#ffd77a";
    ctx.lineWidth = 4;
    ctx.setLineDash([28, 22]);
    ctx.beginPath();
    ctx.moveTo(85, 346);
    ctx.lineTo(860, 346);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // Warm cobblestone / cream garden paths
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    const drawPathPass = (color, extraW) => {
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      for (const p of WORLD.paths) {
        if (p.type === "line") {
          ctx.lineWidth = p.width + extraW;
          ctx.beginPath();
          ctx.moveTo(p.x1, p.y1);
          ctx.lineTo(p.x2, p.y2);
          ctx.stroke();
        } else if (p.type === "quad") {
          ctx.lineWidth = p.width + extraW;
          ctx.beginPath();
          ctx.moveTo(p.x1, p.y1);
          ctx.quadraticCurveTo(p.cx, p.cy, p.x2, p.y2);
          ctx.stroke();
        } else if (p.type === "circle") {
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r + extraW * 0.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };
    drawPathPass("#8f7859", 10);
    drawPathPass("#e3caa0", 0);
    drawPathPass("#eddab9", -18);
    ctx.restore();

    // Wildflowers
    for (const f of WORLD.flowers) {
      const sway = Math.sin(simTime * 1.8 + f.phase) * 1.2;
      ctx.fillStyle = f.color;
      ctx.beginPath();
      ctx.arc(f.x + sway, f.y, f.size, 0, Math.PI * 2);
      ctx.fill();
    }

    // Moonlit Lotus Pond
    const p = WORLD.pond;
    ctx.save();
    ctx.fillStyle = "#c8b38c";
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx + 12, p.ry + 12, 0, 0, Math.PI * 2);
    ctx.fill();
    const wg = ctx.createRadialGradient(p.x, p.y - 25, 20, p.x, p.y, p.rx);
    wg.addColorStop(0, "#4ea3c4");
    wg.addColorStop(0.6, "#326e96");
    wg.addColorStop(1, "#224a70");
    ctx.fillStyle = wg;
    ctx.beginPath();
    ctx.ellipse(p.x, p.y, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();

    // Animated pond ripples & sparkling star reflections
    ctx.strokeStyle = "rgba(255,255,255,0.22)";
    ctx.lineWidth = 2;
    for (let i = 0; i < 6; i++) {
      const rx = p.x - 180 + i * 74;
      const ry = p.y - 45 + (i % 2) * 58;
      const w = 18 + Math.sin(simTime * 2 + i) * 7;
      ctx.beginPath();
      ctx.moveTo(rx - w, ry);
      ctx.lineTo(rx + w, ry);
      ctx.stroke();
    }
    // Lotus pads
    for (const lp of WORLD.lotusPads) {
      ctx.fillStyle = "#4d9b65";
      ctx.beginPath();
      ctx.arc(lp.x, lp.y, lp.r, 0.25, Math.PI * 2 - 0.15);
      ctx.lineTo(lp.x, lp.y);
      ctx.closePath();
      ctx.fill();
      if (lp.flower) {
        ctx.fillStyle = "#ffadc6";
        ctx.beginPath();
        ctx.arc(lp.x, lp.y - 2, 6, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffe580";
        ctx.beginPath();
        ctx.arc(lp.x, lp.y - 2, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();

    // Wooden Lantern Pier deck
    const pier = WORLD.spots.lantern_pier.pier;
    ctx.save();
    ctx.fillStyle = "rgba(18, 30, 48, 0.45)";
    ctx.fillRect(pier.x + 8, pier.y + 8, pier.w, pier.h);
    ctx.fillStyle = "#9c6644";
    roundRect(pier.x, pier.y, pier.w, pier.h, 8);
    ctx.fill();
    ctx.strokeStyle = "#6c4228";
    ctx.lineWidth = 4;
    ctx.stroke();
    for (let y = pier.y + 18; y < pier.y + pier.h; y += 22) {
      ctx.strokeStyle = "rgba(74, 42, 22, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(pier.x + 4, y);
      ctx.lineTo(pier.x + pier.w - 4, y);
      ctx.stroke();
    }
    // Cozy pink/gold love cushion mat at pier tip
    ctx.fillStyle = "#e87093";
    roundRect(pier.x + 36, pier.y + 42, 68, 34, 12);
    ctx.fill();
    ctx.strokeStyle = "#ffe296";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#ffe8f0";
    ctx.font = "bold 16px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("♥", pier.x + 70, pier.y + 65);
    ctx.restore();

    // Central Square mosaic star + subtle directional labels
    ctx.save();
    ctx.translate(1100, 768);
    ctx.strokeStyle = "rgba(217, 126, 36, 0.35)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 74, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(92, 56, 34, 0.72)";
    ctx.fillText("← 2. 7th Std", -138, 30);
    ctx.fillText("4. Vijay Sir →", 138, 30);
    ctx.fillText("↓ 5. Anjali Ma'am • ↙ 7. Treats • ↘ 1. Mandir", 0, 102);
    ctx.fillText("↖ 3. Nashik Bus", -96, -86);
    ctx.fillText("6. Proposal & Pier ↗", 112, -86);
    ctx.restore();

    // Cozy Village Border Wooden Fence
    ctx.save();
    ctx.strokeStyle = "#7a5233";
    ctx.lineWidth = 5;
    ctx.strokeRect(56, 70, WORLD.WORLD_W - 112, WORLD.WORLD_H - 118);
    ctx.restore();
  }

  function drawProposalStation() {
    const b = WORLD.spots.proposal_night.building;
    const cx = b.x + b.w / 2;
    const unlocked = state.unlockedMemories.includes("proposal_night");
    ctx.save();
    // Subtle moonlit indigo-gold aura around the Proposal night train stop
    drawGlow(cx, b.y + 40, 210, "rgba(255, 240, 150, 0.45)", unlocked ? 0.48 : 0.28);

    // Railway sleepers & shining twin steel tracks
    ctx.fillStyle = "#5c4a42";
    for (let x = b.x - 42; x <= b.x + b.w + 42; x += 22) {
      ctx.fillRect(x, b.y + 62, 8, 22);
    }
    ctx.strokeStyle = "#b8c4e0";
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(b.x - 50, b.y + 68); ctx.lineTo(b.x + b.w + 50, b.y + 68); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(b.x - 50, b.y + 79); ctx.lineTo(b.x + b.w + 50, b.y + 79); ctx.stroke();

    // Gentle night-train sway on the rails
    const sway = Math.sin(simTime * 2.2) * 1.4;
    const ty = b.y + sway;

    // Soft ground shadow
    ctx.fillStyle = "rgba(15, 18, 36, 0.34)";
    ctx.beginPath(); ctx.ellipse(cx, b.y + 78, b.w / 2 + 8, 13, 0, 0, Math.PI * 2); ctx.fill();

    // Passenger Coach 1 (Left)
    ctx.fillStyle = "#354978";
    ctx.strokeStyle = "#d0dcf5";
    ctx.lineWidth = 3;
    roundRect(b.x, ty + 8, 178, 60, 10); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = "#ffe596";
      roundRect(b.x + 16 + i * 38, ty + 22, 26, 22, 4); ctx.fill();
    }
    // Connector
    ctx.fillStyle = "#222940";
    ctx.fillRect(b.x + 178, ty + 26, 16, 26);

    // Passenger Engine / Coach 2 (Right)
    ctx.fillStyle = "#41578f";
    roundRect(b.x + 194, ty + 6, 194, 62, [10, 22, 8, 8]); ctx.fill(); ctx.stroke();
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = "#ffe596";
      roundRect(b.x + 210 + i * 38, ty + 22, 26, 22, 4); ctx.fill();
    }
    ctx.fillStyle = "#91d8ff";
    roundRect(b.x + 328, ty + 19, 44, 26, [4, 12, 4, 4]); ctx.fill();
    // Soft headlight cone
    drawGlow(b.x + 408, ty + 46, 70, "rgba(255,244,170,0.8)", 0.42);

    // Wheels
    [b.x + 34, b.x + 144, b.x + 230, b.x + 350].forEach((wx) => {
      ctx.fillStyle = "#1a1f33";
      ctx.beginPath(); ctx.arc(wx, ty + 69, 9, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#b8c6e0";
      ctx.beginPath(); ctx.arc(wx, ty + 69, 4, 0, Math.PI * 2); ctx.fill();
    });

    // Platform Signboard: PROPOSAL • 12:38 AM
    ctx.fillStyle = "#232a4f";
    roundRect(cx - 108, b.y + 92, 216, 28, 10); ctx.fill();
    ctx.strokeStyle = "#fffc59"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.fillStyle = "#fff8dc";
    ctx.font = "bold 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("✦ Proposal • 12:38 AM ✦", cx, b.y + 110);

    // Floating cute Snapchat chat bubbles above the train!
    const bob1 = Math.sin(simTime * 2.4) * 3;
    const bob2 = Math.cos(simTime * 2.1) * 3;
    // 7:00 PM bubble
    ctx.fillStyle = "#fffc59";
    roundRect(b.x + 26, b.y - 26 + bob1, 108, 22, 10); ctx.fill();
    ctx.fillStyle = "#2b242c";
    ctx.font = "bold 10px sans-serif";
    ctx.fillText("7 PM: I love you ♥", b.x + 80, b.y - 12 + bob1);
    // 12:38 AM bubble
    ctx.fillStyle = "#ff6b93";
    roundRect(b.x + 244, b.y - 26 + bob2, 128, 22, 10); ctx.fill();
    ctx.fillStyle = "#fff";
    ctx.fillText("still confused... but yes", b.x + 308, b.y - 12 + bob2);

    ctx.restore();
    drawSpotBadge(WORLD.spots.proposal_night.badgePos.x, WORLD.spots.proposal_night.badgePos.y, "6", unlocked);
  }

  // ==================== LANDMARK RENDERING ====================
  function drawSpotBadge(x, y, numLabel, unlocked) {
    const bob = Math.sin(simTime * 3 + x * 0.01) * 4;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.fillStyle = unlocked ? "#ffd166" : "rgba(32, 24, 48, 0.85)";
    ctx.strokeStyle = unlocked ? "#fff7d6" : "#ffcb6b";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = unlocked ? "#4a2315" : "#fff5db";
    ctx.font = "bold 14px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(unlocked ? "♥" : numLabel, 0, 1);
    ctx.restore();
  }

  function drawHomeTuition7th() {
    const b = WORLD.spots.home_tuition_7th.building;
    const unlocked = state.unlockedMemories.includes("home_tuition_7th");
    ctx.save();
    // Shadow
    ctx.fillStyle = "rgba(30,22,20,0.22)";
    roundRect(b.x + 12, b.y + 42, b.w, b.h - 24, 14);
    ctx.fill();
    // Cream warm house walls
    ctx.fillStyle = "#fff0d1";
    ctx.strokeStyle = "#8a5a44";
    ctx.lineWidth = 4;
    roundRect(b.x, b.y + 34, b.w, b.h - 34, 10);
    ctx.fill();
    ctx.stroke();
    // Terracotta sloped tiled roof
    ctx.fillStyle = "#c85b41";
    ctx.beginPath();
    ctx.moveTo(b.x - 18, b.y + 42);
    ctx.lineTo(b.x + 28, b.y - 10);
    ctx.lineTo(b.x + b.w - 28, b.y - 10);
    ctx.lineTo(b.x + b.w + 18, b.y + 42);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#8d3423";
    ctx.stroke();
    // Roof ridge stripes
    ctx.strokeStyle = "rgba(255, 224, 178, 0.25)";
    ctx.lineWidth = 2;
    for (let x = b.x + 12; x < b.x + b.w - 10; x += 24) {
      ctx.beginPath(); ctx.moveTo(x, b.y + 40); ctx.lineTo(x + 12, b.y - 8); ctx.stroke();
    }
    // Glowing arched door
    ctx.fillStyle = "#7c4a2d";
    roundRect(b.x + b.w / 2 - 26, b.y + 92, 52, 72, [24, 24, 2, 2]);
    ctx.fill();
    ctx.fillStyle = "#ffd98a";
    roundRect(b.x + 36, b.y + 78, 48, 44, 6);
    ctx.fill();
    roundRect(b.x + b.w - 84, b.y + 78, 48, 44, 6);
    ctx.fill();
    ctx.strokeStyle = "#7c4a2d";
    ctx.lineWidth = 3;
    ctx.strokeRect(b.x + 36, b.y + 78, 48, 44);
    ctx.strokeRect(b.x + b.w - 84, b.y + 78, 48, 44);
    // Warm signboard
    ctx.fillStyle = "#2d4f40";
    roundRect(b.x + 48, b.y + 42, b.w - 96, 28, 6);
    ctx.fill();
    ctx.strokeStyle = "#9c6644";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#fff8dc";
    ctx.font = "bold 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("7th Std Home Tuition", b.x + b.w / 2, b.y + 60);
    // Little parked bicycle & chalkboard easel
    ctx.strokeStyle = "#3a7ca5";
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(b.x - 16, b.y + 150, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(b.x + 12, b.y + 150, 11, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(b.x - 16, b.y + 150); ctx.lineTo(b.x - 2, b.y + 135); ctx.lineTo(b.x + 12, b.y + 150); ctx.stroke();
    // Glowing window warmth
    drawGlow(b.x + 60, b.y + 100, 70, "rgba(255,214,120,0.9)", unlocked ? 0.45 : 0.25);
    drawGlow(b.x + b.w - 60, b.y + 100, 70, "rgba(255,214,120,0.9)", unlocked ? 0.45 : 0.25);
    ctx.restore();
    drawSpotBadge(WORLD.spots.home_tuition_7th.badgePos.x, WORLD.spots.home_tuition_7th.badgePos.y, "2", unlocked);
  }

  function drawTravellerBus() {
    const b = WORLD.spots.traveller_bus_nashik.building;
    const unlocked = state.unlockedMemories.includes("traveller_bus_nashik");
    ctx.save();
    // Highway milestone sign
    ctx.fillStyle = "#fff6e0";
    ctx.strokeStyle = "#3c4b6e";
    ctx.lineWidth = 3;
    roundRect(688, 250, 96, 46, 8);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#5c647d";
    ctx.fillRect(732, 296, 8, 26);
    ctx.fillStyle = "#2b3654";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("NASHIK →", 736, 271);
    ctx.font = "10px sans-serif";
    ctx.fillStyle = "#c9466e";
    ctx.fillText("Singing Audition", 736, 286);

    // Shadow under bus
    ctx.fillStyle = "rgba(18, 20, 34, 0.35)";
    ctx.beginPath();
    ctx.ellipse(b.x + b.w / 2, b.y + b.h + 4, b.w / 2 + 6, 16, 0, 0, Math.PI * 2);
    ctx.fill();

    // Luggage rack on top
    ctx.fillStyle = "#485875";
    roundRect(b.x + 30, b.y - 12, b.w - 75, 16, 4);
    ctx.fill();
    ctx.fillStyle = "#e86b8a"; roundRect(b.x + 48, b.y - 26, 38, 17, 4); ctx.fill();
    ctx.fillStyle = "#49b8a9"; roundRect(b.x + 94, b.y - 29, 44, 20, 4); ctx.fill();
    ctx.fillStyle = "#f4b441"; roundRect(b.x + 148, b.y - 24, 34, 15, 4); ctx.fill();

    // Cream Tempo Traveller body
    ctx.fillStyle = "#fff7e8";
    ctx.strokeStyle = "#364564";
    ctx.lineWidth = 4;
    roundRect(b.x, b.y, b.w, b.h - 14, [20, 32, 12, 12]);
    ctx.fill();
    ctx.stroke();

    // Iconic saffron & blue travel stripes
    ctx.fillStyle = "#f39c4b";
    ctx.fillRect(b.x + 3, b.y + 66, b.w - 6, 14);
    ctx.fillStyle = "#3a7bd5";
    ctx.fillRect(b.x + 3, b.y + 80, b.w - 6, 8);

    // Windows glowing with warm music-trip energy
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = "#ffe099";
      roundRect(b.x + 18 + i * 50, b.y + 20, 42, 34, 6);
      ctx.fill();
      ctx.strokeStyle = "#465878";
      ctx.lineWidth = 2.5;
      ctx.stroke();
    }
    // Front windshield
    ctx.fillStyle = "#8cd3ff";
    roundRect(b.x + 180, b.y + 18, 72, 38, [8, 18, 6, 6]);
    ctx.fill();
    ctx.strokeStyle = "#364564";
    ctx.stroke();

    // Route strip text
    ctx.fillStyle = "#2d3b5c";
    ctx.font = "bold 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("TRAVELLER • NASHIK", b.x + 105, b.y + 100);

    // Wheels
    [b.x + 56, b.x + b.w - 58].forEach((wx) => {
      ctx.fillStyle = "#1f2433";
      ctx.beginPath(); ctx.arc(wx, b.y + b.h - 12, 20, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#cbd4e6";
      ctx.beginPath(); ctx.arc(wx, b.y + b.h - 12, 9, 0, Math.PI * 2); ctx.fill();
    });

    // Headlight beam
    drawGlow(b.x + b.w + 18, b.y + 84, 80, "rgba(255,234,150,0.85)", 0.42);
    // Floating music note above bus
    ctx.fillStyle = "#ffd966";
    ctx.font = "bold 20px sans-serif";
    ctx.fillText("♪", b.x + 85, b.y - 36 + Math.sin(simTime * 3) * 5);
    ctx.fillStyle = "#ff9eb8";
    ctx.fillText("♫", b.x + 185, b.y - 42 + Math.cos(simTime * 3.2) * 5);
    ctx.restore();
    drawSpotBadge(WORLD.spots.traveller_bus_nashik.badgePos.x, WORLD.spots.traveller_bus_nashik.badgePos.y, "3", unlocked);
  }

  function drawVijaySirTuition() {
    const b = WORLD.spots.vijay_sir_tuition_9th.building;
    const unlocked = state.unlockedMemories.includes("vijay_sir_tuition_9th");
    ctx.save();
    ctx.fillStyle = "rgba(24, 22, 32, 0.24)";
    roundRect(b.x + 12, b.y + 42, b.w, b.h - 22, 12);
    ctx.fill();
    // Classic cream/mint coaching class building
    ctx.fillStyle = "#f4efe1";
    ctx.strokeStyle = "#486b5e";
    ctx.lineWidth = 4;
    roundRect(b.x, b.y + 30, b.w, b.h - 30, 8);
    ctx.fill();
    ctx.stroke();
    // Flat parapet roof with teal trim
    ctx.fillStyle = "#3d7a65";
    roundRect(b.x - 10, b.y + 12, b.w + 20, 26, 6);
    ctx.fill();
    ctx.strokeStyle = "#244c3f";
    ctx.stroke();
    // Prominent green signboard
    ctx.fillStyle = "#215a46";
    roundRect(b.x + 28, b.y - 6, b.w - 56, 36, 8);
    ctx.fill();
    ctx.strokeStyle = "#f4c973";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#fff9dc";
    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Vijay Sir's Tuition • 9th Std", b.x + b.w / 2, b.y + 17);
    // Double doorway & warm classroom windows
    ctx.fillStyle = "#7a5233";
    roundRect(b.x + b.w / 2 - 28, b.y + 98, 56, 82, 4);
    ctx.fill();
    for (const wx of [b.x + 32, b.x + b.w - 94]) {
      ctx.fillStyle = "#ffe599";
      roundRect(wx, b.y + 76, 62, 46, 5);
      ctx.fill();
      ctx.strokeStyle = "#3d7a65";
      ctx.lineWidth = 3;
      ctx.stroke();
      drawGlow(wx + 31, b.y + 99, 68, "rgba(255,220,130,0.8)", unlocked ? 0.45 : 0.25);
    }
    // Parked cute scooter outside
    ctx.fillStyle = "#eb6d8d";
    roundRect(b.x + b.w - 30, b.y + 150, 38, 16, 7);
    ctx.fill();
    ctx.fillStyle = "#2e2e3d";
    ctx.beginPath(); ctx.arc(b.x + b.w - 22, b.y + 168, 8, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(b.x + b.w + 2, b.y + 168, 8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    drawSpotBadge(WORLD.spots.vijay_sir_tuition_9th.badgePos.x, WORLD.spots.vijay_sir_tuition_9th.badgePos.y, "4", unlocked);
  }

  function drawAnjaliMamTuition() {
    const b = WORLD.spots.hindi_marathi_diwali.building;
    const unlocked = state.unlockedMemories.includes("hindi_marathi_diwali");
    ctx.save();
    // Shadow
    ctx.fillStyle = "rgba(26, 20, 32, 0.24)";
    roundRect(b.x + 12, b.y + 38, b.w, b.h - 20, 12);
    ctx.fill();
    // Warm cozy cream home-tuition cottage
    ctx.fillStyle = "#fff1da";
    ctx.strokeStyle = "#8a5c4a";
    ctx.lineWidth = 4;
    roundRect(b.x, b.y + 32, b.w, b.h - 32, 10);
    ctx.fill();
    ctx.stroke();
    // Soft plum-slate tiled roof
    ctx.fillStyle = "#6c4b6e";
    ctx.beginPath();
    ctx.moveTo(b.x - 16, b.y + 40);
    ctx.lineTo(b.x + 30, b.y - 12);
    ctx.lineTo(b.x + b.w - 30, b.y - 12);
    ctx.lineTo(b.x + b.w + 16, b.y + 40);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#48304a";
    ctx.stroke();
    // Door & cozy warm windows
    ctx.fillStyle = "#7a4e36";
    roundRect(b.x + b.w / 2 - 28, b.y + 88, 56, 72, 6);
    ctx.fill();
    ctx.fillStyle = "#ffe09a";
    roundRect(b.x + 36, b.y + 78, 52, 46, 6); ctx.fill();
    roundRect(b.x + b.w - 88, b.y + 78, 52, 46, 6); ctx.fill();
    ctx.strokeStyle = "#7a4e36";
    ctx.lineWidth = 3;
    ctx.strokeRect(b.x + 36, b.y + 78, 52, 46);
    ctx.strokeRect(b.x + b.w - 88, b.y + 78, 52, 46);
    // Warm window glow & subtle potted jasmine plants
    drawGlow(b.x + 62, b.y + 100, 68, "rgba(255,220,130,0.85)", unlocked ? 0.42 : 0.25);
    drawGlow(b.x + b.w - 62, b.y + 100, 68, "rgba(255,220,130,0.85)", unlocked ? 0.42 : 0.25);
    [b.x + 18, b.x + b.w - 18].forEach((px) => {
      ctx.fillStyle = "#b56743";
      roundRect(px - 10, b.y + 144, 20, 16, 3); ctx.fill();
      ctx.fillStyle = "#4d8c5b";
      ctx.beginPath(); ctx.arc(px, b.y + 138, 12, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#fff8dc";
      ctx.beginPath(); ctx.arc(px - 4, b.y + 135, 2.5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(px + 4, b.y + 140, 2.5, 0, Math.PI * 2); ctx.fill();
    });
    // Clean signboard Anjali Ma'am • हिंदी • मराठी
    ctx.fillStyle = "#4a324d";
    roundRect(b.x + 34, b.y + 44, b.w - 68, 28, 8);
    ctx.fill();
    ctx.strokeStyle = "#ffd97d";
    ctx.lineWidth = 2.5;
    ctx.stroke();
    ctx.fillStyle = "#fff8dc";
    ctx.font = "bold 12px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("Anjali Ma'am • हिंदी • मराठी", b.x + b.w / 2, b.y + 62);
    ctx.restore();
    drawSpotBadge(WORLD.spots.hindi_marathi_diwali.badgePos.x, WORLD.spots.hindi_marathi_diwali.badgePos.y, "5", unlocked);
  }

  function drawChaiTreatStop() {
    const b = WORLD.spots.chai_treat_stop.building;
    const sw = WORLD.spots.chai_treat_stop.swing;
    const unlocked = state.unlockedMemories.includes("chai_treat_stop");
    ctx.save();
    // Wooden Jhula swing beside stall
    ctx.strokeStyle = "#6f462d";
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.moveTo(sw.x - 36, sw.y + 72); ctx.lineTo(sw.x - 24, sw.y - 12); ctx.lineTo(sw.x + 36, sw.y - 12); ctx.lineTo(sw.x + 48, sw.y + 72); ctx.stroke();
    const swingOff = Math.sin(simTime * 1.9) * 5;
    ctx.strokeStyle = "#a3704d"; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(sw.x - 10, sw.y - 12); ctx.lineTo(sw.x - 10 + swingOff, sw.y + 44); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sw.x + 22, sw.y - 12); ctx.lineTo(sw.x + 22 + swingOff, sw.y + 44); ctx.stroke();
    ctx.fillStyle = "#e87093";
    roundRect(sw.x - 18 + swingOff, sw.y + 42, 48, 12, 4); ctx.fill();
    ctx.strokeStyle = "#ffd875"; ctx.lineWidth = 2; ctx.stroke();

    // Stall shadow & body
    ctx.fillStyle = "rgba(30,22,26,0.22)";
    roundRect(b.x + 10, b.y + 26, b.w, b.h - 10, 14); ctx.fill();
    ctx.fillStyle = "#fff2dc";
    ctx.strokeStyle = "#a6536b";
    ctx.lineWidth = 4;
    roundRect(b.x, b.y + 26, b.w, b.h - 26, 10); ctx.fill(); ctx.stroke();
    // Striped pastel canopy
    ctx.fillStyle = "#eb6d8d";
    ctx.beginPath();
    ctx.moveTo(b.x - 14, b.y + 30);
    ctx.lineTo(b.x + 22, b.y - 10);
    ctx.lineTo(b.x + b.w - 22, b.y - 10);
    ctx.lineTo(b.x + b.w + 14, b.y + 30);
    ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "#a63c5b"; ctx.stroke();
    // Sign
    ctx.fillStyle = "#5c2138";
    roundRect(b.x + 18, b.y + 34, b.w - 36, 26, 7); ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = "#fff5d6";
    ctx.font = "bold 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Chai & Treats ☕", b.x + b.w / 2, b.y + 51);
    // Serving counter with steaming cups & ice cream
    ctx.fillStyle = "#c9835b";
    roundRect(b.x + 20, b.y + 82, b.w - 40, 18, 4); ctx.fill();
    ctx.fillStyle = "#ffd166";
    roundRect(b.x + 48, b.y + 68, 12, 14, 3); ctx.fill();
    roundRect(b.x + 70, b.y + 68, 12, 14, 3); ctx.fill();
    // Cute ice cream cone
    ctx.fillStyle = "#e09f5e";
    ctx.beginPath(); ctx.moveTo(b.x + 132, b.y + 82); ctx.lineTo(b.x + 140, b.y + 66); ctx.lineTo(b.x + 148, b.y + 82); ctx.fill();
    ctx.fillStyle = "#ff9eb8";
    ctx.beginPath(); ctx.arc(b.x + 140, b.y + 64, 7, 0, Math.PI * 2); ctx.fill();
    // Fairy lights
    for (let x = b.x + 6; x <= b.x + b.w - 6; x += 26) {
      ctx.fillStyle = "#ffe580";
      ctx.beginPath(); ctx.arc(x, b.y + 28, 3.8, 0, Math.PI * 2); ctx.fill();
    }
    drawGlow(b.x + b.w / 2, b.y + 66, 85, "rgba(255,205,150,0.85)", unlocked ? 0.42 : 0.25);
    ctx.restore();
    drawSpotBadge(WORLD.spots.chai_treat_stop.badgePos.x, WORLD.spots.chai_treat_stop.badgePos.y, "7", unlocked);
  }

  function drawRadhaKrishnaTemple() {
    const b = WORLD.spots.radha_krishna_temple.building;
    const cx = b.x + b.w / 2;
    const unlocked = state.unlockedMemories.includes("radha_krishna_temple");
    ctx.save();

    // Huge bright radiant divine sunburst aura behind the grand Mandir!
    const auraR = 320 + Math.sin(simTime * 1.8) * 14;
    const skyGlow = ctx.createRadialGradient(cx, b.y + 85, 25, cx, b.y + 85, auraR);
    skyGlow.addColorStop(0, "rgba(255, 252, 220, 0.92)");
    skyGlow.addColorStop(0.32, "rgba(255, 226, 128, 0.62)");
    skyGlow.addColorStop(0.68, "rgba(255, 196, 86, 0.24)");
    skyGlow.addColorStop(1, "rgba(255, 180, 60, 0)");
    ctx.fillStyle = skyGlow;
    ctx.beginPath();
    ctx.arc(cx, b.y + 85, auraR, 0, Math.PI * 2);
    ctx.fill();

    // Rotating gentle divine light rays emanating behind the Shikhara
    ctx.save();
    ctx.translate(cx, b.y + 62);
    ctx.rotate(simTime * 0.04);
    ctx.strokeStyle = "rgba(255, 248, 200, 0.34)";
    ctx.lineWidth = 10;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * 65, Math.sin(a) * 65);
      ctx.lineTo(Math.cos(a) * 260, Math.sin(a) * 260);
      ctx.stroke();
    }
    ctx.restore();

    // Royal white-gold marble courtyard carpet & wide ceremonial staircase
    ctx.fillStyle = "#fff7e8";
    ctx.strokeStyle = "#e0a943";
    ctx.lineWidth = 3.5;
    roundRect(b.x - 28, b.y + b.h - 14, b.w + 56, 36, 10); ctx.fill(); ctx.stroke();
    // Red & gold velvet path carpet leading straight up to Shri Radha Krishna!
    ctx.fillStyle = "#d93b61";
    roundRect(cx - 58, b.y + b.h + 18, 116, 112, 10); ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4; ctx.stroke();
    // Wide golden marble steps
    for (let s = 0; s < 3; s++) {
      ctx.fillStyle = s % 2 === 0 ? "#fff9ee" : "#fae8c8";
      ctx.strokeStyle = "#d49c45"; ctx.lineWidth = 2.5;
      roundRect(cx - 88 - s * 16, b.y + b.h - 4 + s * 14, 176 + s * 32, 15, 4);
      ctx.fill(); ctx.stroke();
    }

    // Towering golden-ivory main Shikhara (temple spire)
    ctx.fillStyle = "#fff0cf";
    ctx.strokeStyle = "#c98229";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cx - 106, b.y + 42);
    ctx.quadraticCurveTo(cx - 80, b.y - 76, cx, b.y - 122);
    ctx.quadraticCurveTo(cx + 80, b.y - 76, cx + 106, b.y + 42);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Carved vertical golden ribs on Shikhara
    ctx.fillStyle = "#fff9ec";
    ctx.beginPath();
    ctx.moveTo(cx - 60, b.y + 42);
    ctx.quadraticCurveTo(cx - 44, b.y - 52, cx, b.y - 100);
    ctx.quadraticCurveTo(cx + 44, b.y - 52, cx + 60, b.y + 42);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    // Golden Kalasha crown & fluttering saffron Dhwaja flag
    ctx.fillStyle = "#ffd84d";
    ctx.beginPath(); ctx.arc(cx, b.y - 130, 12, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#b56f14"; ctx.lineWidth = 2.5; ctx.stroke();
    ctx.strokeStyle = "#a36319"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(cx, b.y - 142); ctx.lineTo(cx, b.y - 180); ctx.stroke();
    const flutter = Math.sin(simTime * 4) * 5;
    ctx.fillStyle = "#ff7a18";
    ctx.beginPath();
    ctx.moveTo(cx, b.y - 180);
    ctx.lineTo(cx + 50, b.y - 165 + flutter);
    ctx.lineTo(cx, b.y - 150);
    ctx.closePath(); ctx.fill();

    // Twin grand side Mandap domes
    [cx - 148, cx + 148].forEach((sx) => {
      ctx.fillStyle = "#fff1d4";
      ctx.strokeStyle = "#c98229";
      ctx.lineWidth = 3.5;
      ctx.beginPath(); ctx.arc(sx, b.y + 42, 42, Math.PI, 0); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffd84d";
      ctx.beginPath(); ctx.arc(sx, b.y - 5, 8, 0, Math.PI * 2); ctx.fill();
    });

    // Radiant Pearl-Marble Main Temple Hall
    const wallGrad = ctx.createLinearGradient(0, b.y + 38, 0, b.y + b.h);
    wallGrad.addColorStop(0, "#fffdf6");
    wallGrad.addColorStop(1, "#ffebd0");
    ctx.fillStyle = wallGrad;
    ctx.strokeStyle = "#c98229";
    ctx.lineWidth = 4.5;
    roundRect(b.x, b.y + 38, b.w, b.h - 46, 10); ctx.fill(); ctx.stroke();

    // Carved marble pillars
    [b.x + 28, b.x + 76, b.x + b.w - 94, b.x + b.w - 46].forEach((px) => {
      ctx.fillStyle = "#fff6e5";
      ctx.strokeStyle = "#d4983a";
      ctx.lineWidth = 2.5;
      roundRect(px, b.y + 48, 18, b.h - 58, 4); ctx.fill(); ctx.stroke();
      ctx.fillStyle = "#ffd166";
      ctx.fillRect(px - 2, b.y + 46, 22, 8);
      ctx.fillRect(px - 2, b.y + b.h - 14, 22, 8);
    });

    // Twinkling marigold torans & golden festival bulbs along roof edge
    for (let x = b.x + 12; x <= b.x + b.w - 12; x += 18) {
      ctx.fillStyle = x % 36 === 0 ? "#ff9f1c" : "#ffe169";
      ctx.beginPath(); ctx.arc(x, b.y + 48 + Math.sin(x * 0.08) * 3, 6.5, 0, Math.PI * 2); ctx.fill();
    }

    // WIDE, BLAZINGLY BRIGHT GARBHAGRIHA (SANCTUM ARCH) WITH SHRI RADHA KRISHNA DEITIES!
    const archX = cx - 96;
    const archW = 192;
    const archBottom = b.y + b.h - 8;
    const sanctumGrad = ctx.createRadialGradient(cx, b.y + 132, 12, cx, b.y + 132, 110);
    sanctumGrad.addColorStop(0, "#fffef5");
    sanctumGrad.addColorStop(0.55, "#ffe999");
    sanctumGrad.addColorStop(1, "#f7be59");
    ctx.fillStyle = sanctumGrad;
    ctx.strokeStyle = "#d4881f";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(archX, archBottom);
    ctx.lineTo(archX, b.y + 98);
    ctx.quadraticCurveTo(cx, b.y + 46, archX + archW, b.y + 98);
    ctx.lineTo(archX + archW, archBottom);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    // Inner glowing Prabhamandal (divine golden halo) directly behind the deities
    ctx.fillStyle = "rgba(255, 255, 240, 0.85)";
    ctx.beginPath(); ctx.arc(cx, b.y + 134, 62, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ffb703"; ctx.lineWidth = 2.5; ctx.stroke();

    // Raised golden lotus pedestal inside sanctum
    ctx.fillStyle = "#e65c8a";
    roundRect(cx - 72, archBottom - 18, 144, 16, 8); ctx.fill();
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2.5; ctx.stroke();

    const dy = archBottom - 16;

    // ----- DEITY: SHRI KRISHNA (Left) -----
    const kx = cx - 32;
    // Bright golden Pitambara dhoti
    ctx.fillStyle = "#ffbe0b";
    ctx.strokeStyle = "#e07a16"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(kx - 24, dy); ctx.lineTo(kx - 14, dy - 56); ctx.lineTo(kx + 14, dy - 56); ctx.lineTo(kx + 24, dy); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Sky-blue Shyam torso
    ctx.fillStyle = "#5ca9e6";
    roundRect(kx - 15, dy - 60, 30, 26, 8); ctx.fill();
    // White-gold Vaijayanti mala
    ctx.strokeStyle = "#fff5c2"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(kx, dy - 56, 11, 0.2, Math.PI - 0.2); ctx.stroke();
    // Divine Shyam face
    ctx.fillStyle = "#63b3ed";
    ctx.beginPath(); ctx.arc(kx, dy - 71, 13, 0, Math.PI * 2); ctx.fill();
    // Dark curls, golden mukut & glowing teal Mor-Pankh peacock feather!
    ctx.fillStyle = "#1e2438";
    ctx.beginPath(); ctx.arc(kx, dy - 74, 13.5, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.moveTo(kx - 10, dy - 83); ctx.lineTo(kx, dy - 98); ctx.lineTo(kx + 10, dy - 83); ctx.closePath(); ctx.fill();
    ctx.save();
    ctx.translate(kx - 10, dy - 97);
    ctx.rotate(-0.42);
    ctx.fillStyle = "#1fa1a8"; ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.ellipse(0, 0, 6, 10, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = "#1d2d6b"; ctx.beginPath(); ctx.arc(0, 0, 2.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
    // Tilak, serene eyes & gentle smile
    ctx.strokeStyle = "#fff8d6"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(kx, dy - 79); ctx.lineTo(kx, dy - 73); ctx.stroke();
    ctx.fillStyle = "#1a1f36";
    ctx.beginPath(); ctx.arc(kx - 4, dy - 71, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(kx + 4, dy - 71, 1.5, 0, Math.PI * 2); ctx.fill();
    // Golden Bansuri (flute)
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 4.5; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(kx - 28, dy - 46); ctx.lineTo(kx + 28, dy - 56); ctx.stroke();
    ctx.strokeStyle = "#fffdf0"; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.moveTo(kx - 28, dy - 46); ctx.lineTo(kx + 28, dy - 56); ctx.stroke();

    // ----- DEITY: SHRI RADHA RANI (Right) -----
    const rx = cx + 32;
    // Flowing rani-pink & gold lehenga
    ctx.fillStyle = "#e63973";
    ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(rx - 26, dy); ctx.lineTo(rx - 12, dy - 56); ctx.lineTo(rx + 12, dy - 56); ctx.lineTo(rx + 26, dy); ctx.closePath(); ctx.fill(); ctx.stroke();
    // Golden odhani
    ctx.strokeStyle = "#ffe27a"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.moveTo(rx + 13, dy - 54); ctx.quadraticCurveTo(rx + 26, dy - 32, rx + 20, dy - 10); ctx.stroke();
    // Luminous face
    ctx.fillStyle = "#ffe2c2";
    ctx.beginPath(); ctx.arc(rx, dy - 69, 13, 0, Math.PI * 2); ctx.fill();
    // Hair & golden crown
    ctx.fillStyle = "#2d1b2e";
    ctx.beginPath(); ctx.arc(rx, dy - 72, 13.5, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.moveTo(rx - 10, dy - 81); ctx.lineTo(rx, dy - 96); ctx.lineTo(rx + 10, dy - 81); ctx.closePath(); ctx.fill();
    // Bindi, eyes, warm smile & garland
    ctx.fillStyle = "#e63973"; ctx.beginPath(); ctx.arc(rx, dy - 75, 2, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#2d1b2e";
    ctx.beginPath(); ctx.arc(rx - 4, dy - 69, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(rx + 4, dy - 69, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#ff9f1c"; ctx.lineWidth = 3.5;
    ctx.beginPath(); ctx.arc(rx, dy - 54, 10, 0.2, Math.PI - 0.2); ctx.stroke();
    // Pink lotus flower held gently
    ctx.fillStyle = "#ff9eb8"; ctx.beginPath(); ctx.arc(rx - 12, dy - 42, 5, 0, Math.PI * 2); ctx.fill();

    // Two swinging brass bells framing the sanctum arch
    const bellSway = Math.sin(simTime * 2.4) * 2.5;
    [archX + 26, archX + archW - 26].forEach((bx) => {
      ctx.strokeStyle = "#ffd166"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(bx, b.y + 84); ctx.lineTo(bx + bellSway, b.y + 98); ctx.stroke();
      ctx.fillStyle = "#f4c44e";
      ctx.beginPath(); ctx.arc(bx + bellSway, b.y + 100, 5.5, Math.PI, 0);
      ctx.lineTo(bx + 8 + bellSway, b.y + 108); ctx.lineTo(bx - 8 + bellSway, b.y + 108); ctx.closePath(); ctx.fill();
    });

    // Radiant royal title plaque
    ctx.fillStyle = "#7a203e";
    roundRect(cx - 134, b.y + 8, 268, 30, 10); ctx.fill();
    ctx.strokeStyle = "#ffe169"; ctx.lineWidth = 3; ctx.stroke();
    ctx.fillStyle = "#fff9dc";
    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("✦ Shri Radha Krishna Mandir ✦", cx, b.y + 28);

    ctx.restore();
    drawSpotBadge(WORLD.spots.radha_krishna_temple.badgePos.x, WORLD.spots.radha_krishna_temple.badgePos.y, "1", unlocked);
  }

  function drawPierArch() {
    const a = WORLD.spots.lantern_pier.arch;
    const unlocked = state.unlockedMemories.length >= STORY.memories.length;
    ctx.save();
    ctx.strokeStyle = unlocked ? "#ffd166" : "#8b725e";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(a.x, a.y + 12, 66, Math.PI, 0);
    ctx.stroke();
    // Fairy lights along arch
    for (let i = 0; i <= 8; i++) {
      const ang = Math.PI + (i / 8) * Math.PI;
      const lx = a.x + Math.cos(ang) * 66;
      const ly = a.y + 12 + Math.sin(ang) * 66;
      ctx.fillStyle = unlocked ? "#ffe580" : "rgba(255,220,160,0.4)";
      ctx.beginPath(); ctx.arc(lx, ly, 4.5, 0, Math.PI * 2); ctx.fill();
      if (unlocked) drawGlow(lx, ly, 28, "rgba(255,214,102,0.8)", 0.35);
    }
    if (!unlocked) {
      // Soft glowing lock ribbon
      ctx.fillStyle = "rgba(42, 30, 58, 0.78)";
      roundRect(a.x - 42, a.y - 10, 84, 24, 12);
      ctx.fill();
      ctx.fillStyle = "#ffe6a7";
      ctx.font = "bold 11px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(`🔒 ${STORY.memories.length}/${STORY.memories.length} Spots`, a.x, a.y + 6);
    }
    ctx.restore();
    drawSpotBadge(WORLD.spots.lantern_pier.badgePos.x, WORLD.spots.lantern_pier.badgePos.y, "★", unlocked);
  }

  function drawTree(t) {
    const sway = Math.sin(simTime * 1.4 + t.swayPhase) * 2.5;
    ctx.save();
    ctx.fillStyle = "rgba(20, 24, 20, 0.2)";
    ctx.beginPath(); ctx.ellipse(t.x + 6, t.y + 10, t.r * 0.9, t.r * 0.38, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#6e472b";
    ctx.fillRect(t.x - 7, t.y - 24, 14, 34);
    ctx.fillStyle = t.palette[0];
    ctx.beginPath(); ctx.arc(t.x + sway, t.y - 38, t.r, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = t.palette[1];
    ctx.beginPath(); ctx.arc(t.x - 8 + sway, t.y - 46, t.r * 0.76, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = t.palette[2];
    ctx.beginPath(); ctx.arc(t.x + 6 + sway, t.y - 52, t.r * 0.52, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawLamp(l) {
    ctx.save();
    ctx.fillStyle = "#3c323e";
    ctx.fillRect(l.x - 3, l.y - 36, 6, 38);
    ctx.fillStyle = "#ffd97d";
    ctx.beginPath(); ctx.arc(l.x, l.y - 40, 7, 0, Math.PI * 2); ctx.fill();
    drawGlow(l.x, l.y - 40, 68, "rgba(255,212,110,0.9)", 0.25 + duskBlend * 0.45);
    ctx.restore();
  }

  function drawDiya(d) {
    const flick = 0.8 + Math.sin(simTime * 11 + d.phase) * 0.2;
    ctx.save();
    ctx.fillStyle = "#c96f32";
    ctx.beginPath(); ctx.ellipse(d.x, d.y, 8, 4.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffea70";
    ctx.beginPath();
    ctx.moveTo(d.x, d.y - 12 * flick);
    ctx.lineTo(d.x - 4, d.y - 2);
    ctx.lineTo(d.x + 4, d.y - 2);
    ctx.closePath();
    ctx.fill();
    drawGlow(d.x, d.y - 6, 40, "rgba(255,195,70,0.95)", 0.42 * flick);
    ctx.restore();
  }

  function drawCentralPlanter() {
    ctx.save();
    ctx.fillStyle = "#8a5a44";
    ctx.beginPath(); ctx.ellipse(1100, 760, 34, 24, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#488f60";
    ctx.beginPath(); ctx.arc(1100, 725, 30, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffd166";
    ctx.beginPath(); ctx.arc(1086, 718, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1114, 722, 4.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(1100, 706, 5, 0, Math.PI * 2); ctx.fill();
    drawGlow(1100, 718, 72, "rgba(255,220,120,0.8)", 0.25 + duskBlend * 0.3);
    ctx.restore();
  }

  function drawBench(bx, by) {
    ctx.save();
    ctx.fillStyle = "#8d5b3b";
    roundRect(bx, by, 54, 16, 4); ctx.fill();
    ctx.fillStyle = "#5c3822";
    ctx.fillRect(bx + 6, by + 14, 6, 8);
    ctx.fillRect(bx + 42, by + 14, 6, 8);
    ctx.restore();
  }

  function drawCharacter(ch, label, isPlayer = false) {
    const bob = isPlayer ? Math.abs(Math.sin(ch.walkPhase)) * 3.5 : Math.sin(simTime * 2 + ch.x) * 1.2;
    const hop = ch.hopTimer ? Math.sin((ch.hopTimer / 0.38) * Math.PI) * 16 : 0;
    const y = ch.y - bob - hop;

    ctx.save();
    // Soft ground shadow
    ctx.fillStyle = "rgba(20, 18, 30, 0.26)";
    ctx.beginPath(); ctx.ellipse(ch.x, ch.y + 4, 13, 6, 0, 0, Math.PI * 2); ctx.fill();

    // Feet/legs
    const step = isPlayer ? Math.sin(ch.walkPhase) * 4 : 0;
    ctx.fillStyle = ch.pants || "#33415c";
    roundRect(ch.x - 8, y - 12 + step * 0.5, 6, 12, 3); ctx.fill();
    roundRect(ch.x + 2, y - 12 - step * 0.5, 6, 12, 3); ctx.fill();

    // Torso / outfit
    ctx.fillStyle = ch.shirt;
    roundRect(ch.x - 11, y - 32, 22, 22, 7);
    ctx.fill();
    if (ch.shirtTrim) {
      ctx.fillStyle = ch.shirtTrim;
      ctx.fillRect(ch.x - 11, y - 16, 22, 4);
    }

    // Head
    ctx.fillStyle = ch.skin || "#e8b994";
    ctx.beginPath(); ctx.arc(ch.x, y - 42, 13, 0, Math.PI * 2); ctx.fill();

    // Hair
    ctx.fillStyle = ch.hair || "#2a2026";
    ctx.beginPath(); ctx.arc(ch.x, y - 45, 13.5, Math.PI, Math.PI * 2); ctx.fill();
    if (ch.isElderWoman) {
      // Graceful silver-grey bun & gentle saree pallu across shoulder
      ctx.beginPath(); ctx.arc(ch.x + 12, y - 48, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = ch.shirtTrim || "#ffd875";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(ch.x - 10, y - 30); ctx.lineTo(ch.x + 10, y - 14); ctx.stroke();
      // Traditional maroon bindi
      ctx.fillStyle = "#b81d38";
      ctx.beginPath(); ctx.arc(ch.x, y - 46, 1.8, 0, Math.PI * 2); ctx.fill();
    }
    if (ch.hasCrown) {
      // Longer cute hair sides for Meethudi
      ctx.fillRect(ch.x - 13, y - 46, 5, 16);
      ctx.fillRect(ch.x + 8, y - 46, 5, 16);
      // Tiny sparkling Malkin crown!
      ctx.fillStyle = "#ffd166";
      ctx.strokeStyle = "#b87414";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(ch.x - 7, y - 56);
      ctx.lineTo(ch.x - 5, y - 64);
      ctx.lineTo(ch.x, y - 59);
      ctx.lineTo(ch.x + 5, y - 64);
      ctx.lineTo(ch.x + 7, y - 56);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }

    // Eyes & rosy cheeks (blink gently + subtle look direction!)
    const blinking = Math.sin(simTime * 0.9 + (ch.hasCrown ? 2 : 0)) > 0.985;
    const lookX = ch.facing === "left" ? -1.8 : (ch.facing === "right" ? 1.8 : 0);
    const lookY = ch.facing === "up" ? -1.2 : (ch.facing === "down" ? 0.6 : 0);
    if (!blinking) {
      ctx.fillStyle = "#2b1f27";
      ctx.beginPath(); ctx.arc(ch.x - 4.5 + lookX, y - 41 + lookY, 2, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(ch.x + 4.5 + lookX, y - 41 + lookY, 2, 0, Math.PI * 2); ctx.fill();
    }
    if (ch.glasses) {
      ctx.strokeStyle = "#2e2e3d";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(ch.x - 8, y - 44, 6.5, 5);
      ctx.strokeRect(ch.x + 1.5, y - 44, 6.5, 5);
      ctx.beginPath(); ctx.moveTo(ch.x - 1.5, y - 42); ctx.lineTo(ch.x + 1.5, y - 42); ctx.stroke();
    }
    ctx.fillStyle = "rgba(255, 120, 150, 0.45)";
    ctx.beginPath(); ctx.arc(ch.x - 8, y - 37.5, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(ch.x + 8, y - 37.5, 2.5, 0, Math.PI * 2); ctx.fill();

    // Cute name label
    if (label) {
      ctx.font = "bold 11px sans-serif";
      const tw = ctx.measureText(label).width + 12;
      const ly = ch.hasCrown ? y - 78 : y - 66;
      ctx.fillStyle = ch.hasCrown ? "rgba(186, 56, 98, 0.86)" : "rgba(28, 30, 48, 0.78)";
      roundRect(ch.x - tw / 2, ly - 10, tw, 17, 9);
      ctx.fill();
      ctx.fillStyle = "#fff8e8";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, ch.x, ly - 1);
    }
    ctx.restore();
  }

  function drawCat(cat) {
    const bob = Math.abs(Math.sin(simTime * 4)) * 1.5;
    ctx.save();
    ctx.fillStyle = "rgba(20,18,28,0.22)";
    ctx.beginPath(); ctx.ellipse(cat.x, cat.y + 4, 10, 4, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#f4a261";
    ctx.beginPath(); ctx.ellipse(cat.x, cat.y - 6 - bob, 11, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(cat.x + 9, cat.y - 12 - bob, 7, 0, Math.PI * 2); ctx.fill();
    // Ears
    ctx.beginPath(); ctx.moveTo(cat.x + 4, cat.y - 17 - bob); ctx.lineTo(cat.x + 6, cat.y - 24 - bob); ctx.lineTo(cat.x + 10, cat.y - 18 - bob); ctx.fill();
    ctx.beginPath(); ctx.moveTo(cat.x + 10, cat.y - 18 - bob); ctx.lineTo(cat.x + 14, cat.y - 24 - bob); ctx.lineTo(cat.x + 15, cat.y - 16 - bob); ctx.fill();
    ctx.fillStyle = "#2b1f27";
    ctx.beginPath(); ctx.arc(cat.x + 11.5, cat.y - 12 - bob, 1.4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function drawGuideSparkles() {
    if (!state.started) return;
    const nextId = getNextTargetId();
    const target = WORLD.spots[nextId];
    if (!target) return;
    const mx = (players[0].x + players[1].x) * 0.5;
    const my = (players[0].y + players[1].y) * 0.5;
    const dist = Math.hypot(target.interactX - mx, target.interactY - my);
    if (dist < 110) return;

    // Gentle dotted firefly trail pointing from couple toward next spot
    const dx = (target.interactX - mx) / dist;
    const dy = (target.interactY - my) / dist;
    ctx.save();
    for (let i = 1; i <= 5; i++) {
      const step = 48 + i * 32 + ((simTime * 36) % 32);
      if (step > dist - 40) continue;
      const sx = mx + dx * step;
      const sy = my + dy * step + Math.sin(simTime * 3 + i) * 3;
      const alpha = Math.max(0.15, 0.85 - i * 0.14);
      ctx.fillStyle = `rgba(255, 224, 120, ${alpha})`;
      ctx.beginPath();
      ctx.arc(sx, sy, 4.2 - i * 0.4, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // ==================== MAIN RENDER ====================
  function render() {
    ctx.save();
    ctx.clearRect(0, 0, vw, vh);

    // Camera transform
    ctx.translate(vw * 0.5, vh * 0.5);
    ctx.scale(cam.zoom, cam.zoom);
    ctx.translate(-cam.x, -cam.y);

    drawGround();
    drawGuideSparkles();

    // Sacred aarti diyas at Shri Radha Krishna Mandir
    WORLD.diyas.forEach(drawDiya);

    // Collectibles
    for (const item of WORLD.collectibles) {
      if (state.collectedIds.includes(item.id)) continue;
      const by = item.y + Math.sin(simTime * 3.5 + item.x) * 5;
      drawGlow(item.x, by, 30, item.color, 0.4);
      ctx.fillStyle = item.color;
      ctx.font = "bold 20px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(item.glyph, item.x, by + 6);
    }

    // Soft tap-to-walk ripple ring on phones
    if (walkTarget) {
      const rp = 10 + (Math.sin(simTime * 8) * 0.5 + 0.5) * 8;
      ctx.save();
      ctx.strokeStyle = "rgba(255, 232, 130, 0.72)";
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.arc(walkTarget.x, walkTarget.y, rp, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // Soft glowing heart tether when holding hands!
    if (state.holdingHands || Math.hypot(players[0].x - players[1].x, players[0].y - players[1].y) < 58) {
      ctx.save();
      ctx.strokeStyle = "rgba(255, 165, 195, 0.65)";
      ctx.lineWidth = 3;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.moveTo(players[0].x, players[0].y - 22);
      ctx.lineTo(players[1].x, players[1].y - 22);
      ctx.stroke();
      ctx.restore();
    }

    // Y-sorted render list for gorgeous depth overlap
    const drawList = [];
    drawList.push({ y: WORLD.spots.home_tuition_7th.building.y + WORLD.spots.home_tuition_7th.building.h, fn: drawHomeTuition7th });
    drawList.push({ y: WORLD.spots.traveller_bus_nashik.building.y + WORLD.spots.traveller_bus_nashik.building.h, fn: drawTravellerBus });
    drawList.push({ y: WORLD.spots.vijay_sir_tuition_9th.building.y + WORLD.spots.vijay_sir_tuition_9th.building.h, fn: drawVijaySirTuition });
    drawList.push({ y: WORLD.spots.hindi_marathi_diwali.building.y + WORLD.spots.hindi_marathi_diwali.building.h, fn: drawAnjaliMamTuition });
    drawList.push({ y: WORLD.spots.proposal_night.building.y + WORLD.spots.proposal_night.building.h, fn: drawProposalStation });
    drawList.push({ y: WORLD.spots.chai_treat_stop.building.y + WORLD.spots.chai_treat_stop.building.h, fn: drawChaiTreatStop });
    drawList.push({ y: 425, fn: drawPierArch });
    drawList.push({ y: 760, fn: drawCentralPlanter });
    drawList.push({ y: 765, fn: () => drawBench(958, 748) });
    drawList.push({ y: 765, fn: () => drawBench(1188, 748) });

    WORLD.trees.forEach((t) => drawList.push({ y: t.y, fn: () => drawTree(t) }));
    WORLD.lamps.forEach((l) => drawList.push({ y: l.y, fn: () => drawLamp(l) }));
    WORLD.npcs.forEach((n) => {
      if (n.kind === "cat") drawList.push({ y: n.y, fn: () => drawCat(n) });
      else drawList.push({ y: n.y, fn: () => drawCharacter(n, n.name, false) });
    });
    drawList.push({ y: players[0].y, fn: () => drawCharacter(players[0], state.p1Name, true) });
    drawList.push({ y: players[1].y, fn: () => drawCharacter(players[1], `${state.p2Name}`, true) });

    drawList.sort((a, b) => a.y - b.y);
    drawList.forEach((d) => d.fn());

    // Gentle golden dusk -> cozy starlight evening overlay tint
    ctx.fillStyle = `rgba(22, 16, 48, ${0.1 + duskBlend * 0.28})`;
    ctx.fillRect(0, 0, WORLD.WORLD_W, WORLD.WORLD_H);

    // Draw the GRAND SHRI RADHA KRISHNA MANDIR AFTER twilight tint so it ALWAYS shines bright & divine!
    drawRadhaKrishnaTemple();
    // Re-draw Temple Priest & players standing in the glowing temple plaza cleanly in front of the carpet
    const pujari = WORLD.npcs.find((n) => n.id === "pujari_ji");
    if (pujari) drawCharacter(pujari, "Temple Priest", false);
    if (players[0].x > 1420 && players[0].y > 1290) drawCharacter(players[0], state.p1Name, true);
    if (players[1].x > 1420 && players[1].y > 1290) drawCharacter(players[1], state.p2Name, true);

    // Bright additive glow pass AFTER twilight tint so temple aarti diyas & lamps truly shine!
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    WORLD.lamps.forEach((l) => {
      drawGlow(l.x, l.y - 40, 74, "rgba(255,205,105,0.48)", 0.24 + duskBlend * 0.42);
    });
    WORLD.diyas.forEach((d) => {
      const flick = 0.82 + Math.sin(simTime * 11 + d.phase) * 0.18;
      drawGlow(d.x, d.y - 6, 52, "rgba(255,188,65,0.62)", 0.48 * flick);
    });
    if (state.starlightLit) {
      drawGlow(1990, 320, 200, "rgba(255,248,145,0.22)", 0.45);
    }
    drawGlow(1760, 1220, 260, "rgba(255,228,128,0.28)", 0.62);
    ctx.restore();

    // Re-draw temple aarti diya flames crisp above glow
    WORLD.diyas.forEach((d) => {
      const flick = 0.8 + Math.sin(simTime * 11 + d.phase) * 0.2;
      ctx.fillStyle = "#fff2a0";
      ctx.beginPath();
      ctx.moveTo(d.x, d.y - 13 * flick);
      ctx.lineTo(d.x - 3.5, d.y - 2);
      ctx.lineTo(d.x + 3.5, d.y - 2);
      ctx.closePath();
      ctx.fill();
    });

    // Fireflies glowing warmly above the tint
    for (const f of fireflies) {
      const fx = f.x + Math.sin(simTime * f.speed + f.phase) * 18;
      const fy = f.y + Math.cos(simTime * f.speed * 0.8 + f.phase) * 14;
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(simTime * 2.8 + f.phase));
      ctx.fillStyle = f.hue;
      ctx.globalAlpha = alpha;
      ctx.beginPath(); ctx.arc(fx, fy, f.size, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Sky lanterns rising
    for (const l of skyLanterns) {
      const alpha = Math.min(1, (l.maxLife - l.life) / 1.5);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(l.x, l.y);
      ctx.scale(l.scale, l.scale);
      drawGlow(0, 0, 56, "rgba(255,190,85,0.9)", 0.55);
      ctx.fillStyle = "#ffaa44";
      roundRect(-11, -15, 22, 28, 7); ctx.fill();
      ctx.fillStyle = "#fff1a8";
      roundRect(-7, -8, 14, 16, 4); ctx.fill();
      if (l.label) {
        ctx.font = "bold 11px sans-serif";
        ctx.fillStyle = "#fff8dc";
        ctx.textAlign = "center";
        ctx.fillText(l.label, 0, 27);
      }
      ctx.restore();
    }

    // Marigold petals falling
    for (const p of petals) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, 1 - p.life / p.maxLife);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.fillStyle = p.color;
      ctx.beginPath(); ctx.ellipse(0, 0, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Gentle starlight sparkles
    for (const f of fireworks) {
      const alpha = Math.max(0, 1 - f.life / f.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = f.color;
      ctx.beginPath(); ctx.arc(f.x, f.y, f.size, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }

    // Floating hearts & sparkles
    for (const h of hearts) {
      const alpha = Math.max(0, 1 - h.life / h.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = h.color;
      ctx.font = `bold ${h.size * 2}px sans-serif`;
      ctx.textAlign = "center";
      ctx.fillText(h.glyph, h.x, h.y);
      ctx.restore();
    }

    // Floating mini popups
    for (const t of floatingTexts) {
      const alpha = Math.max(0, 1 - t.life / t.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = "bold 13px sans-serif";
      ctx.fillStyle = t.color;
      ctx.textAlign = "center";
      ctx.fillText(t.text, t.x, t.y);
      ctx.restore();
    }

    ctx.restore();

    // Soft screen-edge golden vignette
    const vg = ctx.createRadialGradient(vw * 0.5, vh * 0.5, Math.min(vw, vh) * 0.36, vw * 0.5, vh * 0.5, Math.max(vw, vh) * 0.72);
    vg.addColorStop(0, "rgba(0,0,0,0)");
    vg.addColorStop(1, "rgba(18,12,30,0.34)");
    ctx.fillStyle = vg;
    ctx.fillRect(0, 0, vw, vh);

    // Off-screen golden compass indicator pointing toward the next memory spot
    if (state.started && !state.modalOpen) {
      const nextId = getNextTargetId();
      const target = WORLD.spots[nextId];
      if (target) {
        const sx = (target.interactX - cam.x) * cam.zoom + vw * 0.5;
        const sy = (target.interactY - cam.y) * cam.zoom + vh * 0.5;
        const pad = 54;
        if (sx < pad || sx > vw - pad || sy < pad + 32 || sy > vh - pad - 44) {
          const ang = Math.atan2(sy - vh * 0.5, sx - vw * 0.5);
          const ix = Math.max(pad, Math.min(vw - pad, vw * 0.5 + Math.cos(ang) * (vw * 0.44)));
          const iy = Math.max(pad + 42, Math.min(vh - pad - 54, vh * 0.5 + Math.sin(ang) * (vh * 0.4)));
          ctx.save();
          ctx.translate(ix, iy);
          ctx.rotate(ang);
          ctx.fillStyle = "rgba(255, 214, 102, 0.92)";
          ctx.strokeStyle = "rgba(58, 31, 45, 0.85)";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(15, 0);
          ctx.lineTo(-9, -10);
          ctx.lineTo(-4, 0);
          ctx.lineTo(-9, 10);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();
          ctx.restore();
        }
      }
    }
  }

  // Main animation frame
  let lastTs = performance.now();
  function loop(ts) {
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }
  updateHUD();
  requestAnimationFrame(loop);
})();
