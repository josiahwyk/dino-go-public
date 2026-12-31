/* ---------- My dinos: four places to visit, and a page for each dinosaur ---------- */
const LANDS = [
  ["plant", "jungle", "Plant-eaters"],
  ["meat", "volcano", "Meat-eaters"],
  ["sea", "beach", "Sea reptiles"],
  ["fly", "cliffs", "Flying reptiles"],
];
function openBook(quiet) {
  const b = $("book");
  b.innerHTML = "";
  LANDS.forEach(([type, k, name]) => {
    const all = SPECIES.filter((s) => s.type === type),
      land = document.createElement("section"),
      cells = document.createElement("div");
    land.className = "land";
    land.dataset.k = k;
    land.innerHTML = `<div class="v-scene" aria-hidden="true"></div><h3 class="v-panel sign">${icon(type)}${name} <b>${all.filter((s) => S.owned[s.id]).length}/${all.length}</b></h3>`;
    cells.className = "cells";
    all.forEach((sp) => {
      const o = S.owned[sp.id],
        c = makeCell(sp, !!o);
      c.onclick = o ? () => openSheet(sp.id) : () => peek(c, sp);
      cells.append(c);
    });
    land.append(cells);
    b.append(land);
  });
  const n = Object.keys(S.owned).filter((id) => BY[id]).length;
  $("b-count").textContent = `${n}/40`;
  AGAIN = n ? `You have ${n} ${n === 1 ? "dino" : "dinos"}! Tap one to visit it.` : "No dinos yet. Go find one!";
  show("s-book");
  if (quiet === true) return;
  say(AGAIN);
  // opens where their newest dinosaur lives, not always at the top
  const newest = Object.keys(S.owned).sort((x, y) => (S.owned[y].t || 0) - (S.owned[x].t || 0))[0],
    c = newest && b.querySelector(`[data-id="${newest}"]`),
    pen = $("b-pen");
  pen.scrollTop = c
    ? Math.max(0, c.getBoundingClientRect().top - b.getBoundingClientRect().top - pen.clientHeight * 0.45)
    : 0;
}
// A shadow they haven't caught: it wriggles and gives a clue.
function peek(c, sp) {
  say(`Who is this? It ate ${sp.food.toLowerCase()}. Go and find it!`);
  move(c.querySelector(".art"), [{}, { r: -5, at: 0.25 }, { r: 5, y: -14, at: 0.5 }, { r: -3, at: 0.75 }, {}], {
    duration: 520,
  });
}
function drawBook() {
  const pen = $("b-pen"),
    W = pen.clientWidth,
    phone = W < 600,
    sky = phone ? 150 : 230,
    cols = Math.max(3, Math.floor(W / 190)),
    w = Math.floor((W - (phone ? 12 : 36)) / cols),
    h = phone ? w * 1.1 : Math.min(236, w * 1.1);
  document.querySelectorAll("#book .land").forEach((land, i) => {
    const cells = [...land.querySelectorAll(".cell")],
      rows = Math.ceil(cells.length / cols),
      H = sky + rows * h + 26,
      s = VALLEY[land.dataset.k];
    land.style.height = H + "px";
    land.style.setProperty("--ground", s.shadow);
    land.querySelector(".cells").style.paddingTop = sky + "px";
    fitCells(cells, w, h);
    const ledges = Array.from({ length: rows - 1 }, (_, r) => sky + (r + 1) * h - 4);
    land.querySelector(".v-scene").innerHTML = valleyHtml(land.dataset.k, W, H, sky + h * 0.32, seeded(i + 5), ledges);
  });
  watchCells(pen);
}
// Only the dinosaurs on screen breathe, so a full book still scrolls smoothly.
let CELLS = null;
function watchCells(pen) {
  if (CELLS) CELLS.disconnect();
  if (!window.IntersectionObserver) return;
  CELLS = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle("away", !e.isIntersecting)), {
    root: pen,
  });
  pen.querySelectorAll(".cell, .v-scene").forEach((c) => CELLS.observe(c));
}

let sheetSp = null;
const LAND_OF = Object.fromEntries(LANDS.map(([t, k]) => [t, k]));
function openSheet(id) {
  const sp = BY[id],
    o = S.owned[id],
    L = lvl(o),
    s = makeSpot(sp, "button"),
    a = s.querySelector(".art");
  sheetSp = sp;
  $("sh-dino").replaceChildren(s);
  decorate(a, id, false);
  s.setAttribute("aria-label", sp.name);
  s.onclick = () => cheer(a, sp);
  $("sh-name").innerHTML = `<span>${fullName(sp, o)}</span>${lvStar(o)}`;
  $("sh-fact").textContent = sp.fun;
  const mv = movesOf(sp),
    nx = NEXT_PERK.find(([n]) => n > L),
    need = shieldNeed(o);
  // icon, label, words on the card, what is read aloud when it is tapped
  const cards = [
    ["ruler", "Size", sp.len, `${sp.say}. ${sp.len}.`],
    [sp.type === "plant" ? "plant" : "meat", "Ate", sp.food, `It ate ${sp.food.toLowerCase()}.`],
    ["clock", "Lived", sp.when, `It lived ${sp.when.replace(/^About/, "about")}.`],
    ["place", "Found in", sp.where, `Its bones were found in ${sp.where.replace(/^Seas/, "seas")}.`],
    ...MOVE_SLOTS.map((m, i) => [
      L >= m.need ? "move" + i : "lock",
      "Move " + (i + 1),
      L >= m.need ? mv[i] : `Level ${m.need}`,
    ]),
    ["heart", "Health", sp.hp + (L - 1) * 2],
    ["move1", "Attack", sp.atk + (L - 1)],
    ["star", "Battles won", o.wins || 0],
    ["shield", "Shield", startsShielded(o) ? "Ready every fight" : `After ${need} right answers`],
    ...(nx ? [["next", `Level ${nx[0]}`, nx[1]]] : [["star", "Level", `${L}. The top!`]]),
  ];
  $("sh-facts").replaceChildren(
    ...cards.map(([ic, k, v, spoken]) => {
      const b = document.createElement("button");
      b.className = "info v-card";
      b.innerHTML = `${icon(ic)}<span><small>${k}</small><b>${v}</b></span>`;
      b.onclick = () => say(spoken || `${k}: ${v}`);
      return b;
    }),
  );
  $("sh-facts").parentElement.scrollTop = 0;
  const mine = SPECIES.filter((x) => S.owned[x.id]),
    at = mine.indexOf(sp);
  [
    ["sh-prev", mine[at - 1]],
    ["sh-next", mine[at + 1]],
  ].forEach(([b, to]) => {
    $(b).hidden = !to;
    if (to) $(b).onclick = () => openSheet(to.id);
  });
  SC = { k: LAND_OF[sp.type], seed: sp.n };
  show("s-dino");
  hopIn(a, -1);
  readSheet();
}
function drawDino() {
  const st = $("d-stage"),
    W = st.clientWidth,
    H = st.clientHeight,
    phone = W < 600,
    nm = $("sh-name").firstElementChild,
    top = phone ? 88 : 126;
  fitText(nm, phone ? 28 : 46, 18);
  standSpot($("sh-dino").firstElementChild, sheetSp.id, W / 2, H - 16, W * (phone ? 0.6 : 0.5), H - top - 22);
  dress(st, H - Math.min(84, H * 0.24));
}
function readSheet() {
  say(`${fullSay(sheetSp, S.owned[sheetSp.id])}! ${sheetSp.fun}`);
}
$("sh-say").onclick = readSheet;
$("book-say").onclick = () => say(AGAIN);
$("book-find").onclick = () => startEncounter();
$("sh-close").onclick = () => {
  stopSpeech();
  const id = sheetSp.id,
    y = $("b-pen").dataset.y;
  openBook(true);
  $("b-pen").scrollTop = y || 0;
  const c = document.querySelector(`#book [data-id="${id}"]`);
  if (c && y === undefined) c.scrollIntoView({ block: "center" });
};
$("b-pen").onscroll = () => ($("b-pen").dataset.y = $("b-pen").scrollTop);
$("k-again").onclick = () => startEncounter();
$("k-book").onclick = openBook;
$("find").onclick = () => startEncounter();
$("to-book").onclick = () => openBook();
