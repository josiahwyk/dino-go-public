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
  gear: '<path class="fill" d="M20 5h8l1.500 6 4 1.700 5.300-3.200 5.700 5.700-3.200 5.300 1.700 4 6 1.500v0l-6 6.500-1.700 4 3.200 5.300-5.700 5.700-5.300-3.200-4 1.700L28 43h-8l-1.500-6-4-1.700-5.300 3.200-5.700-5.700 3.200-5.300L5 24l0 0 1.700-4.500-3.200-5.300 5.700-5.700 5.300 3.200 4-1.700z" transform="translate(2.400 2.400) scale(.9)"/><circle cx="24" cy="24" r="7"/>',
  find: '<circle class="fill" cx="20" cy="20" r="13"/><path d="m30 30 12 12" stroke-width="7"/>',
  back: '<path d="M40 24H10M22 10 8 24l14 14"/>',
  next: '<path d="M8 24h30M26 10l14 14-14 14"/>',
  left: '<path class="fill" d="M32 8v32L10 24z"/>',
  right: '<path class="fill" d="M16 8v32l22-16z"/>',
  ruler: '<path class="fill" d="M5 31 31 5l12 12-26 26z"/><path d="m12 24 5 5M18 18l7 7M25 11l5 5"/>',
  place:
    '<path class="fill" d="M24 44C14 32 9 25 9 18a15 15 0 0 1 30 0c0 7-5 14-15 26z"/><circle cx="24" cy="18" r="5"/>',
  heart: '<path class="fill" d="M24 42C10 32 5 25 5 17a10 10 0 0 1 19-4 10 10 0 0 1 19 4c0 8-5 15-19 25z"/>',
  shield: '<path class="fill" d="M24 6 9 11v12c0 10 7 16 15 19 8-3 15-9 15-19V11z"/>',
  clock: '<circle class="fill" cx="24" cy="24" r="18"/><path d="M24 13v11l8 5"/>',
  // what kind it is: plant-eater, meat-eater, sea reptile, flying reptile
  plant: '<path class="fill" d="M8 40C4 20 18 7 41 7c1 22-11 35-30 31z"/><path d="M8 41c5-11 12-18 22-24"/>',
  meat: '<path class="fill" d="M9 8h30c0 14-4 24-8 32-4-6-5-10-7-16-2 6-3 10-7 16C13 32 9 22 9 8z"/>',
  sea: '<path class="fill" d="M24 5c9 12 14 19 14 25a14 14 0 0 1-28 0c0-6 5-13 14-25z"/><path d="M17 31c1 4 3 6 7 6"/>',
  fly: '<path class="fill" d="M14 38a10 10 0 0 1-1-20 13 13 0 0 1 24-1 10 10 0 0 1-1 21z"/>',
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

// Every big button answers a tap with a sound straight away (its press-down movement is in the styles).
document.addEventListener("click", (e) => {
  if (e.target.closest && e.target.closest(".v-btn, .v-card, .v-round, .mystery")) sfx.tap();
});
