const boardEl = $("board"),
  viewport = document.createElement("div"),
  wrap = document.createElement("div");
const bioCanvas = document.createElement("canvas"),
  g = bioCanvas.getContext("2d");
boardEl.before(viewport);
viewport.id = "fieldViewport";
wrap.id = "fieldWorld";
viewport.append(wrap, bioCanvas);
wrap.append(boardEl);
let layout = null,
  cam = { x: 0, y: 0, z: 1 },
  worldSize,
  canPan = false,
  gesture = null,
  suppressUntil = 0,
  zoomLimit = 1;
const centerBtn = $("centerView"),
  points = new Map();
function fieldBounds() {
  let ids = board.some((p) => p?.mobile)
    ? board.map((_, i) => i)
    : board.map((p, i) => (p ? i : -1)).filter((i) => i >= 0);
  let xs = ids.map((i) => i % N),
    ys = ids.map((i) => Math.floor(i / N));
  return {
    left: Math.min(...xs) * 80 - 5,
    right: (Math.max(...xs) + 1) * 80 + 1,
    top: Math.min(...ys) * 80 - 5,
    bottom: (Math.max(...ys) + 1) * 80 + 1,
  };
}
function fitScale() {
  const b = fieldBounds();
  return Math.max(
    0.01,
    Math.min(
      1.55,
      (viewport.clientWidth - 16) / (b.right - b.left),
      (viewport.clientHeight - 16) / (b.bottom - b.top),
    ),
  );
}
function paintCamera() {
  const b = fieldBounds(),
    z = cam.z;
  function bound(p, lo, hi, size) {
    return (hi - lo) * z <= size
      ? (size - (hi + lo) * z) / 2
      : Math.max(size - hi * z - 8, Math.min(p, 8 - lo * z));
  }
  cam.x = bound(cam.x, b.left, b.right, viewport.clientWidth);
  cam.y = bound(cam.y, b.top, b.bottom, viewport.clientHeight);
  wrap.style.transform =
    "translate3d(" + cam.x + "px," + cam.y + "px,0) scale(" + z + ")";
  // Keep the drawing surface out of the transformed hit-test layer. Older
  // Android compositors may otherwise fail to present its backing texture.
  bioCanvas.style.left = cam.x + "px";
  bioCanvas.style.top = cam.y + "px";
  bioCanvas.style.width = bioCanvas.style.height = worldSize * z + "px";
  const fit = z <= fitScale() + 0.001;
  $("plus").style.visibility = fit ? "visible" : "hidden";
  centerBtn.setAttribute("aria-label", ui(fit ? 8 : 9));
}
function centerCamera() {
  cam = { x: 0, y: 0, z: fitScale() };
  paintCamera();
}
function sizeField() {
  if (!board || !viewport.clientWidth || !viewport.clientHeight) return;
  worldSize = N * 80 - 4;
  wrap.style.height =
    wrap.style.width =
    boardEl.style.width =
    boardEl.style.height =
      worldSize + "px";
  boardEl.style.gridTemplateColumns = "repeat(" + N + ",76px)";
  fitScaleCached = fitScale();
  canPan = fitScaleCached * 80 < 48 && !busy;
  zoomLimit = Math.max(fitScale(), 0.87);
  centerBtn.hidden = !canPan;
  points.clear();
  gesture = null;
  centerCamera();
}
function adjust(z, x, y, base, mx, my) {
  z = Math.min(zoomLimit, Math.max(fitScale(), z));
  cam = {
    z,
    x: mx - ((x - base.x) * z) / base.z,
    y: my - ((y - base.y) * z) / base.z,
  };
  paintCamera();
}
// Return to the full extent before allowing a second zoom.
const toggleCamera = () => {
  if (canPan) {
    if (cam.z > fitScale() + 0.001) centerCamera();
    else {
      let x = viewport.clientWidth / 2,
        y = viewport.clientHeight / 2;
      adjust(zoomLimit, x, y, cam, x, y);
    }
  }
};
function pos(e) {
  const r = viewport.getBoundingClientRect();
  return { x: e.clientX - r.left, y: e.clientY - r.top };
}
function centroid() {
  let [p, q] = points.values();
  return q
    ? {
        x: (p.x + q.x) / 2,
        y: (p.y + q.y) / 2,
        d: Math.hypot(p.x - q.x, p.y - q.y),
      }
    : { ...p, d: 0 };
}
viewport.addEventListener("pointerdown", (e) => {
  if (!canPan) return;
  if (!points.size) suppressUntil = 0;
  points.set(e.pointerId, pos(e));
  gesture = { ...centroid(), base: cam, moved: points.size > 1 };
});
viewport.addEventListener("pointermove", (e) => {
  if (!points.has(e.pointerId)) return;
  points.set(e.pointerId, pos(e));
  const { x, y, d } = centroid(),
    a = gesture;
  if (!a.moved && Math.hypot(a.x - x, a.y - y) < 8) return;
  a.moved = true;
  try {
    viewport.setPointerCapture(e.pointerId);
  } catch {}
  adjust(a.base.z * (a.d ? d / a.d : 1), a.x, a.y, a.base, x, y);
});
function endGesture(e) {
  if (!points.delete(e.pointerId)) return;
  if (gesture.moved) suppressUntil = performance.now() + 320;
  gesture = points.size ? { ...centroid(), base: cam, moved: true } : null;
}
window.addEventListener("pointerup", endGesture);
window.addEventListener("pointercancel", endGesture);
viewport.addEventListener(
  "click",
  (e) => {
    if (performance.now() < suppressUntil) {
      e.stopImmediatePropagation();
      e.preventDefault();
    }
  },
  true,
);
viewport.addEventListener(
  "wheel",
  (e) => {
    if (!canPan) return;
    e.preventDefault();
    const p = pos(e);
    adjust(cam.z * Math.exp(-e.deltaY * 0.002), p.x, p.y, cam, p.x, p.y);
  },
  { passive: false },
);
if (window.ResizeObserver) new ResizeObserver(sizeField).observe(viewport);
else window.addEventListener("resize", sizeField);
function geometry() {
  if (!layout)
    layout = {
      rect: { width: worldSize, height: worldSize },
      pts: [...boardEl.children].map((e, i) => [
        (i % N) * 80 + 38,
        Math.floor(i / N) * 80 + 38,
        76,
        e,
      ]),
    };
  return layout;
}
// Some Android browsers omit click immediately after a swipe.
let cameraDown = null;
centerBtn.onpointerdown = (e) => {
  cameraDown = pos(e);
};
centerBtn.onpointercancel = () => {
  cameraDown = null;
};
centerBtn.onpointerup = (e) => {
  const p = pos(e);
  if (cameraDown && Math.hypot(p.x - cameraDown.x, p.y - cameraDown.y) < 10)
    toggleCamera();
  cameraDown = null;
};
centerBtn.onclick = (e) => {
  if (e.detail === 0) toggleCamera();
};
