const $ = (id) => document.getElementById(id),
  A = ["↑", "→", "↓", "←"],
  D = [
    [0, -1],
    [1, 0],
    [0, 1],
    [-1, 0],
  ],
  N0 = 7;
let N = 7,
  level = 1,
  board,
  busy = false,
  token = 0;
function nb(i, d) {
  let x = (i % N) + D[d][0],
    y = ((i / N) | 0) + D[d][1];
  return x >= 0 && x < N && y >= 0 && y < N ? y * N + x : -1;
}

function trace(b) {
  let q = [b.findIndex((p) => p?.type === "source")],
    seen = [],
    links = [],
    crossed = new Set(),
    lanes = new Set(),
    bad = false;
  while (q.length) {
    let item = q.shift(),
      i = typeof item === "number" ? item : item.i,
      incoming = item.d,
      p = b[i];
    if (!p || p.type === "wall") {
      bad = true;
      continue;
    }
    if (p.type === "cross") {
      let key = i + ":" + (incoming % 2);
      if (lanes.has(key)) {
        bad = true;
        continue;
      }
      lanes.add(key);
      if (!seen.includes(i)) seen.push(i);
      links.push({ a: i, b: nb(i, incoming), d: incoming });
      q.push({ i: nb(i, incoming), d: incoming });
      continue;
    }
    if (seen.includes(i)) {
      bad = true;
      continue;
    }
    seen.push(i);
    if (p.type === "end") continue;
    if (p.type === "exit") {
      bad = true;
      continue;
    }
    if (p.type === "portal") {
      let j = b.findIndex(
        (x, k) => k !== i && x?.type === "exit" && x.pair === p.pair,
      );
      if (j < 0 || seen.includes(j)) {
        bad = true;
        continue;
      }
      seen.push(j);
      links.push(
        { a: i, b: j, portal: true },
        { a: j, b: nb(j, b[j].d), d: b[j].d },
      );
      q.push({ i: nb(j, b[j].d), d: b[j].d });
      continue;
    }
    for (let d of p.type === "fork" ? [p.d, (p.d + 1) % 4] : [p.d]) {
      let j = nb(i, d);
      if (p.type === "slide") {
        if (j < 0 || b[j]?.type !== "wall" || b[j].solid) {
          bad = true;
          continue;
        }
        crossed.add(j);
        j = nb(j, d);
      }
      links.push({ a: i, b: j, d });
      q.push({ i: j, d });
    }
  }
  return {
    seen,
    links,
    win:
      !bad &&
      b.every(
        (p, i) =>
          !p ||
          (p.type === "wall"
            ? p.solid || crossed.has(i)
            : p.type === "cross"
              ? lanes.has(i + ":0") && lanes.has(i + ":1")
              : seen.includes(i)),
      ),
  };
}
function rotatePiece(b, i) {
  let p = b[i];
  if (!p || !["arrow", "slide", "fork", "exit"].includes(p.type)) return false;
  for (let x of b)
    if (x && (x === p || (p.group !== undefined && x.group === p.group)))
      x.d = (x.d + 1) % 4;
  return true;
}
function verifyPuzzle(b, sol) {
  let copy = structuredClone(b),
    moves = [],
    done = new Set();
  if (!trace(sol).win || trace(copy).win) return null;
  for (let i = 0; i < copy.length; i++) {
    let p = copy[i],
      target = sol[i];
    if (!p || !["arrow", "slide", "fork", "exit"].includes(p.type)) continue;
    if (p.group !== undefined && done.has(p.group)) continue;
    if (p.group !== undefined) done.add(p.group);
    let count = (target.d - p.d + 4) % 4;
    for (let k = 0; k < count; k++) {
      rotatePiece(copy, i);
      moves.push(i);
    }
  }
  if (!copy.every((p, i) => !p || p.d === sol[i].d) || !trace(copy).win)
    return null;
  return moves;
}
function generateBase(l) {
  let seed =
    (Math.imul(l, 2654435761) ^ (l <= legacyThrough ? 0 : playerSeed)) >>> 0;
  const r = () =>
      (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296,
    pick = (a) => a[(r() * a.length) | 0];
  let family = l <= 2 ? 0 : (l - 3) % 7,
    challenge = l % 10 === 0;
  N = l <= 2 ? 5 : challenge ? 9 : family === 3 ? 6 : family === 4 ? 8 : 7;
  let size = N * N;
  for (let attempt = 0; attempt < 5000; attempt++) {
    let b = Array(size).fill(null),
      edges = new Map(),
      root = pick([0, N - 1, size - N, size - 1, N >> 1, size - N + (N >> 1)]),
      used = new Set([root]),
      walls = new Set(),
      ends = [],
      portals = [],
      crosses = new Set();
    function grow(
      start,
      len,
      first = -1,
      slide = false,
      portal = false,
      allowCross = false,
    ) {
      let i = start,
        prev = -1;
      for (let k = 0; k < len; k++) {
        let opts = [];
        for (let d = 0; d < 4; d++) {
          if (k === 0 && first >= 0 && d !== first) continue;
          let mid = nb(i, d),
            jump = slide && k === 1,
            j = jump && mid >= 0 ? nb(mid, d) : mid;
          if (
            j < 0 ||
            walls.has(j) ||
            (jump && (used.has(mid) || walls.has(mid)))
          )
            continue;
          let cross = false;
          if (used.has(j)) {
            let e = edges.get(j);
            if (
              !allowCross ||
              jump ||
              !e ||
              e.length !== 1 ||
              e[0].jump ||
              crosses.has(j) ||
              j === root ||
              portals.some((p) => p.a === j || p.b === j)
            )
              continue;
            let incoming = [...edges].find(([a, es]) =>
              es.some((o) => o.j === j && !o.jump),
            );
            if (
              !incoming ||
              incoming[1].find((o) => o.j === j).d !== e[0].d ||
              e[0].d % 2 === d % 2
            )
              continue;
            let next = nb(j, d);
            if (next < 0 || used.has(next) || walls.has(next)) continue;
            cross = true;
            opts.push({ d, j, mid, jump, cross, next });
            continue;
          }
          opts.push({ d, j, mid, jump, cross });
        }
        if (!opts.length) return false;
        let o = pick(opts);
        if (family === 0 && prev >= 0 && r() < 0.65)
          o = pick(
            opts.filter((x) => x.d !== prev).length
              ? opts.filter((x) => x.d !== prev)
              : opts,
          );
        if (!edges.has(i)) edges.set(i, []);
        edges.get(i).push(o);
        if (o.jump) walls.add(o.mid);
        used.add(o.j);
        i = o.j;
        prev = o.d;
        if (o.cross) {
          crosses.add(i);
          used.add(o.next);
          i = o.next;
        }
        if (portal && k === 2) {
          let candidates = Array.from({ length: size }, (_, j) => j).filter(
            (j) =>
              !used.has(j) &&
              !walls.has(j) &&
              Math.abs((j % N) - (i % N)) +
                Math.abs(((j / N) | 0) - ((i / N) | 0)) >=
                4,
          );
          if (!candidates.length) return false;
          let dest = pick(candidates);
          portals.push({ a: i, b: dest });
          used.add(dest);
          i = dest;
        }
      }
      ends.push(i);
      return true;
    }
    let len =
      l === 1
        ? curriculum
          ? 3
          : 6
        : l === 2
          ? curriculum
            ? 5
            : 8
          : challenge
            ? 15
            : family === 3
              ? 8
              : family === 0
                ? 13
                : 10 + (l % 3);
    if (!grow(root, len, -1, l >= 3 && family !== 3, l > 10 && family === 4))
      continue;
    let branches =
      l < 4
        ? 0
        : challenge
          ? 3
          : family === 1 || family === 6
            ? 3
            : family === 2 || family === 5
              ? 2
              : 1;
    let ok = true;
    for (let k = 0; k < branches; k++) {
      let f = pick(
        [...edges].filter(
          ([i, e]) =>
            i !== root &&
            e.length === 1 &&
            !e[0].jump &&
            !crosses.has(i) &&
            !portals.some((p) => p.a === i || p.b === i),
        ),
      );
      if (
        !f ||
        !grow(
          f[0],
          family === 2 ? 4 : 3 + (k % 2),
          (f[1][0].d + 1) % 4,
          false,
          false,
          l > 25 && family === 6,
        )
      ) {
        ok = false;
        break;
      }
    }
    if (!ok) continue;
    for (let [i, e] of edges)
      b[i] = {
        type:
          i === root
            ? "source"
            : e.length === 2
              ? "fork"
              : e[0].jump
                ? "slide"
                : "arrow",
        d: e[0].d,
      };
    for (let i of ends) b[i] = { type: "end" };
    for (let i of walls) b[i] = { type: "wall" };
    for (let i of crosses) b[i] = { type: "cross" };
    for (let [pair, p] of portals.entries()) {
      if (!b[p.b] || b[p.b].type !== "arrow") {
        ok = false;
        break;
      }
      b[p.a] = { type: "portal", pair };
      b[p.b] = { type: "exit", pair, d: b[p.b].d };
    }
    if (!ok || !trace(b).win) continue;
    let sol = structuredClone(b),
      rot = b
        .map((p, i) =>
          p && ["arrow", "slide", "fork", "exit"].includes(p.type) ? i : -1,
        )
        .filter((i) => i >= 0);
    if (l > 15) {
      let pool = rot.filter((i) => b[i].type === "arrow");
      for (let g = 0; g < (family === 5 || challenge ? 3 : 1); g++) {
        if (pool.length < 2) break;
        let shift = 1 + ((r() * 3) | 0);
        for (let k = 0; k < 2; k++) {
          let i = pool.splice((r() * pool.length) | 0, 1)[0];
          b[i].group = g;
          sol[i].group = g;
          b[i].d = (b[i].d + shift) % 4;
        }
      }
    }
    for (let i of rot)
      if (b[i].group === undefined) {
        let shift = 1 + ((r() * 3) | 0);
        if (
          !curriculum ||
          l > 5 ||
          r() < (l === 1 ? 0.45 : l === 2 ? 0.65 : 0.85)
        )
          b[i].d = (b[i].d + shift) % 4;
      }
    let moves = verifyPuzzle(b, sol);
    if (moves) return { b, sol, family, challenge, N, moves };
  }
  throw Error("Generazione non riuscita");
}

let mobileSelected = -1,
  hintSolution = null,
  hintMove = null,
  hintStart = 0,
  hintFailures = 0,
  hintActions = 0,
  hintReady = false,
  hintTimer = null;
function moveCell(b, a, j) {
  if (
    !b[a]?.mobile ||
    b[j] !== null ||
    ![0, 1, 2, 3].some((d) => nb(a, d) === j)
  )
    return false;
  b[j] = b[a];
  b[a] = null;
  return true;
}
function mobileTargets(b, i) {
  return [0, 1, 2, 3]
    .map((d) => nb(i, d))
    .filter((j) => j >= 0 && b[j] === null);
}
const mechanicLessons = { 3: 4, 4: 5, 10: 3, 15: 2, 25: 6 };
function generate(l) {
  if (mechanicLessons[l])
    return {
      ...lessonBoard(mechanicLessons[l]),
      N,
      family: 0,
      challenge: l % 10 === 0,
    };
  if (l >= 20 && l <= 22) {
    N = 5;
    const sol = Array(25).fill(null);
    let from, to;
    if (l === 20) {
      sol[10] = { type: "source", d: 1 };
      sol[11] = { type: "arrow", d: 1, mobile: true };
      sol[12] = { type: "arrow", d: 1 };
      sol[13] = { type: "end" };
      to = 11;
      from = 16;
    } else if (l === 21) {
      sol[2] = { type: "source", d: 2 };
      sol[7] = { type: "arrow", d: 2, mobile: true };
      sol[12] = { type: "fork", d: 2 };
      sol[17] = { type: "arrow", d: 1 };
      sol[18] = { type: "end" };
      sol[11] = { type: "arrow", d: 3 };
      sol[10] = { type: "end" };
      to = 7;
      from = 6;
    } else {
      sol[5] = { type: "source", d: 1 };
      sol[6] = { type: "arrow", d: 2, mobile: true };
      sol[11] = { type: "arrow", d: 1 };
      sol[12] = { type: "fork", d: 1 };
      sol[13] = { type: "arrow", d: 0 };
      sol[8] = { type: "end" };
      sol[17] = { type: "arrow", d: 2 };
      sol[22] = { type: "end" };
      to = 6;
      from = 1;
    }
    const board = structuredClone(sol);
    if (!moveCell(board, to, from)) throw Error("lesson displacement");
    if (l > 20) {
      board[from].d = (sol[to].d + 2) % 4;
      for (let i of l === 21 ? [12, 17] : [11, 12, 13, 17])
        board[i].d = (board[i].d + 1) % 4;
    }
    if (!trace(sol).win || trace(board).win)
      throw Error("Mobile lesson invalid");
    return {
      b: board,
      sol,
      N,
      family: 0,
      challenge: l === 20,
      mobileMoves: [{ from, to }],
    };
  }
  const base = generateBase(l);
  if (l < 20 || l % 3 === 0) return base;
  let { b, sol } = base;
  const candidates = sol
    .map((p, i) =>
      p?.type === "arrow" &&
      p.group === undefined &&
      mobileTargets(sol, i).length
        ? i
        : -1,
    )
    .filter((i) => i >= 0);
  let moves = [];
  const count = l < 50 ? 1 : l < 100 ? 2 : 3;
  for (let k = 0; k < count && candidates.length; k++) {
    const i = candidates.splice((l + k * 7) % candidates.length, 1)[0];
    const choices = mobileTargets(b, i).filter((j) => sol[j] === null);
    if (!choices.length) continue;
    const j = choices[(l + k) % choices.length];
    b[i].mobile = true;
    sol[i].mobile = true;
    moveCell(b, i, j);
    moves.push({ from: j, to: i });
  }
  if (!moves.length) return base;
  const check = structuredClone(b);
  for (const m of moves)
    if (!moveCell(check, m.from, m.to)) throw Error("Mobile restore invalid");
  if (
    !trace(sol).win ||
    trace(b).win ||
    (!trace(check).win && !verifyPuzzle(check, sol))
  )
    throw Error("Mobile puzzle invalid");
  return { ...base, b, sol, mobileMoves: moves };
}

// Find a route back to the known solvable layout using only legal mobile moves.
function nextHint(b, sol) {
  if (!sol || trace(b).win) return null;
  const goal = sol.map((p, i) => (p?.mobile ? i : -1)).filter((i) => i >= 0);
  const start = b.map((p, i) => (p?.mobile ? i : -1)).filter((i) => i >= 0);
  if (start.length !== goal.length) return null;
  if (start.join(",") !== goal.join(",")) {
    const fixed = b.map((p) => !!p && !p.mobile),
      q = [{ pos: start, first: null }],
      seen = new Set([start.join(",")]);
    let head = 0;
    while (head < q.length && head < 30000) {
      const { pos, first } = q[head++];
      if (pos.join(",") === goal.join(",")) return first;
      for (const i of pos)
        for (let d = 0; d < 4; d++) {
          const j = nb(i, d);
          if (j < 0 || fixed[j] || pos.includes(j)) continue;
          const next = pos.map((x) => (x === i ? j : x)).sort((a, b) => a - b),
            key = next.join(",");
          if (seen.has(key)) continue;
          seen.add(key);
          q.push({
            pos: next,
            first: first || { kind: "move", from: i, to: j },
          });
        }
    }
    return null;
  }
  for (let i = 0; i < b.length; i++) {
    const p = b[i],
      target = sol[i];
    if (
      p &&
      target &&
      ["arrow", "slide", "fork", "exit"].includes(p.type) &&
      p.d !== target.d
    )
      return { kind: "rotate", from: i };
  }
  return null;
}
const lessonMaps = [
  [
    4,
    [
      [0, 1, "source", 1],
      [1, 1, "arrow", 1],
      [2, 1, "end"],
    ],
  ],
  [
    4,
    [
      [0, 1, "source", 1],
      [1, 1, "arrow", 1, 0],
      [2, 1, "arrow", 1, 0],
      [3, 1, "end"],
    ],
  ],
  [
    4,
    [
      [0, 0, "source", 1],
      [1, 0, "portal", null, null, 0],
      [2, 2, "exit", 1, null, 0],
      [3, 2, "end"],
    ],
  ],
  [
    4,
    [
      [0, 1, "source", 1],
      [1, 1, "slide", 1],
      [2, 1, "wall"],
      [3, 1, "end"],
    ],
  ],
  [
    4,
    [
      [0, 1, "source", 1],
      [1, 1, "fork", 1],
      [2, 1, "end"],
      [1, 2, "end"],
    ],
  ],
  [
    5,
    [
      [0, 0, "source", 1],
      [1, 0, "arrow", 1],
      [2, 0, "fork", 1],
      [3, 0, "arrow", 2],
      [3, 1, "arrow", 2],
      [3, 2, "arrow", 3],
      [2, 1, "arrow", 2],
      [2, 2, "cross"],
      [1, 2, "end"],
      [2, 3, "end"],
    ],
  ],
  [
    7,
    [
      [0, 1, "source", 1],
      [1, 1, "arrow", 1, 0],
      [2, 1, "arrow", 1, 0],
      [3, 1, "fork", 1],
      [4, 1, "arrow", 2],
      [4, 2, "arrow", 2],
      [4, 3, "arrow", 3],
      [3, 2, "arrow", 2],
      [3, 3, "cross"],
      [2, 3, "slide", 3],
      [1, 3, "wall"],
      [0, 3, "end"],
      [3, 4, "portal", null, null, 0],
      [5, 5, "exit", 1, null, 0],
      [6, 5, "end"],
    ],
  ],
];
function lessonBoard(k) {
  let [n, rows] = lessonMaps[k - 1];
  N = n;
  let sol = Array(n * n).fill(null);
  for (let [x, y, type, d, group, pair] of rows) {
    let p = { type };
    if (d != null) p.d = d;
    if (group != null) p.group = group;
    if (pair != null) p.pair = pair;
    sol[y * n + x] = p;
  }
  let b = structuredClone(sol);
  for (let [i, p] of b.entries())
    if (p && ["arrow", "slide", "fork", "exit"].includes(p.type))
      p.d =
        (p.d +
          (k === 7 ? 1 + ((p.group !== undefined ? p.group : i) % 3) : 3)) %
        4;
  let moves = verifyPuzzle(b, sol);
  if (!moves) throw Error("Invalid tutorial " + k);
  return { b, sol, moves };
}

// For new campaigns only. Keep the topology, groups and every displacement.
// Ease into branching, then reduce assistance in stages between milestone levels.
function campaign(l, guided) {
  const puzzle = generate(l);
  if (
    !guided ||
    l < 5 ||
    l >= 140 ||
    mechanicLessons[l] ||
    (l >= 20 && l <= 22)
  )
    return puzzle;
  const { b, sol, mobileMoves = [] } = puzzle;
  const ranked = [];
  for (let i = 0; i < b.length; i++) {
    const p = b[i];
    if (
      !p ||
      p.mobile ||
      p.group != null ||
      p.type !== "arrow" ||
      p.d === sol[i].d
    )
      continue;
    ranked.push(i);
  }
  const intensity = Math.min(
    1,
    0.32 +
      Math.min(l, 26) * 0.012 +
      Math.max(0, l - 26) * 0.0032 +
      (l % 10 === 0 ? 0.12 : 0),
  );
  // Bring selected ordinary cells into alignment without removing the last turn.
  const count = Math.min(
    ranked.length - 1,
    Math.round((1 - intensity) * ranked.length),
  );
  for (let i = 0; i < count; i++) {
    const [k] = ranked.splice(((l + i * 17) >>> 0) % ranked.length, 1);
    b[k].d = sol[k].d;
  }
  // Base moves no longer describe the correct cost. Hints consult the live board.
  delete puzzle.moves;
  return puzzle;
}
