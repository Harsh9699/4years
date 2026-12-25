// ============================================================
//  Cozy Procedural Music-Box Audio Engine (Web Audio API)
//  Works 100% offline — no external MP3s required!
// ============================================================

(function () {
  let ctx = null;
  let muted = false;
  let musicTimer = null;
  let stepIndex = 0;
  let audioReady = false;
  let ambientMode = "dusk"; // "dusk" | "starlight" | "finale"

  // Warm pentatonic frequencies (D major / B minor cozy lullaby feel)
  const NOTES = {
    D3: 146.83, A3: 220.00, B3: 246.94, G3: 196.00,
    D4: 293.66, E4: 329.63, Fs4: 369.99, G4: 392.00, A4: 440.00, B4: 493.88,
    Cs5: 554.37, D5: 587.33, E5: 659.25, Fs5: 739.99, G5: 783.99, A5: 880.00
  };

  // Gentle music-box arpeggio loop (16 half-bar steps)
  const MELODY_DUSK = [
    ["Fs4", "D3"], [null, null], ["A4", null], ["D5", null],
    ["B4", "G3"], [null, null], ["G4", null], ["E5", null],
    ["A4", "A3"], [null, null], ["Fs4", null], ["D5", null],
    ["E4", "B3"], [null, null], ["A4", null], [null, null]
  ];

  const MELODY_STARLIGHT = [
    ["A4", "D3"], ["D5", null], ["Fs5", null], ["E5", null],
    ["D5", "G3"], ["B4", null], ["G5", null], ["Fs5", null],
    ["E5", "A3"], ["Cs5", null], ["A4", null], ["E5", null],
    ["Fs5", "D3"], [null, null], ["D5", null], ["A4", null]
  ];

  function ensureContext() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
    }
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    audioReady = true;
    return ctx;
  }

  function playTone(freq, duration = 0.45, volume = 0.06, type = "sine", delay = 0) {
    if (muted || !Number.isFinite(freq) || freq <= 0) return;
    try {
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime + delay;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume), now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(0.05, duration));
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + duration + 0.03);
    } catch (_) {}
  }

  function playBell(freq, duration = 1.1, volume = 0.055, delay = 0) {
    playTone(freq, duration, volume, "sine", delay);
    playTone(freq * 2, duration * 0.45, volume * 0.22, "triangle", delay);
  }

  function scheduleMusicTick() {
    if (muted || !audioReady) return;
    const seq = ambientMode === "dusk" ? MELODY_DUSK : MELODY_STARLIGHT;
    const [lead, bass] = seq[stepIndex % seq.length];
    if (lead && NOTES[lead]) {
      playBell(NOTES[lead], ambientMode === "finale" ? 1.4 : 1.05, 0.032);
    }
    if (bass && NOTES[bass]) {
      playTone(NOTES[bass], 1.8, 0.022, "triangle");
    }
    stepIndex++;
  }

  window.CozyAudio = {
    unlock() {
      ensureContext();
      if (!musicTimer) {
        musicTimer = setInterval(scheduleMusicTick, 560);
      }
    },
    setMuted(flag) {
      muted = !!flag;
      return muted;
    },
    isMuted() {
      return muted;
    },
    toggleMute() {
      muted = !muted;
      if (!muted) {
        ensureContext();
        this.playClick();
      }
      return muted;
    },
    setMode(mode) {
      ambientMode = mode;
    },
    playClick() {
      playTone(NOTES.A4, 0.11, 0.045, "triangle");
    },
    playStep() {
      playTone(120 + Math.random() * 45, 0.055, 0.012, "sine");
    },
    playNotePickup(idx = 0) {
      const scale = [NOTES.D5, NOTES.E5, NOTES.Fs5, NOTES.A5];
      const safeIdx = ((Math.floor(Number(idx) || 0) % scale.length) + scale.length) % scale.length;
      const f = scale[safeIdx];
      playBell(f, 0.65, 0.06);
    },
    playCat() {
      if (muted) return;
      const ac = ensureContext();
      if (!ac) return;
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.09);
      osc.frequency.exponentialRampToValueAtTime(480, now + 0.24);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.055, now + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(now);
      osc.stop(now + 0.28);
    },
    playHug() {
      playBell(NOTES.D5, 0.6, 0.05, 0);
      playBell(NOTES.Fs5, 0.7, 0.05, 0.07);
      playBell(NOTES.A5, 0.9, 0.05, 0.14);
    },
    playMemoryUnlock() {
      const chord = [NOTES.D4, NOTES.Fs4, NOTES.A4, NOTES.D5, NOTES.Fs5];
      chord.forEach((f, i) => playBell(f, 1.35, 0.055, i * 0.09));
    },
    playSparkleChime() {
      // Gentle midnight starlight sparkle chime
      playBell(NOTES.A4 + Math.random() * 110, 0.65, 0.03, 0);
      playBell(NOTES.D5 + Math.random() * 160, 0.78, 0.025, 0.09);
    },
    playProposalFanfare() {
      const notes = [NOTES.D4, NOTES.A4, NOTES.D5, NOTES.E5, NOTES.Fs5, NOTES.A5];
      notes.forEach((f, i) => playBell(f, 1.8, 0.06, i * 0.11));
    },
    playLanternLaunch() {
      playBell(NOTES.E5, 1.0, 0.045, 0);
      playBell(NOTES.A5, 1.35, 0.05, 0.12);
    },
    playTempleBell() {
      // Resonant sacred brass ghanta chime + soft flute-like harmonic sequence
      playTone(440, 2.3, 0.065, "sine", 0);
      playTone(880, 1.6, 0.032, "sine", 0);
      playTone(1318.5, 0.9, 0.02, "triangle", 0);
      // Gentle bansuri-style rising blessings phrase
      const flute = [NOTES.D5, NOTES.Fs5, NOTES.G5, NOTES.A5, NOTES.Fs5, NOTES.D5];
      flute.forEach((f, i) => playTone(f, 0.55, 0.028, "triangle", 0.35 + i * 0.22));
    }
  };
})();
