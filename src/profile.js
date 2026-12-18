const langs = ["it", "en", "es", "fr", "de", "pt"];
function readStore(k, fallback) {
  try {
    return JSON.parse(localStorage.getItem(k)) ?? fallback;
  } catch {
    return fallback;
  }
}
function persist(k, v) {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {}
}
function numberIn(n, min, max, fallback) {
  return Number.isInteger(n) && n >= min && n <= max ? n : fallback;
}
const profile = readStore("chainProgression", null);
let highest = numberIn(
  profile?.highest,
  1,
  201,
  numberIn(readStore("chainVarietyLevel", 1), 1, 201, 1),
);
let curriculum = profile ? profile.curriculum === true : true;
let guided = profile ? profile.guided === true : highest === 1;
let legacyThrough = numberIn(
  profile?.legacyThrough,
  0,
  201,
  highest > 1 ? highest : 0,
);
let playerSeed = numberIn(
  profile?.playerSeed,
  0,
  4294967295,
  crypto.getRandomValues(new Uint32Array(1))[0] || 1,
);
let volume = numberIn(profile?.volume, 0, 100, 100);
try {
  if (!profile && localStorage.chainSound === "off") volume = 0;
} catch {}
const locale = navigator.language.slice(0, 2);
let lang = langs.includes(profile?.lang)
  ? profile.lang
  : langs.includes(locale)
    ? locale
    : "en";
let page = 0,
  training = false;
const lesson = readStore("synoraTutorial", {});
let lessonStep = numberIn(lesson.step, 1, 7, 1),
  lessonDone = lesson.done === true;
function saveLesson() {
  persist("synoraTutorial", { step: lessonStep, done: lessonDone });
}
function save() {
  persist("chainProgression", {
    curriculum,
    guided,
    highest,
    legacyThrough,
    playerSeed,
    volume,
    vibration: false,
    lang,
  });
}
save();
const records = readStore("synoraBest", {});
const best =
  records && typeof records === "object" && !Array.isArray(records)
    ? records
    : {};
let actions = [];
function runKey() {
  return [playerSeed, training ? "t" + lessonStep : level, Number(guided)].join(
    ".",
  );
}
function draftKey() {
  return training ? "synoraLessonDraft" : "synoraDraft";
}
function checkpoint() {
  if (!training && level !== highest) return;
  persist(draftKey(), { key: runKey(), actions });
}
// Replay validated moves. Do not trust a serialized board or change its topology.
function perform(i, j) {
  if (!Number.isInteger(i) || i < 0 || i >= board.length) return false;
  if (j !== undefined && !Number.isInteger(j)) return false;
  const ok = j === undefined ? rotatePiece(board, i) : moveCell(board, i, j);
  if (ok) actions.push(j === undefined ? [i] : [i, j]);
  return ok;
}
function restore() {
  if (!training && level !== highest) return;
  const draft = readStore(draftKey(), {});
  if (
    draft.key !== runKey() ||
    !Array.isArray(draft.actions) ||
    draft.actions.length > 5000
  )
    return;
  for (const a of draft.actions) {
    if (!Array.isArray(a) || a.length > 2 || !perform(...a)) break;
  }
}
// Optional integrations are injected at composition time. This release has
// no provider, account, store, network call or transaction of any kind.
function createServices({ rewards, cosmetics, purchases } = {}) {
  const disabled = { available: false };
  return Object.freeze({
    rewards:
      rewards ||
      Object.freeze({
        ...disabled,
        async show() {
          return null;
        },
      }),
    cosmetics:
      cosmetics ||
      Object.freeze({
        ...disabled,
        texture(key, original) {
          return original;
        },
      }),
    purchases:
      purchases ||
      Object.freeze({
        ...disabled,
        async restore() {
          return [];
        },
        async buy() {
          return null;
        },
      }),
  });
}
const services = createServices();
