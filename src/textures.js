let bioRun = null;
const art = Object.fromEntries(
  Object.entries({
    source: "assets/source.png",
    arrow: "assets/arrow.png",
    linked0: "assets/linked0.png",
    linked1: "assets/linked1.png",
    linked2: "assets/linked2.png",
    slide: "assets/slide.png",
    fork: "assets/fork.png",
    cross: "assets/cross.png",
    end: "assets/end.png",
    portal: "assets/portal.png",
    wall: "assets/wall.png",
  }).map(([k, src]) => {
    let i = new Image();
    i.src = services.cosmetics.texture(k,src);
    return [k, i];
  }),
);
const frames = [];
function loadVortex() {
  if (frames.length || !board.some((p) => p?.type === "portal")) return;
  for (let i = 0; i < 9; i++) {
    const im = new Image();
    im.src = "assets/vortex" + i + ".webp";
    frames.push(im);
  }
}
function activeVortexFrames() {
  return frames;
}
function vortexReady() {
  return (
    frames.length === 9 && frames.every((im) => im.complete && im.naturalWidth)
  );
}
const cellSpriteCache = new Map();
const glowSprites = new Map();
function glowSprite(radius, kind) {
  const key = kind + "|" + radius.toFixed(2);
  let cv = glowSprites.get(key);
  if (cv) return cv;
  cv = document.createElement("canvas");
  cv.width = cv.height = Math.max(2, Math.ceil(radius * 2 * 1.25));
  const c = cv.getContext("2d"),
    r = cv.width / 2,
    gr = c.createRadialGradient(r, r, 0, r, r, r);
  if (kind === "idle") {
    gr.addColorStop(0, "#e1d2ff");
    gr.addColorStop(1, "#e1d2ff00");
  } else {
    gr.addColorStop(0, "#fff6ce");
    gr.addColorStop(0.3, "#ffc98caa");
    gr.addColorStop(1, "#ffb47800");
  }
  c.fillStyle = gr;
  c.fillRect(0, 0, cv.width, cv.height);
  if (glowSprites.size >= 64)
    glowSprites.delete(glowSprites.keys().next().value);
  glowSprites.set(key, cv);
  return cv;
}
let indexedRun = null,
  runOrder = null,
  runEdges = null,
  portalEdges = null,
  wallEdges = null;
function indexRun(run, pts) {
  if (indexedRun === run) return;
  indexedRun = run;
  runOrder = new Map();
  runEdges = [];
  portalEdges = [];
  wallEdges = new Map();
  if (!run) return;
  run.z.seen.forEach((v, i) => {
    if (!runOrder.has(v)) runOrder.set(v, i);
  });
  for (const e of run.z.links) {
    if (e.portal) {
      portalEdges.push(e);
      continue;
    }
    if (!pts[e.a] || !pts[e.b] || !board[e.b] || board[e.b].type === "wall")
      continue;
    runEdges.push(e);
    if (board[e.a]?.type === "slide") {
      const k = nb(e.a, e.d);
      if (!wallEdges.has(k)) wallEdges.set(k, e);
    }
  }
}

function cachedCellSprite(im, w, h, size, type, scale) {
  const key = [
    im.src.slice(-80),
    w.toFixed(3),
    h.toFixed(3),
    size.toFixed(3),
    type,
    scale,
  ].join("|");
  let item = cellSpriteCache.get(key);
  if (item && item.im === im) return item;
  const pad = size * 0.3,
    cv = document.createElement("canvas");
  cv.width = Math.ceil((w + 2 * pad) * scale);
  cv.height = Math.ceil((h + 2 * pad) * scale);
  const c = cv.getContext("2d");
  c.scale(scale, scale);
  c.shadowColor =
    type === "source"
      ? "#65dba34d"
      : type === "end"
        ? "#ffcf704d"
        : "#aa83e83b";
  c.shadowBlur = size * 0.075;
  c.drawImage(im, pad, pad, w, h);
  item = { im, cv, pad, scale };
  if (cellSpriteCache.size >= 96)
    cellSpriteCache.delete(cellSpriteCache.keys().next().value);
  cellSpriteCache.set(key, item);
  return item;
}
function drawVortex(c, size, t, exit, angle) {
  const vortexFrames = activeVortexFrames(),
    phase = t / 1000,
    n = vortexFrames.length,
    radius = size * 0.54 * (1 + 0.018 * Math.sin(phase * 1.7)),
    dim = radius * 2;
  // Rotate the full cloud and sprite independently of the exit direction.
  c.save();
  c.rotate(-angle + (exit ? -1 : 1) * phase * 0.48);
  c.imageSmoothingEnabled = true;
  if ("imageSmoothingQuality" in c) c.imageSmoothingQuality = "high";
  const tick = ((((t / 190) * (exit ? -1 : 1)) % n) + n) % n,
    idx = Math.floor(tick),
    mix = tick - idx,
    next = (idx + 1) % n;
  c.save();
  c.globalAlpha = 0.1;
  c.drawImage(
    vortexFrames[idx],
    -radius * 1.045,
    -radius * 1.045,
    dim * 1.045,
    dim * 1.045,
  );
  c.restore();
  c.drawImage(vortexFrames[idx], -radius, -radius, dim, dim);
  if (mix > 0.001) {
    c.save();
    c.globalAlpha = mix;
    c.drawImage(vortexFrames[next], -radius, -radius, dim, dim);
    c.restore();
  }
  // Faint tapered spiral trails, no luminous dots; radial direction distinguishes IN and OUT.
  for (let j = 0; j < 6; j++) {
    const u = (phase * 0.34 + j / 6) % 1,
      dir = exit ? -1 : 1,
      fade = Math.sin(Math.PI * u) * 0.48;
    const span = 0.19 + 0.025 * (j % 3),
      base = j * 2.399963 + dir * phase * 0.65;
    const point = (v) => {
      const rr = radius * (exit ? 0.34 + 0.65 * v : 0.99 - 0.65 * v),
        a = base + dir * v * 1.7;
      return [Math.cos(a) * rr, Math.sin(a) * rr];
    };
    c.save();
    c.lineCap = "round";
    for (let k = 0; k < 12; k++) {
      const q = k / 12,
        w = (k + 1) / 12,
        v0 = u - span * (1 - q),
        v1 = u - span * (1 - w);
      if (v0 < 0 || v1 > 1) continue;
      const p0 = point(v0),
        p1 = point(v1),
        taper = Math.sin((Math.PI * (q + w)) / 2);
      c.globalAlpha = fade * taper;
      c.strokeStyle = "#bd78f0";
      c.lineWidth = size * 0.013 * taper;
      c.beginPath();
      c.moveTo(...p0);
      c.lineTo(...p1);
      c.stroke();
    }
    c.restore();
  }
  c.restore();
  if (exit) {
    c.save();
    let x = size * 0.43,
      r = size * 0.13,
      pulse = 0.72 + 0.28 * Math.sin(phase * 5);
    let light = c.createRadialGradient(x, 0, 0, x, 0, r);
    light.addColorStop(0, "#f9d7ff");
    light.addColorStop(0.35, "#c675ffaa");
    light.addColorStop(1, "#b55cff00");
    c.globalAlpha = pulse;
    c.fillStyle = light;
    c.fillRect(x - r, -r, 2 * r, 2 * r);
    c.globalAlpha = 1;
    c.strokeStyle = "#f0d7ff";
    c.lineWidth = size * 0.027;
    c.lineCap = "round";
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(size * 0.35, -size * 0.068);
    c.lineTo(size * 0.445, 0);
    c.lineTo(size * 0.35, size * 0.068);
    c.stroke();
    c.restore();
  }
}

function drawMobile(c, size, selected) {
  c.save();
  c.scale(size / 100, size / 100);
  c.shadowBlur = selected ? 12 : 5;
  c.shadowColor = "#65e6e2";
  const shell = c.createRadialGradient(-12, -9, 2, 0, 0, 35);
  shell.addColorStop(0, "#a8fff1");
  shell.addColorStop(0.24, "#398f98");
  shell.addColorStop(0.65, "#143e58");
  shell.addColorStop(0.86, "#277c89");
  shell.addColorStop(1, "#9bfff2");
  c.beginPath();
  c.moveTo(40, 0);
  c.bezierCurveTo(25, -5, 24, -15, 14, -23);
  c.bezierCurveTo(2, -34, -10, -24, -20, -28);
  c.bezierCurveTo(-39, -17, -39, 17, -20, 28);
  c.bezierCurveTo(-10, 24, 2, 34, 14, 23);
  c.bezierCurveTo(24, 15, 25, 5, 40, 0);
  c.closePath();
  c.fillStyle = shell;
  c.fill();
  c.strokeStyle = "#8de9df";
  c.lineWidth = 1.5;
  c.stroke();
  c.shadowBlur = 0;
  c.save();
  c.clip();
  for (let j = 0; j < 20; j++) {
    let a = j * 2.39996,
      r = 5 + 23 * Math.sqrt((j + 0.5) / 20);
    c.beginPath();
    c.ellipse(
      -4 + Math.cos(a) * r,
      Math.sin(a) * r,
      1.3 + (j % 3) * 0.65,
      0.8,
      j,
      0,
      Math.PI * 2,
    );
    c.fillStyle = j % 3 ? "#b0f5e766" : "#071e3c88";
    c.fill();
  }
  c.strokeStyle = "#b1fff04d";
  c.lineWidth = 1;
  for (let sign of [-1, 1]) {
    c.beginPath();
    c.moveTo(-26, sign * 12);
    c.bezierCurveTo(-13, sign * 23, 5, sign * 10, 26, sign * 5);
    c.stroke();
  }
  const core = c.createRadialGradient(-9, -5, 1, -5, 0, 13);
  core.addColorStop(0, "#f1ffff");
  core.addColorStop(0.3, "#9cf8df");
  core.addColorStop(0.6, "#278d9a");
  core.addColorStop(1, "#102e56");
  c.beginPath();
  c.ellipse(-5, 0, 13, 11, 0, 0, Math.PI * 2);
  c.fillStyle = core;
  c.fill();
  c.strokeStyle = "#6bdbd6";
  c.stroke();
  c.restore();
  c.restore();
}
