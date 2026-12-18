const pause = $("pause018"),
  settings = $("settings"),
  game = $("game"),
  fire = $("fire"),
  foot = game.querySelector("footer");
let missed = new Set(),
  suspended = false,
  pausedAt = null,
  finished = false,
  newRecord = false,
  elapsedHint = 0;
function isPaused() {
  return pausedAt !== null;
}
function note(text, kind = "") {
  $("msg").hidden = !text;
  $("msg").textContent = text;
  $("msg").className = kind;
}
function refreshHint() {
  hintReady = !!(
    training ||
    hintActions >= 16 ||
    hintFailures >= 2 ||
    elapsedHint + performance.now() - hintStart >= 45000
  );
  $("help").disabled = !hintReady || busy;
}
function coach() {
  if (training && !busy && lessonStep < 7) {
    hintMove = nextHint(board, hintSolution);
    if (!hintMove && trace(board).win) {
      note(hintText(3), "tip");
      fire.classList.add("ready");
      return;
    }
  }
  fire.classList.remove("ready");
  note(tutorial());
}
function showHint() {
  if (busy || !hintSolution) return;
  hintMove = nextHint(board, hintSolution);
  missed.clear();
  if (!hintMove) {
    note(hintText(trace(board).win ? 3 : 4), "tip");
    return;
  }
  if (canPan) centerCamera();
  mobileSelected = board[hintMove.from].mobile ? hintMove.from : -1;
  note(hintText(hintMove.kind === "move" ? 1 : 2), "tip");
  render();
}
function setup(resume = false) {
  clearInterval(hintTimer);
  missed.clear();
  busy = finished = newRecord = false;
  bioRun = null;
  stopWet();
  actions = [];
  hintMove = null;
  mobileSelected = -1;
  $("result").hidden = true;
  foot.hidden = false;
  game.classList.remove("won");
  boardEl.replaceChildren();
  layout = null;
  hintStart = performance.now();
  elapsedHint = hintFailures = hintActions = 0;
  try {
    const puzzle = training ? lessonBoard(lessonStep) : campaign(level, guided);
    board = puzzle.b;
    hintSolution = puzzle.sol;
    if (resume) restore();
    else checkpoint();
  } catch (err) {
    console.error(err);
    note("Generation failed / Riprova");
    fire.disabled = true;
    return;
  }
  hintTimer = setInterval(() => {
    if (!isPaused() && !busy && !hintReady) refreshHint();
  }, 1000);
  loadVortex();
  coach();
  render();
  sizeField();
  scheduleBio();
  viewport.classList.remove("arrive");
  void viewport.offsetWidth;
  viewport.classList.add("arrive");
}
function stats() {
  $("level").textContent = training
    ? lt(0) + " " + lessonStep + "/7"
    : w(10) + " " + level;
  const record = !training && best[level];
  $("stats").textContent =
    ui(0) +
    " " +
    actions.length +
    (record ? "   ·   " + ui(1) + " " + record : "");
  $("latest").hidden = training || level >= highest || highest > 200;
}
function change() {
  missed.clear();
  hintMove = null;
  hintActions++;
  tone(0);
  checkpoint();
  coach();
  render();
}
function touch(i) {
  if (busy || isPaused()) return;
  const p = board[i];
  if (!p) {
    if (perform(mobileSelected, i)) {
      mobileSelected = i;
      change();
    }
    return;
  }
  if (p.mobile && mobileSelected !== i) {
    mobileSelected = i;
    render();
    return;
  }
  mobileSelected = p.mobile ? i : -1;
  if (perform(i)) change();
}
function render() {
  fastSince = performance.now();
  refreshHint();
  stats();
  fire.disabled = busy;
  $("undo").disabled = busy || !actions.length;
  const targets =
    mobileSelected >= 0 ? mobileTargets(board, mobileSelected) : [];
  if (boardEl.children.length !== board.length) {
    boardEl.replaceChildren();
    layout = null;
  }
  board.forEach((p, i) => {
    let e = boardEl.children[i];
    if (!e) {
      e = document.createElement("button");
      e.className = "cell";
      e.onclick = () => touch(i);
      boardEl.append(e);
    }
    if (e._piece !== p) {
      e._piece = p;
      e._angle = e._target = (p?.d || 0) * 90;
      e._motion = null;
    }
    if (p && p.d !== undefined && e._target % 360 !== p.d * 90) {
      const delta = (360 + p.d * 90 - (e._target % 360)) % 360;
      e._target += delta === 270 ? -90 : delta;
      e._target += e._target < 0 ? 360 : 0;
      let from = e._angle;
      if (delta === 270 && e._target > from) from += 360;
      e._tap = performance.now();
      e._motion = { from, to: e._target, start: e._tap };
      if (reduced) {
        e._angle = e._target;
        e._motion = null;
      }
    }
    e.disabled =
      busy ||
      !(
        targets.includes(i) ||
        ["arrow", "slide", "fork", "exit"].includes(p?.type)
      );
    e.setAttribute(
      "aria-label",
      (p
        ? (p.mobile ? "↔ " : p.type === "exit" ? "OUT " : p.type + " ") +
          (A[p.d] || "")
        : "◇") +
        " " +
        (i + 1),
    );
  });
}
$("undo").onclick = () => {
  if (!actions.length || busy) return;
  const [i, j] = actions.pop();
  if (j !== undefined) moveCell(board, j, i);
  else for (let k = 0; k < 3; k++) rotatePiece(board, i);
  missed.clear();
  mobileSelected = -1;
  hintMove = null;
  checkpoint();
  coach();
  render();
};
$("reset").onclick = () => setup();
$("help").onclick = showHint;
fire.onclick = () => {
  if (busy || isPaused()) return;
  missed.clear();
  busy = true;
  mobileSelected = -1;
  hintMove = null;
  note("");
  render();
  sizeField();
  bioRun = {
    z: trace(board),
    start: performance.now(),
    audioStep: 0,
    audioFinish: false,
    audioReturn: false,
  };
  tone("start");
};
function finishRun(elapsed, duration) {
  if (finished || elapsed < duration) return;
  if (!bioRun.z.win) {
    const reached = bioRun.z.seen.length,
      total = board.filter((p) => p && p.type !== "wall").length;
    board.forEach((p, i) => {
      if (p && p.type !== "wall" && !bioRun.z.seen.includes(i)) missed.add(i);
    });
    busy = false;
    bioRun = null;
    hintFailures++;
    render();
    sizeField();
    note(w(15) + "  ·  " + reached + " / " + total, "fail");
    return;
  }
  finished = true;
  if (training) {
    persist("synoraTutorial", {
      step: lessonStep === 7 ? 1 : lessonStep + 1,
      done: lessonDone || lessonStep === 7,
    });
  } else {
    highest = Math.max(highest, level + 1);
    newRecord = !!best[level] && actions.length < best[level];
    if (newRecord || !best[level]) {
      best[level] = actions.length;
      persist("synoraBest", best);
    }
    save();
  }
  // Keep the winning trace visible until the player's next tap.
  foot.hidden = true;
  $("result").hidden = false;
  game.classList.add("won");
  completion();
}
function completion() {
  stats();
  $("reward").textContent =
    !training && level === 200
      ? ui(7)
      : training && lessonStep === 7
        ? lt(3)
        : newRecord
          ? ui(6)
          : w(16);
  $("advance").querySelector("span").textContent =
    !training && level === 200 ? w(7) : ui(5);
}
function settleLesson() {
  if (!training || !finished) return;
  if (lessonStep === 7) {
    lessonDone = true;
    lessonStep = 1;
  } else lessonStep++;
  saveLesson();
  finished = false;
}
$("advance").onclick = () => {
  if (!finished) return;
  if (training) {
    settleLesson();
    if (lessonStep === 1) {
      menu();
      $("progress").textContent = lt(3);
      return;
    }
  } else {
    if (level === 200) {
      menu();
      return;
    }
    level++;
  }
  setup(true);
};
function resetScreen() {
  settleLesson();
  clearInterval(hintTimer);
  stopWet();
  token++;
  busy = finished = false;
  bioRun = null;
  board = null;
  pausedAt = null;
  training = false;
  game.hidden = true;
  $("picker").hidden = $("menu").hidden = true;
}
function menu() {
  resetScreen();
  document.body.className = eco ? "eco" : "";
  $("menu").hidden = false;
  level = Math.min(highest, 200);
  translate();
  fitMenu();
}
function start() {
  document.body.className = eco ? "playing eco" : "playing";
  $("menu").hidden = $("picker").hidden = true;
  game.hidden = false;
  token++;
  pausedAt = null;
  setup(true);
  translate();
}
$("learn").onclick = () => {
  training = true;
  start();
};
$("continue").onclick = () => {
  if (highest > 200) {
    $("select").click();
    return;
  }
  level = highest;
  start();
};
$("back").onclick = menu;
$("select").onclick = () => {
  page = Math.floor((Math.min(highest, 200) - 1) / 50);
  picker();
};
function picker() {
  resetScreen();
  document.body.className = eco ? "picking eco" : "picking";
  $("picker").hidden = false;
  let end = Math.min(200, highest),
    max = Math.floor((end - 1) / 50);
  page = Math.max(0, Math.min(max, page));
  $("levels").replaceChildren();
  $("pages").replaceChildren();
  for (let dir of [-1, 0, 1]) {
    const el = document.createElement(dir ? "button" : "span");
    if (dir) {
      el.innerHTML = '<svg viewBox="0 0 24 24"><use href="#next"/></svg>';
      el.disabled = dir < 0 ? page === 0 : page === max;
      el.setAttribute("aria-label", dir > 0 ? "→" : "←");
      el.onclick = () => {
        page += dir;
        picker();
      };
    } else
      el.textContent = page * 50 + 1 + " – " + Math.min(end, (page + 1) * 50);
    $("pages").append(el);
  }
  for (let i = page * 50 + 1; i <= Math.min(end, (page + 1) * 50); i++) {
    const b = document.createElement("button");
    b.textContent = i;
    b.className = i === highest ? "current" : "done";
    if (i === highest) b.setAttribute("aria-current", "step");
    if (best[i]) {
      const small = document.createElement("small");
      small.textContent = "✧ " + best[i];
      b.append(small);
      b.setAttribute("aria-label", i + ", " + ui(1) + " " + best[i]);
    }
    b.onclick = () => {
      level = i;
      start();
    };
    $("levels").append(b);
  }
  $("levels").scrollTop = page === max ? $("levels").scrollHeight : 0;
}
function pauseGame() {
  if (game.hidden || isPaused()) return;
  pausedAt = performance.now();
  elapsedHint += pausedAt - hintStart;
  stopWet();
  pause.showModal();
}
function unpause() {
  if (!isPaused() || suspended) return;
  if (bioRun) bioRun.start += performance.now() - pausedAt;
  pausedAt = null;
  hintStart = performance.now();
  pause.close();
  scheduleBio();
}
pause.oncancel = (e) => {
  e.preventDefault();
  unpause();
};
$("home").onclick = pauseGame;
$("resume").onclick = unpause;
$("latest").onclick = () => {
  pause.close();
  level = highest;
  start();
};
$("exit").onclick = () => {
  pause.close();
  menu();
};
$("options").onclick =
  $("menuSettings").onclick =
  $("gear").onclick =
    () => {
      $("lang").value = lang;
      $("volume").value = volume;
      $("volumeOut").value = volume + "%";
      settings.showModal();
    };
$("closeSettings").onclick = () => settings.close();
$("volume").oninput = () => {
  volume = +$("volume").value;
  $("volumeOut").value = volume + "%";
  save();
};
$("volume").onchange = () => tone();
$("lang").onchange = () => {
  lang = $("lang").value;
  save();
  translate();
  if (!$("picker").hidden) picker();
};
function translate() {
  document.documentElement.lang = lang;
  const text = {
    continue: highest > 200 ? ui(7) : w(8),
    select: {
      it: "Livelli",
      en: "Levels",
      es: "Niveles",
      fr: "Niveaux",
      de: "Level",
      pt: "Níveis",
    }[lang],
    menuSettings: w(2),
    learn: lt(0) + (lessonDone ? "" : "  ·  " + lessonStep + "/7"),
    settingsTitle: w(2),
    langLabel: w(5),
    closeSettings: w(6),
    pickTitle: w(1),
    paused: ui(4),
    resume: ui(3),
    latest: w(11),
    options: w(2),
    exit: w(7),
  };
  if (highest > 200) text.continue = w(0);
  for (const [id, v] of Object.entries(text)) $(id).textContent = v;
  for (const id of ["continue", "select"]) {
    $(id).disabled = !lessonDone;
    if (!lessonDone)
      $(id).insertAdjacentHTML(
        "beforeend",
        '<svg viewBox="0 0 24 24"><use href="#lock"/></svg>',
      );
  }
  $("progress").textContent = lessonDone
    ? highest > 200
      ? ui(7)
      : w(10) + " " + highest
    : lt(1);
  $("menuArt").classList.toggle("training", !lessonDone);
  for (const [id, v] of Object.entries({
    home: ui(4),
    reset: w(9),
    undo: ui(2),
    help: hintText(0),
    back: w(7),
    gear: w(2),
  }))
    $(id).setAttribute("aria-label", v);
  fire.querySelector("span").textContent = w(8);
  if (!game.hidden) {
    stats();
    if (finished) completion();
    else if (!busy) coach();
  }
}
window.synoraBack = () => {
  if (settings.open) settings.close();
  else if (isPaused()) unpause();
  else if (!game.hidden) pauseGame();
  else if (!$("picker").hidden) menu();
  else return false;
  return true;
};
function visibility(hidden) {
  suspended = hidden;
  if (hidden) pauseGame();
}
document.addEventListener("visibilitychange", () =>
  visibility(document.hidden),
);
window.addEventListener("pagehide", () => visibility(true));
window.addEventListener("pageshow", () => visibility(false));
window.nativeVisibility = (hidden) => {
  visibility(hidden);
  window.dispatchEvent(new Event(hidden ? "blur" : "focus"));
};
function fitMenu() {
  const el = $("menuArt"),
    w = Math.min(innerWidth, innerHeight * 0.63);
  el.style.setProperty(
    "--rim",
    Math.max(0, innerHeight / 2 - ((w * 1672) / 941) * 0.38) + "px",
  );
  el.style.width = w + "px";
  el.style.height = (w * 1672) / 941 + "px";
  el.style.fontSize = Math.min(w * 0.042, 23) + "px";
}
window.addEventListener("resize", fitMenu);
document.addEventListener("contextmenu", (e) => e.preventDefault());
for (let i = 0; i < 24; i++) {
  const dot = document.createElement("i");
  dot.style.cssText =
    "left:" +
    ((i * 37 + 7) % 100) +
    "%;top:" +
    ((i * 61 + 3) % 100) +
    "%;animation-delay:-" +
    i * 1.63 +
    "s;animation-duration:" +
    (7 + (i % 9)) +
    "s";
  $("dust").append(dot);
}
menu();
monitorFrames(performance.now());
if (
  "serviceWorker" in navigator &&
  location.hostname !== "appassets.androidplatform.net" &&
  window.isSecureContext
)
  navigator.serviceWorker.register("./sw.js").catch((e) => console.warn(e));
