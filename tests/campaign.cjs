const fs = require("node:fs"),
  assert = require("node:assert/strict");
const rules = fs.readFileSync(__dirname + "/../src/puzzle.js", "utf8");
const run = new Function(
  "assert",
  "let curriculum,playerSeed,legacyThrough;" +
    rules +
    "\n return (" +
    suite.toString() +
    ")()",
);
function suite() {
  curriculum = true;
  playerSeed = 123;
  legacyThrough = 0;
  function solve(p) {
    let b = structuredClone(p.b),
      n = 0;
    assert(!trace(b).win);
    while (!trace(b).win) {
      const h = nextHint(b, p.sol);
      assert(h && ++n < 240);
      assert(
        h.kind === "move" ? moveCell(b, h.from, h.to) : rotatePiece(b, h.from),
      );
    }
    assert(trace(p.sol).win);
    return n;
  }
  for (let k = 1; k <= 7; k++) solve(lessonBoard(k));
  let totals = [0, 0, 0, 0, 0],
    amounts = [0, 0, 0, 0, 0],
    max = 0,
    count = 0;
  for (const seed of [
    0, 1, 123, 559, 314159, 10004921, 0xdeadbeef, 0xffffffff,
  ]) {
    playerSeed = seed;
    curriculum = seed !== 0;
    legacyThrough = seed ? 0 : 200;
    for (const guided of seed ? [false, true] : [false]) {
      for (let l = 1; l <= 200; l++) {
        const t = performance.now(),
          p = campaign(l, guided);
        max = Math.max(max, performance.now() - t);
        const n = solve(p);
        count++;
        if (guided) {
          const idx = [25, 50, 100, 150, 200].findIndex((x) => l <= x);
          totals[idx] += n;
          amounts[idx]++;
        }
      }
    }
  }
  console.log({
    count,
    lessons: 7,
    meanMoves: totals.map((v, i) => +(v / amounts[i]).toFixed(2)),
    maxGenMs: max,
  });
  for (let i = 1; i < 5; i++)
    assert(totals[i] / amounts[i] > totals[i - 1] / amounts[i - 1]);
  N = 3;
  const make = (type, d = 1) => ({ type, d });
  let b = [make("source"), make("slide"), make("wall"), ...Array(6).fill(null)];
  assert(!trace(b).win);
  assert.equal(nb(2, 1), -1);
  b = [make("source"), make("arrow", 3), make("end"), ...Array(6).fill(null)];
  assert(!trace(b).win);
  let p = lessonBoard(4).sol;
  assert(trace(p).win);
  p.find((x) => x?.type === "wall").solid = true;
  assert(!trace(p).win);
  p = lessonBoard(3).sol;
  p.find((x) => x?.type === "exit").pair = 44;
  assert(!trace(p).win);
  p = lessonBoard(6).sol;
  rotatePiece(
    p,
    p.findIndex((x) => x?.type === "fork"),
  );
  assert(!trace(p).win);
  p = generate(20).b;
  assert(!moveCell(p, 16, 10) && !moveCell(p, 16, 12) && !moveCell(p, 10, 5));
  assert(moveCell(p, 16, 11));
  assert(trace(p).win);
  console.log("boundaries, cycle, wall, portal, crossing, mobile OK");
}
run(assert);
