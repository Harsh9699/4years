// ============================================================
//  OUR LITTLE WORLD — 2-Phone Online Co-op (Invite Link Sync)
//  Works out of the box with ZERO setup via PeerJS!
//
//  FOR 99.9% RELIABILITY ON MOBILE DATA (Jio / Airtel 4G/5G):
//  Create a free Supabase project (no card, no SQL tables needed!),
//  then paste your Project URL and anon public key below:
// ============================================================

window.ONLINE_CONFIG = {
  supabaseUrl: "",     // e.g. "https://xxxxx.supabase.co"
  supabaseAnonKey: ""  // e.g. "eyJhbGciOi..."
};

(function () {
  const ROOM_PREFIX = "OLW-MEETHUDI-";
  let mode = "none"; // "none" | "supabase" | "peerjs"
  let roomCode = "";
  let role = "p1"; // "p1" (host) | "p2" (guest joining via link)
  let connected = false;
  let onMessage = () => {};
  let onStatus = () => {};

  // PeerJS handles
  let peer = null;
  let conn = null;

  // Supabase handles
  let supaClient = null;
  let supaChannel = null;

  let scriptCache = {};
  function loadScript(src) {
    if (scriptCache[src]) return scriptCache[src];
    scriptCache[src] = new Promise((resolve, reject) => {
      const s = document.createElement("script");
      s.src = src;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => reject(new Error("Could not load " + src));
      document.head.appendChild(s);
    });
    return scriptCache[src];
  }

  function randomCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let out = "";
    for (let i = 0; i < 4; i++) out += chars[Math.floor(Math.random() * chars.length)];
    return out;
  }

  function setStatus(text, isConnected = false) {
    connected = isConnected;
    onStatus({ text, connected: isConnected, roomCode, role, transport: mode });
  }

  function getInviteUrl(code = roomCode) {
    const base = window.location.href.split("?")[0].split("#")[0];
    return `${base}?room=${encodeURIComponent(code)}`;
  }

  function hasSupabase() {
    return Boolean(window.ONLINE_CONFIG.supabaseUrl && window.ONLINE_CONFIG.supabaseAnonKey);
  }

  async function startSupabase(code, playerRole) {
    mode = "supabase";
    setStatus("Connecting...", false);
    await loadScript("https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js");
    if (!supaClient) {
      supaClient = window.supabase.createClient(
        window.ONLINE_CONFIG.supabaseUrl,
        window.ONLINE_CONFIG.supabaseAnonKey
      );
    }
    if (supaChannel) {
      try { await supaClient.removeChannel(supaChannel); } catch (_) {}
    }
    const ch = supaClient.channel(ROOM_PREFIX + code, {
      config: { broadcast: { self: false } }
    });
    ch.on("broadcast", { event: "olw" }, ({ payload }) => {
      if (!connected) setStatus("Connected ♥", true);
      if (payload) onMessage(payload);
    });
    ch.subscribe((status) => {
      if (status === "SUBSCRIBED") {
        setStatus(playerRole === "p1" ? `Waiting for partner (${code})...` : "Joined! Say hi ♥", playerRole === "p2");
        send({ type: "hello", role: playerRole });
      } else if (status === "CHANNEL_ERROR" || status === "TIMED_OUT") {
        setStatus("Connection hiccup — retrying...", false);
      }
    });
    supaChannel = ch;
  }

  async function startPeerJS(code, playerRole) {
    mode = "peerjs";
    setStatus("Setting up room...", false);
    await loadScript("https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js");
    if (peer) { try { peer.destroy(); } catch (_) {} peer = null; }
    conn = null;

    const hostId = ROOM_PREFIX + code;
    const myId = playerRole === "p1" ? hostId : `${hostId}-P2-${Math.floor(Math.random() * 9999)}`;

    peer = new window.Peer(myId, {
      debug: 0,
      config: {
        iceServers: [
          { urls: "stun:stun.l.google.com:19302" },
          { urls: "stun:global.stun.twilio.com:3478" }
        ]
      }
    });

    peer.on("open", () => {
      if (playerRole === "p1") {
        setStatus(`Room ${code} ready — share invite link!`, false);
      } else {
        setStatus(`Joining room ${code}...`, false);
        const c = peer.connect(hostId, { reliable: true });
        attachPeerConn(c);
      }
    });

    peer.on("connection", (incoming) => {
      attachPeerConn(incoming);
    });

    peer.on("error", (err) => {
      const msg = err && err.type === "peer-unavailable"
        ? "Waiting for host to open the room..."
        : "Mobile network blocked direct P2P (try Wi-Fi or Supabase key)";
      setStatus(msg, false);
    });
  }

  function attachPeerConn(c) {
    conn = c;
    c.on("open", () => {
      setStatus("Connected ♥", true);
      send({ type: "hello", role });
    });
    c.on("data", (data) => {
      if (!connected) setStatus("Connected ♥", true);
      if (data && typeof data === "object") onMessage(data);
    });
    c.on("close", () => {
      setStatus("Partner disconnected", false);
    });
    c.on("error", () => {
      setStatus("Connection lost — try again", false);
    });
  }

  function send(payload) {
    if (!payload) return;
    if (mode === "supabase" && supaChannel) {
      supaChannel.send({ type: "broadcast", event: "olw", payload }).catch(() => {});
    } else if (mode === "peerjs" && conn && conn.open) {
      try { conn.send(payload); } catch (_) {}
    }
  }

  window.OnlineCoop = {
    getUrlRoomCode() {
      try {
        const p = new URLSearchParams(window.location.search);
        const c = (p.get("room") || "").trim().toUpperCase();
        return /^[A-Z0-9]{4,8}$/.test(c) ? c : "";
      } catch (_) {
        return "";
      }
    },
    async hostRoom(callbacks = {}) {
      onMessage = callbacks.onMessage || (() => {});
      onStatus = callbacks.onStatus || (() => {});
      role = "p1";
      roomCode = randomCode();
      try {
        if (hasSupabase()) await startSupabase(roomCode, "p1");
        else await startPeerJS(roomCode, "p1");
      } catch (_) {
        setStatus("Could not connect online (check internet)", false);
      }
      return { roomCode, inviteUrl: getInviteUrl(roomCode), role };
    },
    async joinRoom(code, callbacks = {}) {
      onMessage = callbacks.onMessage || (() => {});
      onStatus = callbacks.onStatus || (() => {});
      role = "p2";
      roomCode = String(code || "").trim().toUpperCase();
      if (!roomCode) return null;
      try {
        if (hasSupabase()) await startSupabase(roomCode, "p2");
        else await startPeerJS(roomCode, "p2");
      } catch (_) {
        setStatus("Could not join room (check internet)", false);
      }
      return { roomCode, inviteUrl: getInviteUrl(roomCode), role };
    },
    send,
    isActive() { return mode !== "none"; },
    isConnected() { return connected; },
    getRole() { return role; },
    getRoomCode() { return roomCode; },
    getInviteUrl() { return roomCode ? getInviteUrl(roomCode) : ""; },
    disconnect() {
      mode = "none";
      connected = false;
      if (peer) { try { peer.destroy(); } catch (_) {} peer = null; }
      conn = null;
      if (supaClient && supaChannel) {
        try { supaClient.removeChannel(supaChannel); } catch (_) {}
      }
      supaChannel = null;
    }
  };
})();
