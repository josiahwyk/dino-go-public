function pickWord() {
  const home = S.words && S.words.length ? S.words : DEFAULT_WORDS,
    ch = S.challenge !== false && Math.random() < 0.25,
    w = ch ? CHALLENGE : home;
  let x = w[rand(w.length)];
  if (w.length > 1 && x === S.lastWord) x = w[rand(w.length)];
  S.lastWord = x;
  save();
  E.challenge = ch;
  return x;
}

const sayWord = (w) => (SENT[w] ? `${w}... ${SENT[w].replace(/[.!?]$/, "")}... ${w}.` : `${w}.`);

function startCatch(intro) {
  const w = E.wild,
    word = pickWord();
  E.word = word;
  E.pos = 0;
  E.lm = 0;
  E.busy = false;
  const spot = makeSpot(w);
  spot.querySelector(".art").classList.add("flip");
  $("c-wild").replaceChildren(spot);
  $("c-title").textContent = E.first ? `Catch your first dino!` : `${E.rematch ? "Rematch! " : ""}Catch the ${w.name}!`;
  $("egg").innerHTML = eggSvg();
  $("egg").style.setProperty("--charge", 0);
  const slots = $("slots");
  slots.innerHTML = "";
  for (let i = 0; i < word.length; i++) {
    const s = document.createElement("div");
    s.className = "slot";
    slots.appendChild(s);
  }
  const letters = word.split(""),
    decoys = [];
  for (const c of shuffle([...new Set(letters)]))
    for (const d of CONFUSE[c] || "") if (!letters.includes(d) && !decoys.includes(d)) decoys.push(d);
  const pool = shuffle("abcdefghijklmnoprstuvwy".split("").filter((c) => !letters.includes(c) && !decoys.includes(c)));
  const extra = shuffle(decoys).slice(0, 3).concat(pool).slice(0, 4); // 4 decoys, mostly look-alike or sound-alike letters
  letters.push(...extra);
  shuffle(letters);
  const tiles = $("tiles");
  tiles.innerHTML = "";
  letters.forEach((c) => {
    const t = document.createElement("button");
    t.className = "tile";
    t.textContent = c;
    t.dataset.c = c;
    t.onclick = () => tap(t);
    tiles.appendChild(t);
  });
  // the first dino of all is met right here, so it needs somewhere to live; after a battle they stay in the same place
  if (E.first || !SC) setScene(SCENE_FOR[w.type]);
  show("s-catch");
  if (E.first) hopIn(spot.querySelector(".art"), 1);
  say(`${intro} ${E.challenge ? "Challenge word! " : ""}Spell... ${sayWord(word)}`);
}
$("c-say").onclick = () => say(sayWord(E.word));
function tap(t) {
  if (E.busy || t.classList.contains("used")) return;
  const need = E.word[E.pos];
  if (t.dataset.c === need) {
    sfx.good();
    t.classList.add("used");
    document.querySelectorAll(".tile.glow").forEach((x) => x.classList.remove("glow"));
    const slot = $("slots").children[E.pos];
    slot.textContent = need;
    slot.classList.add("full");
    hopEgg();
    E.pos++;
    E.lm = 0;
    $("egg").style.setProperty("--charge", E.pos / E.word.length);
    if (E.pos === E.word.length) throwEgg();
    return;
  }
  E.lm++;
  sfx.bad();
  t.classList.remove("shake");
  void t.offsetWidth;
  t.classList.add("shake");
  // the dinosaur shakes its head: not that one
  move($("c-wild").querySelector(".art"), [{}, { x: -9, r: -2, at: 0.25 }, { x: 9, r: 2, at: 0.6 }, {}], {
    duration: 380,
  });
  // The right tile only glows after 3 wrong taps; after 2 they hear the word again.
  if (E.lm >= 3) {
    const g = [...document.querySelectorAll(".tile:not(.used)")].find((x) => x.dataset.c === need);
    if (g && S.hintAnswer === true) g.classList.add("glow");
    say(`Listen... ${sayWord(E.word)}`);
  } else if (E.lm === 2) say(`Listen... ${sayWord(E.word)}`);
  else say("Try again!");
}
// The egg that catches: it fills with gold as the word is spelled.
const eggSvg = () => {
  const shell = "M50 6C74 6 92 48 92 74a42 42 0 0 1-84 0C8 48 26 6 50 6z";
  return `<svg viewBox="0 0 100 122"><clipPath id="egg-c"><path d="${shell}"/></clipPath><g clip-path="url(#egg-c)"><path d="M0 0h100v122H0z" fill="#fff8e6"/><path class="egg-fill" d="M0 0q12-8 25 0t25 0 25 0 25 0v130H0z"/><g fill="#6fd04f" stroke="#2a2238" stroke-width="3"><circle cx="30" cy="48" r="9"/><circle cx="68" cy="36" r="7"/><circle cx="64" cy="80" r="12"/><circle cx="26" cy="90" r="7"/></g><path d="M78 40c8 16 10 34 4 50" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/></g><path d="${shell}" fill="none" stroke="#2a2238" stroke-width="6"/></svg>`;
};
const hopEgg = () =>
  anim(
    $("egg"),
    [
      { translate: "0 0", scale: "1.08 .9" },
      { translate: "0 -34px", scale: ".95 1.07", offset: 0.45 },
      { translate: "0 0", scale: "1.08 .92", offset: 0.85 },
      { translate: "0 0", scale: "1 1" },
    ],
    { duration: 420, easing: "ease-out" },
  );
function drawCatch() {
  const st = $("c-stage"),
    W = st.clientWidth,
    H = st.clientHeight,
    phone = W < 600,
    top = phone ? 84 : 104,
    eggH = Math.min(H * 0.34, W * 0.24);
  standSpot(
    $("c-wild").firstElementChild,
    E.wild.id,
    W * (phone ? 0.64 : 0.62),
    H - 26,
    W * (phone ? 0.62 : 0.46),
    H - top - 26,
  );
  const egg = $("egg");
  egg.style.width = eggH * 0.82 + "px";
  egg.style.height = eggH + "px";
  egg.style.left = W * (phone ? 0.05 : 0.14) + "px";
  egg.style.top = H - eggH - 14 + "px";
  dress(st, H - Math.min(110, H * 0.28));
}
async function throwEgg() {
  E.busy = true;
  const gen = BG,
    egg = $("egg"),
    spot = $("c-wild").firstElementChild,
    er = egg.getBoundingClientRect(),
    sr = spot.getBoundingClientRect(),
    dx = sr.left + sr.width / 2 - (er.left + er.width / 2),
    dy = sr.top + sr.height / 2 - (er.top + er.height / 2),
    land = sr.bottom - er.bottom,
    at = (y, r = 0) => ({ transform: `translate(${dx}px,${y}px) rotate(${r}deg)` });
  await wait(500);
  sfx.whoosh();
  await anim(
    egg,
    [
      { transform: "translate(0,0) rotate(0)" },
      { transform: `translate(${dx * 0.55}px,${dy - 120}px) rotate(200deg)`, offset: 0.55, easing: "ease-in" },
      at(dy, 360),
    ],
    { duration: 700, easing: "ease-out", fill: "forwards" },
  );
  // the dinosaur pops inside, then the egg drops to the ground and rocks
  await anim(
    spot,
    [
      { scale: "1", opacity: 1, filter: "brightness(1)" },
      { scale: "1.06", opacity: 1, filter: "brightness(1.6)", offset: 0.3 },
      { scale: ".1", opacity: 0, filter: "brightness(1.6)" },
    ],
    { duration: 380, easing: "ease-in", fill: "forwards" },
  );
  await anim(egg, [at(dy), at(land), at(land - 26), at(land)], { duration: 480, easing: "ease-in", fill: "forwards" });
  await anim(egg, [at(land), at(land, -18), at(land, 18), at(land, -12), at(land, 12), at(land)], {
    duration: 1200,
    fill: "forwards",
  });
  sfx.catch();
  await wait(300);
  [egg, spot].forEach(settle);
  // They spelled it, so it is caught even if they went home while the egg was still rocking.
  if (gen !== BG) {
    keepWild();
    if (!$("s-home").hidden) goHome();
    return;
  }
  caught();
}
// Adds the wild dino to their save. A second one of the same kind makes theirs stronger.
function keepWild() {
  const o = S.owned[E.wild.id];
  if (!o) S.owned[E.wild.id] = { xp: 0, wins: 0, caught: 1, t: Date.now() };
  else {
    o.caught = (o.caught || 1) + 1;
    o.xp = (o.xp || 0) + 1;
    o.t = Date.now();
  }
  save();
}
const aOr = (name) => (/^[AEIOU](?!ta)/.test(name) ? "an" : "a"); // an Allosaurus, but a Utahraptor
function caught() {
  const w = E.wild,
    o = S.owned[w.id],
    isNew = !o,
    before = o ? lvl(o) : 1;
  keepWild();
  const spot = makeSpot(w),
    a = spot.querySelector(".art"),
    line = isNew ? w.fun : `Your ${w.name} got stronger! It's now level ${lvl(S.owned[w.id])}.`;
  $("k-title").innerHTML = `${isNew ? `You caught ${aOr(w.name)}` : "Another"} <span>${w.name}!</span>`;
  $("k-dino").replaceChildren(spot);
  decorate(a, w.id, false);
  $("k-fact").textContent = line;
  show("s-caught");
  // Only the short line is spoken; the replay button reads the fact too.
  const got = isNew ? `You caught ${aOr(w.name)} ${w.say}!` : `Another ${w.say}!`;
  AGAIN = `${got} ${line.replace(w.name, w.say)}`;
  say(got);
  sfx.win();
  confetti($("k-conf"));
  const up = (y, at) => ({ y, sx: 0.95, sy: 1.06, at }),
    down = (at) => ({ sx: 1.1, sy: 0.88, at });
  move(
    a,
    [
      { y: -40, sx: 0.2, sy: 0.2, o: 0 },
      up(-46, 0.2),
      down(0.36),
      up(-34, 0.52),
      down(0.68),
      up(-18, 0.8),
      down(0.92),
      {},
    ],
    {
      duration: 1500,
      easing: "ease-in-out",
    },
  );
  // a duplicate can level it up too: celebrate new moves, shields and titles here as well
  const L = isNew ? 1 : lvl(S.owned[w.id]);
  if (L > before && perks(w, S.owned[w.id], L).lines.length)
    setTimeout(async () => {
      if (!$("s-caught").hidden) {
        await celebrate(w.id, L);
      }
    }, 2600);
}

function drawCaught() {
  const st = $("k-stage"),
    W = st.clientWidth,
    H = st.clientHeight,
    phone = W < 600,
    t = $("k-title");
  fitText(t, phone ? 46 : 84, 20);
  const top = t.offsetTop + t.offsetHeight + (phone ? 18 : 26);
  standSpot($("k-dino").firstElementChild, E.wild.id, W / 2, H - 26, W * (phone ? 0.72 : 0.5), H - top - 26);
  dress(st, H - Math.min(120, H * 0.28));
}
$("k-say").onclick = () => say(AGAIN);
