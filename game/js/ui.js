/* ---------- Shared look: one icon set, and text or pictures that shrink to fit their box ---------- */
// Drawn in code on a 48x48 grid. Outlines take the text colour; "fill" shapes take --f.
const ICONS = {
  home: '<path d="M8 24 24 9l16 15M12 21v18h9V29h6v10h9V21"/>',
  say: '<path d="M7 19v10h7l10 8V11l-10 8z" fill="currentColor"/><path d="M31 18c3 3 3 9 0 12M36 12c7 6 7 18 0 24"/>',
  bulb: '<path class="fill" d="M17 32c0-5-6-7-6-15a13 13 0 0 1 26 0c0 8-6 10-6 15z"/><path d="M18 38h12M21 43h6M24 32V21M19 18l5 4 5-4"/>',
  close: '<path d="M13 13 35 35M35 13 13 35"/>',
  again: '<path d="M39 24a15 15 0 1 1-5-11"/><path d="M35 5v9h-9"/>',
  star: '<path class="fill" d="m24 5 5.700 11.900 13 1.800-9.500 9 2.400 12.900L24 34.300 12.400 40.600l2.400-12.900-9.500-9 13-1.800z"/>',
  lock: '<rect class="fill" x="11" y="21" width="26" height="19" rx="4"/><path d="M16 21v-6a8 8 0 0 1 16 0v6"/>',
  // the three moves: a quick swipe, a stomp, a big burst
  move0:
    '<path class="fill" d="M9 39C12 24 19 13 30 7c-2 11-8 22-21 32z"/><path class="fill" d="M22 41c3-10 8-17 17-21-2 9-7 16-17 21z"/>',
  move1:
    '<path class="fill" d="M12 41c-3-9 1-17 12-17s15 8 12 17c-7 3-17 3-24 0z"/><path class="fill" d="M10 23c-4-5-3-11 1-14 4 4 5 9 2 14zM22 19c-3-5-2-11 2-14 4 3 5 9 2 14zM35 23c-3-5-2-10 2-14 4 3 5 9 1 14z"/>',
  move2: '<path class="fill" d="m24 3 5 11 10-7-3 12 10 4-10 5 4 12-11-6-5 11-5-11-11 6 4-12-10-5 10-4-3-12 10 7z"/>',
};
const icon = (n, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 48 48" aria-hidden="true">${ICONS[n]}</svg>`;
document.querySelectorAll("[data-ic]").forEach((el) => (el.innerHTML = icon(el.dataset.ic)));

// Makes a one-line name smaller until it fits, so no name is ever cut off.
function fitText(el, max, min = 12) {
  let s = max;
  el.style.fontSize = s + "px";
  while (s > min && el.scrollWidth > el.clientWidth) el.style.fontSize = --s + "px";
  return s;
}
// Scales inner to fill box without spilling: tries the biggest size first, and lets long sentences wrap at each size.
function fitBox(box, inner, max = 1.3, min = 0.4) {
  const w = box.clientWidth,
    h = box.clientHeight;
  if (!w || !h) return;
  let z = max;
  for (; z > min; z -= 0.05) {
    inner.style.maxWidth = w / z + "px";
    if (inner.scrollWidth <= w / z + 1 && inner.offsetHeight <= h / z) break;
  }
  inner.style.transform = `translate(-50%, -50%) scale(${z.toFixed(2)})`;
}
