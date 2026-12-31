/* ---------- Screens ---------- */
function show(id) {
  document.querySelectorAll(".screen").forEach((s) => (s.hidden = s.id !== id));
  window.scrollTo(0, 0);
  drawScene();
}
document.querySelectorAll("[data-home]").forEach(
  (b) =>
    (b.onclick = () => {
      stopSpeech();
      goHome();
    }),
);

// What the replay button reads: the last important thing said on this screen.
let AGAIN = "";
const tell = (text) => say((AGAIN = text));

function goHome() {
  BG++;
  $("cele").hidden = true;
  const team = $("h-team"),
    n = Object.keys(S.owned).length;
  team.innerHTML = "";
  // Up to 4 dinos they haven't caught yet, as shadows. Tapping one finds that dino. When they have them all, their newest 4 come to visit.
  const hiding = shuffle(SPECIES.filter((s) => hasArt(s.id) && !S.owned[s.id])).slice(0, 4),
    newest = Object.keys(S.owned)
      .sort((a, b) => (S.owned[b].t || 0) - (S.owned[a].t || 0))
      .slice(0, 4);
  AGAIN = hiding.length
    ? "Who's hiding? Tap a shadow, or tap Find a dino!"
    : "You found them all! Tap Find a dino for a rematch!";
  $("h-tease").textContent = hiding.length ? "Who's hiding?" : "You found them all!";
  $("h-hint").textContent = "";
  (hiding.length ? hiding : newest.map((id) => BY[id])).forEach((sp) => {
    const b = makeSpot(sp, "button"),
      a = b.querySelector(".art");
    b.dataset.id = sp.id;
    if (hiding.length) {
      b.classList.add("mystery");
      b.setAttribute("aria-label", "Mystery dino");
      a.querySelectorAll("img").forEach((im) => (im.alt = ""));
      b.insertAdjacentHTML("beforeend", '<span class="qm" aria-hidden="true">?</span>');
      b.onclick = () => startEncounter(sp);
    } else {
      decorate(a, sp.id, false);
      b.onclick = () => cheer(a, sp);
    }
    team.appendChild(b);
  });
  $("h-count").textContent = `${n}/40`;
  setScene(Object.keys(VALLEY));
  show("s-home");
  [...team.children].forEach((b, i) => hopIn(b.querySelector(".art"), i % 4 < 2 ? -1 : 1, i * 110));
}
// A tap on one of their dinosaurs: it jumps for joy and they hear its name.
function cheer(a, sp) {
  sfx.combo(2);
  say(fullSay(sp, S.owned[sp.id]) + "!");
  move(
    a,
    [
      {},
      { sx: 1.1, sy: 0.86, at: 0.15 },
      { y: -70, sx: 0.95, sy: 1.06, at: 0.45 },
      { sx: 1.1, sy: 0.88, at: 0.75 },
      {},
    ],
    {
      duration: 620,
      easing: "ease-in-out",
    },
  );
}
function drawHome() {
  const st = $("h-stage"),
    W = st.clientWidth,
    H = st.clientHeight,
    top = $("h-tease").offsetTop + $("h-tease").offsetHeight + 14,
    wide = W / H > 1.25,
    room = H - top;
  // side by side on a wide screen, two at the back and two in front on a tall one
  const at = wide
    ? [
        [0.15, 0.95],
        [0.385, 0.87],
        [0.615, 0.87],
        [0.85, 0.95],
      ].map(([x, y]) => [W * x, H * y - 8, W * 0.215, Math.min(room * 0.8, H * 0.46)])
    : [
        [0.3, 0.52],
        [0.72, 0.47],
        [0.25, 0.97],
        [0.73, 0.94],
      ].map(([x, y]) => [W * x, top + room * y - 8, W * 0.4, room * 0.41]);
  [...$("h-team").children].forEach((b, i) => standSpot(b, b.dataset.id, ...at[i]));
  dress(st, wide ? H * 0.74 : top + room * 0.36);
}
$("h-say").onclick = () => say(AGAIN);
