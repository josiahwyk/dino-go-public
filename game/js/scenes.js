/* ---------- Which place a screen shows (the pictures are drawn by js/stage.js) ---------- */
// Home picks any place; a battle picks one that suits the wild dino's type.
const SCENE_FOR = {
  plant: ["jungle", "plains", "swamp"],
  meat: ["volcano", "canyon", "jungle"],
  sea: ["beach", "swamp"],
  fly: ["cliffs", "beach", "canyon"],
};
let SC = null; // the current scene {k, seed}: the seed keeps the same picture when the screen is resized or turned
function setScene(list) {
  const ks = list.filter((k) => !SC || k !== SC.k);
  SC = { k: pick(ks.length ? ks : list), seed: rand(1e9) };
} // drawn by the next show(); never the same scene twice in a row
function seeded(s) {
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const DRAW = {
  "s-home": () => drawHome(),
  "s-pick": () => drawPick(),
  "s-book": () => drawBook(),
  "s-catch": () => drawCatch(),
  "s-caught": () => drawCaught(),
  "s-dino": () => drawDino(),
  "s-battle": () => drawBattle(),
}; // screens with their own valley scenery
// Draws the screen that is showing. Called by show() and again when the iPad is turned.
function drawScene() {
  const now = Object.keys(DRAW).find((id) => !$(id).hidden);
  if (now && SC) DRAW[now]();
}
addEventListener("resize", () => {
  clearTimeout(drawScene.t);
  drawScene.t = setTimeout(() => {
    drawScene();
    if (!$("cele").hidden) drawCele();
    if (!$("s-battle").hidden) fitBattle();
  }, 150);
});
