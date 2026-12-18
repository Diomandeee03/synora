const clamp = (x) => Math.max(0, Math.min(1, x));
const dirs = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];
let bioRAF = 0,
  lastDraw = -999,
  fastSince = 0;
function scheduleBio() {
  if (!bioRAF && !document.hidden && !$("game").hidden)
    bioRAF = requestAnimationFrame(bioFrame);
}
function bioFrame(t) {
  bioRAF = 0;
  if (document.hidden || $("game").hidden) return;
  if (isPaused()) return;
  scheduleBio();
  if (
    (!bioRun || finished) &&
    t - lastDraw < (eco ? 78 : 31) &&
    t - fastSince > 300
  )
    return;
  lastDraw = t;
  let geo = geometry();
  if (!geo) return;
  let { rect, pts } = geo;
  let W = Math.round(rect.width * pixelDensity()),
    H = Math.round(rect.height * pixelDensity());
  if (bioCanvas.width !== W || bioCanvas.height !== H) {
    bioCanvas.width = W;
    bioCanvas.height = H;
  }
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, W, H);
  g.setTransform(W / rect.width, 0, 0, H / rect.height, 0, 0);
  let run = bioRun,
    elapsed = run ? t - run.start : 0,
    finish = run ? run.z.seen.length * 240 + 400 : 0,
    aw = elapsed - finish;
  indexRun(run, pts);
  let edges = runEdges || [];
  function draw(i, angle, f = 0, dist = 0, body = false) {
    let p = board[i],
      [x, y, size] = pts[i],
      key =
        p.group !== undefined
          ? "linked" + (p.group % 3)
          : p.type === "exit"
            ? "portal"
            : p.type,
      im = art[key] || art.arrow;
    if (!im.complete || !im.naturalWidth) return;
    let pulse = reduced ? 1 : 1 + 0.018 * Math.sin(t * 0.002 + i * 1.76);
    if (p.type === "end" && run?.z.win && aw > 0 && aw < 500)
      pulse += 0.25 * Math.sin((Math.PI * aw) / 500);
    g.save();
    g.translate(x, y);
    g.rotate(angle);
    if (f > 0) tube(size, dist, f, p.type === "source", t);
    if (body && ["portal", "exit"].includes(p.type) && vortexReady()) {
      drawVortex(g, size, t, p.type === "exit", angle);
      portalMark(p, angle, size);
      g.restore();
      return;
    }
    if (body) {
      let limit = size * (p.group !== undefined ? 0.87 : 0.91);
      let scale = limit / Math.max(im.naturalWidth, im.naturalHeight),
        w = im.naturalWidth * scale,
        h = im.naturalHeight * scale;
      g.scale(pulse, pulse);
      if (p.type === "fork") g.rotate(Math.PI / 4);
      g.save();
      if (p.mobile) {
        mobileSprite(size, i === mobileSelected);
      } else {
        const s = cachedCellSprite(im, w, h, size, p.type, 2.25);
        g.drawImage(
          s.cv,
          -w / 2 - s.pad,
          -h / 2 - s.pad,
          s.cv.width / s.scale,
          s.cv.height / s.scale,
        );
      }
      g.restore();
      if (
        !run &&
        ["arrow", "source", "end", "fork", "slide", "cross"].includes(p.type)
      ) {
        g.save();
        g.globalCompositeOperation = "screen";
        let radius = size * 0.19;
        g.globalAlpha = 0.045 + 0.025 * Math.sin(t / 1800 + i * 1.7);
        g.drawImage(
          glowSprite(radius, "idle"),
          -radius,
          -radius,
          radius * 2,
          radius * 2,
        );
        g.restore();
      }
      if (p.type === "source") {
        g.save();
        g.rotate(dirs[p.d]);
        let q = size * 0.38;
        let light = g.createRadialGradient(q, 0, 0, q, 0, size * 0.19);
        light.addColorStop(0, "#e1fff0");
        light.addColorStop(0.35, "#83ffbc");
        light.addColorStop(1, "#83ffbc00");
        g.fillStyle = light;
        g.fillRect(q - size * 0.19, -size * 0.19, size * 0.38, size * 0.38);
        g.fillStyle = "#d9ffe9";
        g.beginPath();
        g.ellipse(q, 0, size * 0.075, size * 0.11, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = "#c2ffdbbb";
        g.lineWidth = size * 0.025;
        g.beginPath();
        g.moveTo(size * 0.12, 0);
        g.quadraticCurveTo(size * 0.22, -size * 0.045, q, 0);
        g.stroke();
        g.restore();
      }
      if (p.type === "portal" || p.type === "exit") {
        let exit = p.type === "exit",
          r = size * 0.25;
        g.save();
        if (exit) {
          let grad = g.createLinearGradient(0, -size * 0.12, 0, size * 0.12);
          grad.addColorStop(0, "#d7aaff");
          grad.addColorStop(0.45, "#7144b4");
          grad.addColorStop(1, "#392357");
          g.fillStyle = grad;
          g.beginPath();
          g.moveTo(size * 0.22, -size * 0.12);
          g.bezierCurveTo(
            size * 0.36,
            -size * 0.1,
            size * 0.47,
            -size * 0.07,
            size * 0.48,
            0,
          );
          g.bezierCurveTo(
            size * 0.47,
            size * 0.07,
            size * 0.36,
            size * 0.1,
            size * 0.22,
            size * 0.12,
          );
          g.closePath();
          g.fill();
          g.strokeStyle = "#e3baff99";
          g.lineWidth = 1;
          g.stroke();
          let q = size * 0.43;
          let glow = g.createRadialGradient(q, 0, 0, q, 0, size * 0.16);
          glow.addColorStop(0, "#f4dfff");
          glow.addColorStop(0.4, "#c894ffbb");
          glow.addColorStop(1, "#c894ff00");
          g.fillStyle = glow;
          g.fillRect(q - size * 0.16, -size * 0.16, size * 0.32, size * 0.32);
          g.fillStyle = "#efd7ff";
          g.beginPath();
          g.ellipse(q, 0, size * 0.065, size * 0.095, 0, 0, Math.PI * 2);
          g.fill();
        }
        for (let j = 0; j < 2; j++) {
          let phase = (t / 1100 + j * 0.5) % 1;
          if (!exit) phase = 1 - phase;
          g.beginPath();
          g.arc(0, 0, r * (0.25 + 0.75 * phase), 0, Math.PI * 2);
          g.strokeStyle = `rgba(220,180,255,${0.48 * Math.sin(Math.PI * phase)})`;
          g.lineWidth = Math.max(1, size * 0.025);
          g.stroke();
        }
        g.restore();
      }
    }
    g.restore();
  }
  const ease = (u) => u * u * (3 - 2 * u);
  const progress = (e) => {
    let u = clamp((elapsed - (runOrder.get(e.a) ?? -1) * 240) / 400);
    return board[e.a]?.type === "slide"
      ? u < 0.42
        ? 0.38 * ease(u / 0.42)
        : u < 0.62
          ? 0.38 + 0.09 * ease((u - 0.42) / 0.2)
          : 0.47 + 0.53 * ease((u - 0.62) / 0.38)
      : ease(u);
  };
  // Draw walls first; open a narrow tunnel progressively, without swapping textures.
  board.forEach((p, i) => {
    if (p?.type !== "wall") return;
    let [x, y, size] = pts[i],
      e = wallEdges?.get(i),
      u = e ? clamp((elapsed - (runOrder.get(e.a) ?? -1) * 240) / 400) : 0,
      im = art.wall;
    if (!im.complete || !im.naturalWidth) return;
    let h = size * 0.88,
      ww = (h * im.naturalWidth) / im.naturalHeight;
    if (ww > h) {
      h = (h * h) / ww;
      ww = size * 0.88;
    }
    let opening = e ? ease(clamp((u - 0.38) / 0.34)) * size * 0.115 : 0;
    g.save();
    g.translate(x, y);
    if (e) g.rotate(dirs[e.d]);
    if (opening < 0.1) {
      g.drawImage(im, -ww / 2, -h / 2, ww, h);
      if (p.solid) {
        g.fillStyle = "#161b2c88";
        g.fillRect(-ww / 2, -h / 2, ww, h);
      }
    } else {
      for (let sign of [-1, 1]) {
        g.save();
        g.beginPath();
        g.rect(-h / 2, sign < 0 ? -h / 2 : opening, h, h / 2 - opening);
        g.clip();
        g.drawImage(im, -ww / 2, -h / 2 + sign * opening * 0.55, ww, h);
        g.restore();
        g.strokeStyle = "#d57cae77";
        g.lineWidth = Math.max(0.65, size * 0.018);
        g.beginPath();
        g.moveTo(-h * 0.43, sign * opening);
        g.bezierCurveTo(
          -h * 0.17,
          sign * opening * 1.32,
          h * 0.17,
          sign * opening * 1.32,
          h * 0.43,
          sign * opening,
        );
        g.stroke();
      }
    }
    g.restore();
  });
  for (let e of edges) {
    let i = e.a,
      dist = Math.hypot(pts[e.b][0] - pts[i][0], pts[e.b][1] - pts[i][1]);
    draw(i, dirs[e.d], progress(e), dist, false);
  }
  board.forEach((p, i) => {
    if (!p || p.type === "wall") return;
    let svg = pts[i][3];
    if (svg?._motion) {
      let m = svg._motion,
        u = clamp((t - m.start) / 235);
      svg._angle = m.from + (m.to - m.from) * ease(u);
      if (u >= 1) {
        svg._motion = null;
      }
    }
    let angle = (((svg?._angle ?? (p.d || 0) * 90) - 90) * Math.PI) / 180;
    draw(
      i,
      ["source", "end", "portal", "cross"].includes(p.type) ? 0 : angle,
      0,
      0,
      true,
    );
  });
  const mobileHighlights =
    mobileSelected >= 0 ? new Set(mobileTargets(board, mobileSelected)) : null;
  board.forEach((p, i) => {
    let [x, y, z] = pts[i];
    if (!p && mobileHighlights?.has(i)) {
      g.save();
      let r = z * 0.27,
        glow = g.createRadialGradient(x, y, 0, x, y, r);
      glow.addColorStop(0, "#c7fff5bc");
      glow.addColorStop(0.25, "#65e6d080");
      glow.addColorStop(1, "#65e6d000");
      g.globalAlpha = 0.72 + 0.18 * Math.sin(t / 450);
      g.fillStyle = glow;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
      g.fillStyle = "#c7fff5";
      g.beginPath();
      g.moveTo(x, y - z * 0.09);
      g.lineTo(x + z * 0.09, y);
      g.lineTo(x, y + z * 0.09);
      g.lineTo(x - z * 0.09, y);
      g.closePath();
      g.fill();
      g.restore();
    }
    if (hintMove && (i === hintMove.from || i === hintMove.to)) {
      g.save();
      let r = z * 0.48;
      let glow = g.createRadialGradient(x, y, z * 0.17, x, y, r);
      glow.addColorStop(0, "#fff2a400");
      glow.addColorStop(0.64, "#fff2a42b");
      glow.addColorStop(1, "#fff2a400");
      g.fillStyle = glow;
      g.fillRect(x - r, y - r, 2 * r, 2 * r);
      g.restore();
    }
  });
  if (run) {
    for (let e of portalEdges) {
      let u = clamp((elapsed - (runOrder.get(e.a) ?? -1) * 240) / 400);
      if (u > 0 && u < 1) {
        for (let i of [e.a, e.b]) {
          let [x, y, z] = pts[i],
            r = z * 0.42;
          g.beginPath();
          g.arc(x, y, r, 0, Math.PI * 2);
          g.fillStyle = `rgba(180,110,255,${0.35 * Math.sin(Math.PI * u)})`;
          g.fill();
        }
      }
    }
  }
  for (let e of edges) {
    let u = progress(e);
    if (run.z.win && aw >= 500) {
      let k = runOrder.get(e.a) ?? -1,
        reverse = ((aw - 500) / 700) * run.z.seen.length;
      u = 1 - clamp(reverse - (run.z.seen.length - 1 - k));
      if (u === 0 || u === 1) continue;
    } else if (u === 0 || u === 1) continue;
    let a = pts[e.a],
      b = pts[e.b],
      x = a[0] + (b[0] - a[0]) * u,
      y = a[1] + (b[1] - a[1]) * u,
      r = a[2] * 0.22,
      sprite = glowSprite(r, "flow");
    g.drawImage(sprite, x - r, y - r, r * 2, r * 2);
  }
  details(pts, t, aw);
  g.setTransform(1, 0, 0, 1, 0, 0);
  wetFrame(t);
  if (run) finishRun(elapsed, finish);
}
new MutationObserver(scheduleBio).observe($("game"), {
  attributes: true,
  attributeFilter: ["hidden"],
});
document.addEventListener("visibilitychange", scheduleBio);
scheduleBio();
function wetFrame(now) {
  let r = bioRun;
  if (
    r &&
    effectsActive &&
    !document.hidden &&
    performance.now() - lastWake > 350
  ) {
    let elapsed = now - r.start,
      n = r.z.seen.length;
    let step = Math.min(n, Math.floor(elapsed / 240) + 1);
    if (step > r.audioStep) {
      let i = r.z.seen[step - 1];
      if (step > 1 || board[i]?.type === "slide")
        tone(board[i]?.type === "slide" ? "pierce" : "flow");
      r.audioStep = step;
    }
    let end = n * 240 + 400;
    if (r.z.win && elapsed >= end && !r.audioFinish) {
      r.audioFinish = true;
      tone("finish");
    }
    if (r.z.win && elapsed >= end + 500 && !r.audioReturn) {
      r.audioReturn = true;
      tone("return");
    }
  }
}
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
function pixelDensity() {
  // Never resize the canvas during a pinch. Keep its long edge <= 1400px.
  return Math.min(
    (eco ? 920 : 1400) / worldSize,
    eco ? 1.8 : 2.4,
    Math.max(1.15, (devicePixelRatio || 1) * (canPan ? 0.87 : fitScaleCached)),
  );
}
let fitScaleCached = 1;
const mobiles = [];
function mobileSprite(size, selected) {
  const i = +selected;
  if (!mobiles[i]) {
    let cv = document.createElement("canvas");
    cv.width = cv.height = 216;
    const c = cv.getContext("2d");
    c.translate(108, 108);
    c.scale(2.4, 2.4);
    drawMobile(c, size, selected);
    mobiles[i] = cv;
  }
  g.drawImage(mobiles[i], -45, -45, 90, 90);
}
const membranes = [];
function membrane(green) {
  const idx = +green;
  if (membranes[idx]) return membranes[idx];
  const img = document.createElement("canvas");
  img.width = 240;
  img.height = 48;
  const c = img.getContext("2d"),
    grad = c.createLinearGradient(0, 5, 0, 43);
  const stops = green
    ? ["#edfffc", "#7ff7c4", "#248268", "#134854", "#37c7a6", "#a1fff1"]
    : ["#fff0ff", "#ddadff", "#8852cd", "#4b256e", "#b782e3", "#e5c4ff"];
  stops.forEach((v, i) => grad.addColorStop(i / 5, v));
  function y(x) {
    return 24 + 3 * Math.sin(x * 0.026);
  }
  function r(x) {
    return (
      12 +
      8 * Math.exp(-x / 25) +
      8 * Math.exp((x - 240) / 25) +
      1.2 * Math.sin(x * 0.077)
    );
  }
  c.beginPath();
  for (let x = 0; x <= 240; x += 3) c.lineTo(x, y(x) - r(x));
  for (let x = 240; x >= 0; x -= 3) c.lineTo(x, y(x) + r(x));
  c.closePath();
  c.fillStyle = grad;
  c.fill();
  c.strokeStyle = stops[0];
  c.lineWidth = 1.6;
  c.stroke();
  c.clip();
  c.lineWidth = 1.5;
  for (let j = 0; j < 5; j++) {
    c.beginPath();
    for (let x = 0; x <= 240; x += 3)
      c.lineTo(x, y(x) + r(x) * 0.68 * Math.sin(x * 0.067 + j * 2.7));
    c.strokeStyle = j % 2 ? "#ffffff66" : "#eec7ff77";
    c.stroke();
  }
  return (membranes[idx] = img);
}
function tube(size, dist, f, green, t) {
  const start = size * 0.11,
    len = (dist - start - size * 0.14) * f;
  if (len < 0.2) return;
  g.drawImage(membrane(green), start, -8, len, 16);
  const v = reduced ? 0.5 : (t / 1160) % 1,
    x = start + len * v;
  g.globalAlpha = 0.95 * Math.sin(Math.PI * v);
  const pulse = glowSprite(10, "idle");
  g.drawImage(pulse, x - 12, -6, 24, 12);
  g.globalAlpha = 1;
}
function portalMark(p, angle, z) {
  g.save();
  const exit = p.type === "exit";
  if (exit) {
    g.fillStyle = "#ffdcff";
    g.beginPath();
    g.moveTo(z * 0.49, 0);
    g.lineTo(z * 0.34, -6);
    g.lineTo(z * 0.34, 6);
    g.fill();
  }
  g.rotate(-angle);
  g.lineWidth = 1.5;
  g.strokeStyle = exit ? "#fac1ffbe" : "#95eeffae";
  g.beginPath();
  g.arc(0, 0, z * 0.31, 0, 2 * Math.PI);
  g.stroke();
  g.fillStyle = exit ? "#ffdeff" : "#bdfbff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = "700 14px Outfit, sans-serif";
  g.fillText(exit ? "OUT" : "IN", 0, 1);
  g.restore();
}
function details(pts, t, aw) {
  g.save();
  for (let i = 0; i < board.length; i++) {
    const p = board[i];
    if (!p) continue;
    const [x, y, z, el] = pts[i];
    g.save();
    g.translate(x, y);
    if (missed.has(i) && !hintMove) {
      g.save();
      g.strokeStyle = "#ffaece";
      g.globalAlpha = 0.7;
      g.lineWidth = 1.6;
      for (let j = 0; j < 4; j++) {
        const a = (j * Math.PI) / 2 + 0.49;
        g.beginPath();
        g.arc(0, 0, 35, a, a + 0.6);
        g.stroke();
      }
      g.restore();
    }
    const active =
      bioRun && runOrder.has(i) && t - bioRun.start >= runOrder.get(i) * 240;
    if (active) {
      g.globalAlpha = 0.32 + 0.1 * Math.cos(i + t * 0.004);
      g.drawImage(glowSprite(22, "idle"), -22, -22, 44, 44);
      g.globalAlpha = 1;
    }
    if (p.type === "arrow" || p.type === "slide") {
      g.save();
      g.rotate(((el._angle - 90) * Math.PI) / 180);
      g.fillStyle = p.mobile ? "#b9fff3" : "#f9deff";
      g.beginPath();
      g.ellipse(p.mobile ? 28 : 31, 0, 2.7, 2, 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    const tap = t - (el._tap ?? -999),
      focus = hintMove?.from === i || i === mobileSelected;
    if (focus || tap < 330) {
      const u = clamp(tap / 330);
      g.strokeStyle = focus ? (hintMove ? "#fff89b" : "#91ffef") : "#edd2ff";
      g.globalAlpha = focus ? 0.7 + 0.25 * Math.sin(t * 0.006) : 1 - u;
      g.lineWidth = focus ? 2.3 : 1.75;
      for (let j = 0; j < 3; j++) {
        g.beginPath();
        const a = t / 900 + j * 2.094;
        g.arc(0, 0, focus ? 35 : 18 + u * 19, a, a + 1.4);
        g.stroke();
      }
    }
    if (!reduced && bioRun?.z.win && aw >= 0 && aw < 1320 && p.type === "end") {
      for (let j = 0; j < 16; j++) {
        const u = clamp((aw - j * 21) / 940),
          v = j * 2.4,
          dist = 20 + u * 58;
        g.fillStyle = j % 2 ? "#fff5cd" : "#ffc981";
        g.globalAlpha = Math.sin(Math.PI * u);
        g.beginPath();
        g.arc(
          Math.cos(v) * dist,
          Math.sin(v) * dist,
          1 + (j % 3) * 0.45,
          0,
          Math.PI * 2,
        );
        g.fill();
      }
    }
    g.restore();
  }
  g.restore();
}
