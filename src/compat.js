// Minimum WebView support. Puzzle values contain only JSON primitives.
if (!window.structuredClone)
  window.structuredClone = (value) => JSON.parse(JSON.stringify(value));
if (!Object.fromEntries)
  Object.fromEntries = (entries) =>
    entries.reduce((o, [k, v]) => {
      o[k] = v;
      return o;
    }, {});
if (!Element.prototype.replaceChildren)
  Element.prototype.replaceChildren = function (...nodes) {
    this.textContent = "";
    this.append(...nodes);
  };
// Adapt to sustained slow frames. Ignore pauses, launch and suspended tabs.
let eco = navigator.hardwareConcurrency > 0 && navigator.hardwareConcurrency <= 2,
  slowCount = 0;
function monitorFrames(previous) {
  let n = 0;
  function sample(t) {
    if (document.hidden || eco) return;
    const delta = t - previous;
    previous = t;
    if (n > 4 && delta > 42) slowCount++;
    else if (delta <= 34) slowCount = Math.max(0, slowCount - 1);
    if (slowCount >= 6) {
      eco = true;
      document.body.classList.add("eco");
      return;
    }
    if (++n < 60) requestAnimationFrame(sample);
  }
  requestAnimationFrame(sample);
}
