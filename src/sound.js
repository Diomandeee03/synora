let audio = null,
  sound = true;
const wetBuffers = {};
let wetVoices = new Set();
function stopWet() {
  for (const v of wetVoices) {
    try {
      v.stop();
    } catch {}
  }
  wetVoices.clear();
}
const recordings = {
  rotate: "assets/rotate.wav",
  flow: "assets/flow.wav",
  pierce: "assets/pierce.wav",
  impulse: "assets/impulse.wav",
  tap: "assets/tap.wav",
};
let audioReady,
  effectsBus = null;
function sharedAudio() {
  if (!audio) {
    audio = new (window.AudioContext || window.webkitAudioContext)();
    effectsBus = audio.createGain();
    effectsBus.gain.value = 1;
    const master = audio.createDynamicsCompressor();
    master.threshold.value = -6;
    master.knee.value = 6;
    master.ratio.value = 12;
    master.attack.value = 0.002;
    master.release.value = 0.15;
    master.connect(audio.destination);
    audio.master = master;
    effectsBus.connect(master);
  }
  return audio;
}
window.synoraSharedAudio = sharedAudio;
function prepareAudio() {
  sharedAudio();
  if (!audioReady)
    audioReady = Promise.all(
      Object.entries(recordings).map(async ([k, b]) => {
        const bytes = await (await fetch(b)).arrayBuffer();
        wetBuffers[k] = await audio.decodeAudioData(bytes);
      }),
    ).catch((e) => {
      audioReady = null;
      throw e;
    });
  return audioReady;
}
function victory() {
  let t = audio.currentTime + 0.015;
  [261.63, 329.63, 392].forEach((f, k) => {
    let o = audio.createOscillator(),
      g = audio.createGain(),
      a = t + k * 0.025;
    o.type = "sine";
    o.frequency.setValueAtTime(f, a);
    o.frequency.exponentialRampToValueAtTime(f, a + 0.48 * 0.8);
    g.gain.setValueAtTime(0.0001, a);
    g.gain.exponentialRampToValueAtTime(
      Math.max(0.00011, (0.09 * volume) / 100),
      a + 0.025,
    );
    g.gain.exponentialRampToValueAtTime(0.0001, a + 0.48);
    o.connect(g);
    g.connect(effectsBus);
    wetVoices.add(o);
    o.onended = () => {
      wetVoices.delete(o);
      o.disconnect();
      g.disconnect();
    };
    o.start(a);
    o.stop(a + 0.5);
  });
}
function tone(kind = "tap") {
  if (!sound) return;
  if (kind === "tap") {
    uiTap();
    return;
  }
  if (
    !volume ||
    kind === "fail" ||
    document.hidden ||
    !effectsActive ||
    audio?.state !== "running"
  )
    return;
  let run = token,
    epoch = effectsEpoch,
    requested = performance.now();
  prepareAudio()
    .then(() => {
      if (performance.now() - requested > 180) return;
      if (
        !sound ||
        !volume ||
        document.hidden ||
        !effectsActive ||
        epoch !== effectsEpoch ||
        run !== token ||
        audio.state !== "running"
      )
        return;
      if (kind === "victory" || kind === "finish") {
        victory();
        return;
      }
      let key =
        kind === 0
          ? "rotate"
          : kind === "start" || kind === "return"
            ? "impulse"
            : kind;
      let b = wetBuffers[key];
      if (!b) return;
      let src = audio.createBufferSource(),
        g = audio.createGain();
      src.buffer = b;
      let amp =
        {
          rotate: 0.48,
          flow: 0.28,
          pierce: 0.48,
          start: 0.23,
          return: 0.38,
          tap: 0.42,
        }[kind === 0 ? "rotate" : kind] || 0.3;
      g.gain.value = (amp * volume) / 100;
      src.connect(g);
      g.connect(effectsBus);
      wetVoices.add(src);
      src.onended = () => {
        wetVoices.delete(src);
        src.disconnect();
        g.disconnect();
      };
      let duration =
        kind === "return" ? 0.7 : kind === "start" ? 1.5 : b.duration;
      let d = Math.min(duration, b.duration);
      let t = audio.currentTime;
      g.gain.setValueAtTime(g.gain.value, t);
      g.gain.setValueAtTime(g.gain.value, t + Math.max(0, d - 0.07));
      g.gain.linearRampToValueAtTime(0, t + d);
      src.start(t, 0, d);
    })
    .catch(() => {});
}
let effectsActive = !document.hidden,
  effectsEpoch = 0;
const uiVoices = new Set();
let lastPointer = -Infinity,
  lastWake = -Infinity,
  pressedButton = null;
function uiTap(explicit = false) {
  if (
    (!explicit && performance.now() - lastWake < 350) ||
    !sound ||
    !volume ||
    document.hidden ||
    !effectsActive ||
    audio?.state !== "running"
  )
    return;
  try {
    const ready = prepareAudio();
    ready.catch(() => {});
    let t = audio.currentTime,
      src,
      g = audio.createGain();
    if (wetBuffers.tap) {
      src = audio.createBufferSource();
      src.buffer = wetBuffers.tap;
      let d = Math.min(0.18, src.buffer.duration);
      g.gain.setValueAtTime((0.42 * volume) / 100, t);
      g.gain.setValueAtTime((0.42 * volume) / 100, t + Math.max(0, d - 0.025));
      g.gain.linearRampToValueAtTime(0, t + d);
      src.connect(g);
      g.connect(effectsBus);
      src.start(t, 0, d);
    } else {
      return;
    }
    uiVoices.add(src);
    src.onended = () => {
      uiVoices.delete(src);
      src.disconnect();
      g.disconnect();
    };
  } catch {}
}
function silenceEffects() {
  lastPointer = -Infinity;
  pressedButton = null;
  effectsActive = false;
  effectsEpoch++;
  stopWet();
  for (const v of uiVoices) {
    try {
      v.stop();
      v.disconnect();
    } catch {}
  }
  uiVoices.clear();
  if (effectsBus) {
    effectsBus.gain.cancelScheduledValues(audio.currentTime);
    effectsBus.gain.setValueAtTime(0, audio.currentTime);
  }
}
function wakeEffects() {
  if (!document.hidden) {
    if (!effectsActive) lastWake = performance.now();
    effectsActive = true;
    if (effectsBus) {
      effectsBus.gain.cancelScheduledValues(audio.currentTime);
      effectsBus.gain.setTargetAtTime(1, audio.currentTime, 0.025);
    }
  }
}
document.addEventListener(
  "pointerdown",
  (e) => {
    if (!e.isTrusted) return;
    wakeEffects();
    lastPointer = performance.now();
    pressedButton = e.target.closest(
      "button,summary,input[type=checkbox],select",
    );
    if (volume && effectsActive) prepareAudio().catch(() => {});
  },
  { capture: true },
);
document.addEventListener(
  "click",
  (e) => {
    const b = e.target.closest("button,summary,input[type=checkbox],select"),
      valid =
        e.isTrusted &&
        b &&
        b === pressedButton &&
        performance.now() - lastPointer <= 1500;
    pressedButton = null;
    lastPointer = -Infinity;
    if (
      valid &&
      !b.disabled &&
      !b.classList.contains("cell") &&
      !["fire", "reset"].includes(b.id)
    )
      uiTap(true);
  },
  true,
);
document.addEventListener(
  "pointercancel",
  () => {
    pressedButton = null;
    lastPointer = -Infinity;
  },
  true,
);
document.addEventListener("visibilitychange", () => {
  document.hidden ? silenceEffects() : wakeEffects();
});
window.addEventListener("pagehide", silenceEffects);
window.addEventListener("pageshow", wakeEffects);
window.addEventListener("blur", silenceEffects);
window.addEventListener("focus", wakeEffects);
document.addEventListener("freeze", silenceEffects);
(() => {
  const dialog = document.getElementById("settings"),
    label = document.createElement("label");
  label.innerHTML =
    '<span id="musicLabel">Music</span> <output id="musicVolumeOut"></output><input id="musicVolume" type="range" min="0" max="100" step="1">';
  document.getElementById("volume").closest("label").after(label);
  const local = document.createElement("label");
  local.innerHTML =
    '<span id="musicLocalLabel">Test music locally</span><br><input id="musicLocal" type="file" accept="audio/*,.wav"><small id="musicStatus" role="status"></small>';
  label.after(local);
  local.hidden = true;
  const input = document.getElementById("musicVolume"),
    out = document.getElementById("musicVolumeOut"),
    status = document.getElementById("musicStatus"),
    picker = document.getElementById("musicLocal");
  const translations = {
    it: [
      "Effetti sonori",
      "Musica",
      "Prova audio locale",
      "Audio pronto",
      "Audio non disponibile",
    ],
    en: [
      "Sound effects",
      "Music",
      "Test music locally",
      "Audio ready",
      "Audio unavailable",
    ],
    es: [
      "Efectos de sonido",
      "Música",
      "Probar audio local",
      "Audio listo",
      "Audio no disponible",
    ],
    fr: [
      "Effets sonores",
      "Musique",
      "Tester un audio local",
      "Audio prêt",
      "Audio indisponible",
    ],
    de: [
      "Soundeffekte",
      "Musik",
      "Lokale Musik testen",
      "Audio bereit",
      "Audio nicht verfügbar",
    ],
    pt: [
      "Efeitos sonoros",
      "Música",
      "Testar áudio local",
      "Áudio pronto",
      "Áudio indisponível",
    ],
  };
  const tr = () =>
    translations[document.documentElement.lang] || translations.en;
  let value = 25;
  try {
    const saved = localStorage.getItem("synoraMusicVolume");
    if (saved !== null && Number.isFinite(+saved))
      value = Math.max(0, Math.min(100, +saved));
  } catch {}
  let ctx = null,
    gain = null,
    buffer = null,
    source = null,
    loading = null,
    started = false,
    localMode = false,
    active = !document.hidden,
    offset = 0,
    sourceTime = 0,
    musicGeneration = 0,
    wakeTimer = null,
    resumePending = null,
    retryTimer = null,
    resumeAt = 0;
  function labels() {
    let l = tr();
    document.getElementById("volumeLabel").textContent = l[0];
    document.getElementById("musicLabel").textContent = l[1];
    document.getElementById("musicLocalLabel").textContent = l[2];
  }
  new MutationObserver(labels).observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["lang"],
  });
  document.getElementById("gear").addEventListener("click", labels);
  labels();
  function setGain() {
    input.value = value;
    out.value = value + "%";
    if (gain) {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setTargetAtTime(
        active && started ? (value / 100) * 0.65 : 0,
        ctx.currentTime,
        0.025,
      );
    }
  }
  setGain();
  function init() {
    if (ctx) return true;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    try {
      ctx = window.synoraSharedAudio();
      gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(ctx.master);
      ctx.addEventListener("statechange", () => {
        if (ctx.state === "running") {
          if (active && !document.hidden) start();
        } else {
          stopSource();
          if (active && !document.hidden) scheduleRetry();
        }
      });
      return true;
    } catch {
      return false;
    }
  }
  function start() {
    if (
      !active ||
      document.hidden ||
      !started ||
      !buffer ||
      source ||
      !ctx ||
      ctx.state !== "running"
    )
      return;
    source = ctx.createBufferSource();
    source.buffer = buffer;
    source.loop = true;
    source.loopStart = 0;
    source.loopEnd = buffer.duration;
    source.connect(gain);
    sourceTime = ctx.currentTime;
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    source.start(0, offset % buffer.duration);
    input.value = value;
    out.value = value + "%";
    gain.gain.linearRampToValueAtTime(
      (value / 100) * 0.65,
      ctx.currentTime + 0.18,
    );
  }
  function stopSource() {
    if (!source) return;
    if (buffer)
      offset =
        (offset + Math.max(0, ctx.currentTime - sourceTime)) % buffer.duration;
    let old = source;
    source = null;
    try {
      old.stop();
    } catch {}
    try {
      old.disconnect();
    } catch {}
  }
  function preload() {
    if (buffer || loading || localMode) return;
    if (!init()) return;
    loading = fetch("./synora-clean-loop.wav", { cache: "force-cache" })
      .then((r) => {
        if (!r.ok) throw Error("missing");
        return r.arrayBuffer();
      })
      .then((b) => ctx.decodeAudioData(b))
      .then((b) => {
        if (!localMode) {
          buffer = b;
          offset = 0;
          local.hidden = true;
          start();
        }
      })
      .catch(() => {
        local.hidden = false;
        if (!localMode) status.textContent = tr()[4];
      })
      .finally(() => {
        loading = null;
      });
  }
  function scheduleRetry() {
    clearTimeout(retryTimer);
    if (active && !document.hidden)
      retryTimer = setTimeout(() => resumeMusic(), 1100);
  }
  function resumeMusic(gesture = false) {
    if (!active || document.hidden || !started || !init()) return;
    preload();
    if (ctx.state === "running") {
      resumePending = null;
      clearTimeout(retryTimer);
      start();
      return;
    }
    if (resumePending && !gesture && performance.now() - resumeAt < 1000) {
      scheduleRetry();
      return;
    }
    try {
      const p = ctx.resume();
      resumePending = p;
      resumeAt = performance.now();
      p.then(() => {
        if (active && !document.hidden && ctx.state === "running") start();
      })
        .catch(() => {})
        .finally(() => {
          if (resumePending === p) resumePending = null;
        });
      scheduleRetry();
    } catch {
      scheduleRetry();
    }
  }
  function unlock(e) {
    if (document.hidden || (e && e.isTrusted === false)) return;
    clearTimeout(wakeTimer);
    active = true;
    started = true;
    resumeMusic(true);
  }
  function silenceMusic() {
    clearTimeout(wakeTimer);
    clearTimeout(retryTimer);
    resumePending = null;
    musicGeneration++;
    if (!active) return;
    active = false;
    if (!ctx) return;
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    stopSource();
  }
  function wakeMusic() {
    if (document.hidden) return;
    clearTimeout(wakeTimer);
    const generation = musicGeneration;
    wakeTimer = setTimeout(() => {
      if (document.hidden || generation !== musicGeneration) return;
      active = true;
      if (started) resumeMusic();
    }, 220);
  }
  // Start loading music at the first user gesture. Avoid autoplay retries on the splash screen.
  document.addEventListener("pointerdown", unlock, { capture: true });
  document.addEventListener(
    "touchend",
    (e) => {
      if (ctx?.state !== "running") unlock(e);
    },
    { capture: true, passive: true },
  );
  input.addEventListener("input", () => {
    value = +input.value;
    try {
      localStorage.setItem("synoraMusicVolume", String(value));
    } catch {}
    setGain();
    unlock();
  });
  picker.addEventListener("change", async () => {
    const f = picker.files[0];
    if (!f || !init()) return;
    localMode = true;
    try {
      const next = await ctx.decodeAudioData(await f.arrayBuffer());
      stopSource();
      buffer = next;
      offset = 0;
      status.textContent = tr()[3];
      unlock();
    } catch {
      localMode = false;
      status.textContent = tr()[4];
      preload();
    }
  });
  document.addEventListener("visibilitychange", () => {
    document.hidden ? silenceMusic() : wakeMusic();
  });
  window.addEventListener("pagehide", silenceMusic);
  window.addEventListener("pageshow", wakeMusic);
  window.addEventListener("blur", silenceMusic);
  window.addEventListener("focus", wakeMusic);
  document.addEventListener("freeze", silenceMusic);
})();
