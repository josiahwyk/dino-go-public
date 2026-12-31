/* ---------- Battle effects ---------- */
const TCOL = { plant: "#3E9B4F", meat: "#D9443A", sea: "#2F7FD1", fly: "#8A55C9" };
const fig = (box) =>
  box.firstElementChild && !box.firstElementChild.classList.contains("lvbadge")
    ? box.firstElementChild
    : box.querySelector("img,.ph") || box; // the picture (or placeholder card) inside an .art box
// The stage on screen now: effects are drawn on it, whichever screen it belongs to.
const stageNow = () => document.querySelector(".screen:not([hidden]) .stage") || $("arena");
function center(el) {
  const a = stageNow().getBoundingClientRect(),
    r = (el.parentElement.classList.contains("spot") ? el.parentElement : el).getBoundingClientRect();
  return { x: r.left - a.left + r.width / 2, y: r.top - a.top + r.height / 2, h: r.height };
}
function fx(cls, x, y, html = "") {
  const d = document.createElement("div");
  d.className = "fx " + cls;
  d.style.left = x + "px";
  d.style.top = y + "px";
  d.innerHTML = html;
  stageNow().appendChild(d);
  return d;
}
const pop = (d, k, o) => anim(d, k, o).then(() => d.remove());
const settle = (el) => {
  try {
    el.getAnimations().forEach((a) => {
      if (!a.animationName) a.cancel();
    });
  } catch (e) {
    console.warn("Dino Go:", e);
  }
};
// Moves a dinosaur and its ground shadow together. Frames: x, y (up is minus), r (turn), sx/sy (squash), o (fade), at (0 to 1).
// The shadow slides along the ground and shrinks while the dinosaur is in the air. With reduced motion nothing travels.
function move(box, frames, opts) {
  if (reduce) return wait(120);
  const px = (n) => (n || 0).toFixed(1) + "px",
    off = (f) => (f.at === undefined ? {} : { offset: f.at });
  const body = frames.map((f) => ({
    translate: `${px(f.x)} ${px(f.y)}`,
    rotate: (f.r || 0) + "deg",
    scale: `${f.sx || 1} ${f.sy || 1}`,
    opacity: f.o === undefined ? 1 : f.o,
    ...off(f),
  }));
  const shade = frames.map((f) => {
    const up = Math.max(0, -((f.y || 0) - (f.gy || 0)));
    return {
      translate: `${px(f.x)} ${px(f.gy)}`,
      scale: Math.max(0.45, 1 - up / 260) * (f.sx || 1),
      opacity: (f.o === undefined ? 1 : f.o) * Math.max(0.4, 1 - up / 220),
      ...off(f),
    };
  });
  anim(box.parentElement.querySelector(".shade"), shade, opts);
  return anim(fig(box), body, opts);
}
const rest = (box) => {
  settle(fig(box));
  settle(box.parentElement.querySelector(".shade"));
};
// How far an attacker travels so its front meets the other dinosaur, and how much up or down the hill that is.
function reach(from, to) {
  const a = from.parentElement.getBoundingClientRect(),
    b = to.parentElement.getBoundingClientRect(),
    dir = b.left > a.left ? 1 : -1,
    space = dir > 0 ? b.left - a.right : a.left - b.right;
  return { x: Math.max(50, space + b.width * 0.3), y: b.bottom - a.bottom };
}
// Arrives in two hops from off the side of the screen.
function hopIn(box, side, delay = 0) {
  const w = stageNow().clientWidth * 0.55 * side;
  return move(
    box,
    [
      { x: w, y: -30, o: 0 },
      { x: w * 0.62, y: -90, r: 5 * side, o: 1, at: 0.2 },
      { x: w * 0.34, y: 0, sx: 1.12, sy: 0.86, at: 0.42 },
      { x: w * 0.14, y: -56, sx: 0.96, sy: 1.05, at: 0.62 },
      { x: 0, y: 0, sx: 1.12, sy: 0.86, at: 0.82 },
      { x: 0, y: -8, sx: 0.98, sy: 1.04, at: 0.92 },
      { x: 0, y: 0 },
    ],
    { duration: 950, delay, easing: "ease-in-out", fill: "backwards" },
  );
}
function callout(text, box, col, dy = -0.55, cls = "") {
  // never over the name tags; a move's name (box = the arena) goes in the clear sky between the dinosaurs
  const c = center(box),
    st = $("arena"),
    top = $("b-hp").getBoundingClientRect().bottom - st.getBoundingClientRect().top + 40,
    mid = box === st;
  if (mid && !cls && st.clientWidth < st.clientHeight * 1.45) c.x = st.clientWidth * 0.64;
  const d = fx("callout " + cls, c.x, mid ? top + (cls ? 60 : 4) : Math.max(top, c.y + c.h * dy), text);
  d.style.setProperty("--c", col);
  return pop(
    d,
    [
      { transform: "translate(-50%,-50%) scale(.4)", opacity: 0 },
      { transform: "translate(-50%,-50%) scale(1.12)", opacity: 1, offset: 0.12 },
      { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.25 },
      { transform: "translate(-50%,-65%)", opacity: 1, offset: 0.8 },
      { transform: "translate(-50%,-85%)", opacity: 0 },
    ],
    { duration: 1400 },
  );
}
function shake(a = 1) {
  if (reduce) return;
  anim(
    $("arena"),
    [
      { translate: "0 0" },
      { translate: `${-8 * a}px ${5 * a}px` },
      { translate: `${7 * a}px ${-4 * a}px` },
      { translate: `${-4 * a}px ${2 * a}px` },
      { translate: "0 0" },
    ],
    { duration: 300 + 60 * a },
  );
}
function screenFlash(col, peak, ms) {
  if (reduce) return wait(0);
  const f = $("flash");
  f.hidden = false;
  f.style.background = col;
  return anim(f, [{ opacity: 0 }, { opacity: peak, offset: 0.2 }, { opacity: 0 }], { duration: ms }).then(() => {
    f.hidden = true;
  });
}
// Impact on the target: burst, sparks, damage number, flash, knock-back, plus an effect that fits the attacker's type. size: 1 small, 1.25 medium, 1.6 special, 2 finisher.
function impact(box, col, dmg, dir = 1, o = {}) {
  // dir: which way the target gets knocked (1 = right)
  const c = center(box),
    t = fig(box),
    sz = o.size || 1;
  const b = fx("burst", c.x, c.y);
  b.style.setProperty("--c", col);
  pop(
    b,
    [
      { transform: "scale(.2) rotate(0deg)", opacity: 1 },
      { transform: `scale(${1.1 * sz}) rotate(20deg)`, opacity: 1, offset: 0.4 },
      { transform: `scale(${1.4 * sz}) rotate(35deg)`, opacity: 0 },
    ],
    { duration: 460, easing: "ease-out" },
  );
  for (let i = 0; i < Math.round(12 * sz); i++) {
    const s = fx("spark", c.x, c.y),
      a = Math.random() * Math.PI * 2,
      r = (70 + Math.random() * 90) * Math.min(sz, 1.5);
    s.style.setProperty("--c", i % 3 ? "#FFD23F" : col);
    pop(
      s,
      [
        { transform: "translate(0,0) scale(1)", opacity: 1 },
        { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) scale(.2)`, opacity: 0 },
      ],
      { duration: 500 + rand(250), easing: "cubic-bezier(.15,.7,.3,1)" },
    );
  }
  const ts = o.txt || sz;
  pop(
    fx("dmg" + (ts >= 2 ? " huge" : ts >= 1.5 ? " big" : ""), c.x, c.y - c.h * 0.15, "−" + dmg),
    [
      { transform: "translate(-50%,-50%) scale(.3)", opacity: 0 },
      { transform: "translate(-50%,-85%) scale(1.3)", opacity: 1, offset: 0.18 },
      { transform: "translate(-50%,-100%) scale(1)", opacity: 1, offset: 0.65 },
      { transform: "translate(-50%,-160%) scale(.9)", opacity: 0 },
    ],
    { duration: 1250, easing: "ease-out" },
  );
  anim(
    t,
    [
      { filter: "brightness(1)" },
      { filter: "brightness(1.9) saturate(.4)" },
      { filter: "brightness(1)" },
      { filter: "brightness(1.9) saturate(.4)" },
      { filter: "brightness(1)" },
    ],
    { duration: 340 },
  );
  // squashed by the hit, pushed back, then springs upright
  const kick = 30 * dir * Math.min(sz, 1.6);
  move(
    box,
    [
      { x: 0 },
      { x: kick * 0.5, sx: 0.8, sy: 1.12, r: 4 * dir, at: 0.14 },
      { x: kick, sx: 1.16, sy: 0.8, r: 6 * dir, at: 0.36 },
      { x: kick * 0.5, y: -10, sx: 0.96, sy: 1.07, r: -3 * dir, at: 0.62 },
      { x: 0, sx: 1.04, sy: 0.96, at: 0.84 },
      { x: 0 },
    ],
    { duration: 560, easing: "ease-out" },
  );
  shake(sz >= 1.6 ? 1.8 : sz >= 1.25 ? 1.3 : 1);
  if (o.type) moveFx(o.type, box, col, sz);
}
// Type effects, drawn with CSS only: plant = leaves and a ground ring, meat = slash marks, sea = splash, fly = wind swirls
function moveFx(type, box, col, sz) {
  const c = center(box);
  const ring = (color, w, y = 0.4, dur = 620) => {
    const r = fx("ring", c.x, c.y + c.h * y);
    r.style.setProperty("--c", color);
    r.style.width = w + "px";
    r.style.height = w * 0.32 + "px";
    r.style.margin = `${-w * 0.16}px 0 0 ${-w / 2}px`;
    pop(
      r,
      [
        { transform: "scale(.15)", opacity: 0.95 },
        { transform: "scale(1)", opacity: 0 },
      ],
      { duration: dur, easing: "ease-out" },
    );
  };
  if (type === "plant") {
    ring(col, 170 * sz);
    if (sz >= 1.25) ring("#FFE066", 110 * sz, 0.4, 800);
    for (let i = 0; i < Math.round(6 + 4 * sz); i++) {
      const l = fx("leaf", c.x, c.y + c.h * 0.2),
        a = -Math.PI * (0.1 + Math.random() * 0.8),
        r = (60 + Math.random() * 80) * Math.min(sz, 1.5);
      l.style.setProperty("--c", i % 2 ? col : "#8BD36A");
      pop(
        l,
        [
          { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
          {
            transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(${rand(360)}deg)`,
            opacity: 1,
            offset: 0.6,
          },
          {
            transform: `translate(${Math.cos(a) * r * 1.1}px,${Math.sin(a) * r + 50}px) rotate(${rand(720)}deg)`,
            opacity: 0,
          },
        ],
        { duration: 900, easing: "ease-out" },
      );
    }
  } else if (type === "meat") {
    const n = sz >= 1.6 ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const sl = fx("slash", c.x + (i - (n - 1) / 2) * 28, c.y);
      sl.style.setProperty("--c", col);
      sl.style.height = 150 * Math.min(sz, 1.5) + "px";
      sl.style.marginTop = -75 * Math.min(sz, 1.5) + "px";
      pop(
        sl,
        [
          { transform: "rotate(28deg) scaleY(0)", opacity: 1 },
          { transform: "rotate(28deg) scaleY(1)", opacity: 1, offset: 0.35 },
          { transform: "rotate(28deg) scaleY(1)", opacity: 0 },
        ],
        { duration: 520, delay: i * 90, easing: "ease-out", fill: "backwards" },
      );
    }
  } else if (type === "sea") {
    ring("#7CC3FF", 180 * sz);
    ring(col, 120 * sz, 0.4, 820);
    for (let i = 0; i < Math.round(8 + 5 * sz); i++) {
      const d = fx("drop", c.x, c.y + c.h * 0.1),
        dx = (Math.random() - 0.5) * 150 * Math.min(sz, 1.5),
        h = 60 + Math.random() * 90;
      d.style.setProperty("--c", i % 2 ? "#BFE3FF" : col);
      pop(
        d,
        [
          { transform: "translate(0,0)", opacity: 1 },
          { transform: `translate(${dx * 0.6}px,${-h}px)`, opacity: 1, offset: 0.45 },
          { transform: `translate(${dx}px,${40}px)`, opacity: 0 },
        ],
        { duration: 800, easing: "cubic-bezier(.3,.6,.5,1)" },
      );
    }
  } else {
    for (let i = 0; i < Math.round(2 + sz); i++) {
      const g = fx("gust", c.x, c.y);
      g.style.setProperty("--c", col);
      pop(
        g,
        [
          { transform: "scale(.3) rotate(0deg)", opacity: 1 },
          { transform: `scale(${1 + i * 0.35}) rotate(${300 + i * 60}deg)`, opacity: 0 },
        ],
        { duration: 600 + i * 120, delay: i * 70, easing: "ease-out", fill: "backwards" },
      );
    }
    for (let i = 0; i < 6; i++) {
      const l = fx("leaf", c.x, c.y),
        a = Math.random() * Math.PI * 2,
        r = 60 + Math.random() * 60;
      l.style.setProperty("--c", "#fff");
      pop(
        l,
        [
          { transform: "translate(0,0) rotate(0deg)", opacity: 1 },
          { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px) rotate(${rand(540)}deg)`, opacity: 0 },
        ],
        { duration: 700, easing: "ease-out" },
      );
    }
  }
}
function speedLines(box, dir, col) {
  const c = center(box);
  for (let i = 0; i < 4; i++) {
    const l = fx("speed", c.x - dir * c.h * 0.45, c.y + (i - 1.5) * c.h * 0.16);
    l.style.setProperty("--c", col);
    pop(
      l,
      [
        { transform: `translateX(0) scaleX(${dir})`, opacity: 0.9 },
        { transform: `translateX(${dir * 60}px) scaleX(${dir * 1.6})`, opacity: 0 },
      ],
      { duration: 380, delay: i * 30, fill: "backwards" },
    );
  }
}

// style: "nip" quick short jab, "charge" run-up and ram, "jump" crouch, leap with a spin, slam. zoom grows the picture during the slam (finisher).
// Returns a function that brings the attacker home.
async function lunge(box, target, id, style = "charge", zoom = 1) {
  const t = fig(box),
    pose = t.tagName === "IMG" && ATK_OK.has(id) && atkSrc(id),
    still = t.src,
    to = reach(box, target),
    dir = box === $("b-me") ? 1 : -1,
    d = to.x * dir * (style === "nip" ? 0.8 : 1),
    gy = to.y * 0.8;
  const strike = () => {
    if (!pose) return;
    t.src = pose;
    placeArt(box, id + "_attack");
  };
  let hit;
  if (style === "jump") {
    const low = { x: -22 * dir, sx: 1.14, sy: 0.78 };
    await move(box, [{}, low], { duration: 280, easing: "ease-out", fill: "forwards" });
    sfx.whoosh();
    strike();
    hit = { x: d, y: gy, gy, r: 360 * dir, sx: zoom, sy: zoom };
    // one whole somersault around its middle (the picture turns around its feet, so each step makes up the difference)
    const half = box.parentElement._h / 2,
      steps = Array.from({ length: 13 }, (_, i) => {
        const p = i / 12,
          a = p * 2 * Math.PI,
          z = 1 + (zoom - 1) * p;
        return {
          x: d * p - dir * Math.sin(a) * half,
          y: gy * p - Math.sin(p * Math.PI) * 80 + (Math.cos(a) - 1) * half,
          gy: gy * p,
          r: 360 * p * dir,
          sx: z,
          sy: z,
          at: p,
        };
      });
    await move(box, [low, steps[0]], { duration: 70, fill: "forwards" });
    await move(box, steps, { duration: 520, easing: "linear", fill: "forwards" });
  } else {
    // leans back with its weight on its back legs, then stretches into the attack
    const nip = style === "nip",
      back = { x: -(nip ? 16 : 30) * dir, r: -(nip ? 6 : 9) * dir, sx: 0.94, sy: 1.04 };
    hit = { x: d, y: gy, gy, r: (nip ? 6 : 9) * dir, sx: 1.08, sy: 0.95 };
    await move(box, [{}, back], { duration: nip ? 170 : 250, easing: "ease-out", fill: "forwards" });
    if (!nip) speedLines(box, dir, TCOL[BY[id].type]);
    sfx.whoosh();
    strike();
    await move(box, [back, hit], {
      duration: nip ? 130 : 180,
      easing: "cubic-bezier(.5,0,1,.5)",
      fill: "forwards",
    });
  }
  return async () => {
    // a hop back home. A full spin ends where it started, so it isn't unwound.
    const r = style === "jump" ? 360 * dir : 0;
    await move(
      box,
      [
        hit,
        { x: d * 0.45, y: gy / 2 - 46, gy: gy / 2, r, at: 0.45 },
        { x: 0, r, sx: 1.08, sy: 0.9, at: 0.82 },
        { x: 0, r },
      ],
      { duration: 480, easing: "ease-in-out", fill: "forwards" },
    );
    rest(box);
    if (pose && t.isConnected) {
      t.src = still;
      placeArt(box, IMG[id] ? "" : id);
    }
  };
}
async function attack(m) {
  const sp = BY[E.me],
    col = TCOL[sp.type],
    sl = MOVE_SLOTS[m.slot];
  const dmg = RULES.hitDamage(E, S.hits, sl.power * (1 + 0.1 * Math.max(0, E.combo - 1)));
  callout(m.name + "!", $("arena"), col);
  const back = await lunge($("b-me"), $("b-wild"), E.me, sl.style);
  RULES.applyHit(E, dmg, S.hits);
  impact($("b-wild"), col, dmg, 1, { type: sp.type, size: sl.size });
  sfx.hit();
  hpBar();
  await back();
}
// The finisher (5 right in a row): charge-up glow, screen flash, zoomed leap in the attack pose, roar, double shockwave, huge number.
async function superAttack(m) {
  const sp = BY[E.me],
    col = TCOL[sp.type],
    t = fig($("b-me"));
  const dmg = RULES.hitDamage(E, S.hits, FIN_POWER * (1 + 0.1 * (E.combo - 1)), true);
  callout(m.name + "!", $("arena"), "#E08A1E", -0.12, "super");
  sfx.charge();
  const glow = `brightness(1.12) drop-shadow(0 0 5px #FFF3B0) drop-shadow(0 0 16px #FFC83D)`;
  const lit = t.animate([{ filter: "brightness(1)" }, { filter: glow, offset: 0.3 }, { filter: glow }], {
    duration: 700,
    fill: "forwards",
  });
  await move(
    $("b-me"),
    [{}, { x: -5, sx: 1.05, sy: 0.94, at: 0.25 }, { x: 5, at: 0.5 }, { x: -5, sx: 1.08, sy: 0.9, at: 0.75 }, {}],
    { duration: 700 },
  );
  screenFlash(col, 0.18, 300);
  const back = await lunge($("b-me"), $("b-wild"), E.me, "jump", 1.3);
  RULES.applyHit(E, dmg, S.hits);
  screenFlash("#fff", 0.5, 420);
  sfx.roar();
  sfx.hit();
  impact($("b-wild"), col, dmg, 1, { type: sp.type, size: 2 });
  const w = center($("b-wild"));
  for (const [i, sz] of [
    [0, 150],
    [1, 230],
  ]) {
    const r = fx("ring", w.x, w.y + w.h * 0.4);
    r.style.setProperty("--c", i ? "#FFD23F" : col);
    r.style.width = sz * 1.4 + "px";
    r.style.height = sz * 0.45 + "px";
    r.style.margin = `${-sz * 0.22}px 0 0 ${-sz * 0.7}px`;
    pop(
      r,
      [
        { transform: "scale(.15)", opacity: 1 },
        { transform: "scale(1.4)", opacity: 0 },
      ],
      { duration: 760, delay: i * 140, easing: "ease-out", fill: "backwards" },
    );
  }
  setTimeout(() => shake(1.6), 160);
  hpBar();
  await back();
  lit.cancel();
}
// The wild dino gets ready to attack: it rocks back and a "!" pops up (no glow, no countdown). A right answer stops it, a wrong one lets it land.
function windUp(delay = 0) {
  const w = E.wild;
  E.windSlot = rand(3);
  E.wind = movesOf(w)[E.windSlot];
  const gen = BG,
    r = E.round,
    start = () => {
      if (gen !== BG || r !== E.round || (delay && (E.busy || E.phase === "won"))) return;
      const el = $("b-wild");
      el.classList.remove("winding");
      void el.offsetWidth;
      el.classList.add("winding");
      $("b-warn").hidden = false;
      sfx.growl();
    };
  if (delay) setTimeout(start, delay);
  else start();
}
function stopWind(stopped) {
  $("b-wild").classList.remove("winding");
  $("b-warn").hidden = true;
  if (stopped) sfx.stop();
}
// The wild dino's wind-up lands after a wrong answer. A charged shield blocks it. Returns true if blocked.
async function counter() {
  const w = E.wild,
    col = TCOL[w.type],
    sl = MOVE_SLOTS[E.windSlot];
  callout(E.wind + "!", $("arena"), col);
  const back = await lunge($("b-wild"), $("b-me"), w.id, sl.style);
  const blocked = E.shield;
  if (blocked) {
    E.shield = false;
    const c = center($("b-me"));
    sfx.block();
    pop(
      fx("shield", c.x, c.y),
      [
        { transform: "scale(.5)", opacity: 0 },
        { transform: "scale(1.05)", opacity: 1, offset: 0.3 },
        { transform: "scale(1.25)", opacity: 0 },
      ],
      { duration: 650, easing: "ease-out" },
    );
    callout("Blocked!", $("b-me"), "#2F7FD1", -0.1);
    move($("b-me"), [{}, { x: -12, sx: 1.05, sy: 0.95, at: 0.4 }, {}], { duration: 320 });
  } else {
    E.myHp = Math.max(0, E.myHp - E.wildDmg);
    impact($("b-me"), col, E.wildDmg, -1, { type: w.type, size: Math.min(sl.size, 1.25), txt: 1 });
    sfx.hit();
  }
  hpBar();
  await back();
  return blocked;
}
function dizzy(box) {
  const c = center(box),
    dz = fx("dizzy", c.x, c.y - c.h * 0.42, "<i></i><i></i><i></i>");
  anim(dz, [{ transform: "scaleY(.45) rotate(0deg)" }, { transform: "scaleY(.45) rotate(360deg)" }], {
    duration: 900,
    iterations: 3,
  }).then(() => dz.remove());
}
// Their dino runs out of health: it flops over, the wild dino runs off, back to the home screen.
async function faint() {
  const me = BY[E.me],
    w = E.wild;
  stopWind(false);
  say(`Oh no! The wild ${w.say} ran away!`);
  dizzy($("b-me"));
  await move(
    $("b-me"),
    [{}, { r: 8, sx: 1.03, sy: 0.97, at: 0.3 }, { r: -6, sx: 1.05, sy: 0.93, at: 0.6 }, { sx: 1.12, sy: 0.8 }],
    { duration: 1300, easing: "ease-in-out", fill: "forwards" },
  );
  callout("Ran away!", $("b-wild"), "#56664F", -0.45);
  sfx.whoosh();
  const off = $("arena").clientWidth * 0.6;
  await move(
    $("b-wild"),
    [
      {},
      { x: -20, r: -4, at: 0.15 },
      { x: off * 0.35, y: -36, at: 0.45 },
      { x: off * 0.6, y: 0, at: 0.65 },
      { x: off, y: -30 },
    ],
    { duration: 1000, easing: "ease-in", fill: "forwards" },
  );
  await wait(3200);
  goHome();
}
function dodge() {
  $("b-warn").hidden = true;
  sfx.whoosh();
  callout("Missed!", $("b-wild"), "#56664F", -0.45);
  move(
    $("b-wild"),
    [
      { sx: 1.06, sy: 0.9 },
      { x: 46, y: -54, r: 9, sx: 0.96, sy: 1.05, at: 0.4 },
      { x: 10, sx: 1.08, sy: 0.9, at: 0.82 },
      {},
    ],
    { duration: 600, easing: "ease-out" },
  );
}
async function knockout() {
  dizzy($("b-wild"));
  const up = (y, at) => ({ y, sx: 0.95, sy: 1.07, r: y / 14, at }),
    down = (at) => ({ sx: 1.12, sy: 0.85, at });
  move($("b-me"), [{}, down(0.08), up(-70, 0.24), down(0.4), up(-54, 0.54), down(0.68), up(-30, 0.8), down(0.92), {}], {
    duration: 1500,
    delay: 250,
    easing: "ease-in-out",
  });
  const m = center($("b-me"));
  for (let i = 0; i < 16; i++) {
    const s = fx("spark", m.x, m.y - m.h * 0.3),
      a = -Math.PI * (0.15 + Math.random() * 0.7),
      r = 90 + Math.random() * 90;
    s.style.setProperty("--c", pick(Object.values(TCOL).concat("#FFD23F")));
    pop(
      s,
      [
        { transform: "translate(0,0)", opacity: 1 },
        { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r}px)`, opacity: 1, offset: 0.6 },
        { transform: `translate(${Math.cos(a) * r}px,${Math.sin(a) * r + 60}px)`, opacity: 0 },
      ],
      { duration: 1200, delay: 300, easing: "ease-out" },
    );
  }
  // sways, then sits down with a bump: tired out, not hurt
  await move(
    $("b-wild"),
    [
      {},
      { r: -8, at: 0.2 },
      { r: 7, at: 0.45 },
      { r: -4, sx: 1.04, sy: 0.95, at: 0.65 },
      { sx: 1.16, sy: 0.78, at: 0.8 },
      { sx: 1.1, sy: 0.84 },
    ],
    { duration: 1500, easing: "ease-in-out", fill: "forwards" },
  );
}

/* ---------- Level-up celebration ---------- */
function confetti(box = $("conf")) {
  box.innerHTML = "";
  for (let i = 0; i < 40; i++) {
    const d = document.createElement("i");
    d.style.left = rand(100) + "%";
    d.style.background = pick(["#F2762E", "#3E9B4F", "#2F7FD1", "#8A55C9", "#FFD23F", "#D9443A"]);
    box.appendChild(d);
    anim(
      d,
      [
        { transform: "translateY(0) rotate(0deg)", opacity: 1 },
        { transform: `translateY(${innerHeight * 1.1}px) rotate(${rand(720)}deg)`, opacity: 0.9 },
      ],
      { duration: 1800 + rand(1800), delay: rand(700), easing: "ease-in", fill: "both" },
    );
  }
}
// Level-up with something new (L3, L4, L5, L8, L10): a full-screen celebration. At L3, L5 and L10 the title changes, so the same picture "evolves": flashes white, pulses, then is revealed with its new name and glow.
function celebrate(id, L) {
  return new Promise(async (res) => {
    const sp = BY[id],
      o = S.owned[id],
      pk = perks(sp, o, L),
      oldT = titleFor(L - 1),
      evolve = !!pk.title,
      cele = $("cele"),
      ok = $("ce-ok"),
      gen = BG,
      spot = makeSpot(sp),
      a = spot.querySelector(".art");
    let again = "";
    const tellIt = (text) => say((again = text));
    $("ce-say").onclick = () => say(again);
    $("ce-head").textContent = `Level ${L}!`;
    $("ce-dino").replaceChildren(spot);
    decorate(a, id, false, L - 1);
    $("ce-title").textContent = oldT ? `${oldT} ${sp.name}` : sp.name;
    $("ce-list").innerHTML = pk.lines
      .filter((l) => !l.startsWith("New name"))
      .map((l) => `<li>${l}</li>`)
      .join("");
    $("ce-list").classList.add("soon"); // keeps its place, so nothing jumps when the words arrive
    ok.classList.add("soon");
    $("conf").innerHTML = "";
    cele.hidden = false;
    drawCele();
    sfx.yay();
    tellIt(evolve ? `Wow! Your ${oldT ? oldT + " " : ""}${sp.say} is changing!` : "Level up!");
    if (evolve) {
      const lit = (n, s) => ({ filter: `brightness(${n}) saturate(${n > 1 ? 0 : 1})`, scale: String(s) });
      await anim(fig(a), [lit(1, 1), lit(6, 1.06), lit(1, 1), lit(6, 1.1), lit(1, 1), lit(8, 1.15), lit(1, 1)], {
        duration: 2000,
        easing: "ease-in-out",
      });
      if (gen !== BG) return res();
      sfx.roar();
    }
    decorate(a, id, false, L);
    $("ce-title").textContent = fullName(sp, o);
    $("ce-list").classList.remove("soon");
    confetti();
    if (evolve) screenFlash("#fff", 0.5, 500);
    move(
      a,
      [
        {},
        { sx: 1.1, sy: 0.88, at: 0.12 },
        { y: -40, at: 0.36 },
        { sx: 1.1, sy: 0.88, at: 0.6 },
        { y: -20, at: 0.8 },
        {},
      ],
      {
        duration: 1100,
        easing: "ease-in-out",
      },
    );
    const news = pk.lines.filter((l) => !l.startsWith("New name")).join(". ");
    const line = evolve ? `Your ${sp.say} is now ${fullSay(sp, o)}!` : "Level up!";
    say(`${line} Yay!`);
    again = `${line} ${news ? news + "." : ""}`; // what is new is only read by the replay button
    await wait(900);
    ok.classList.remove("soon");
    ok.onclick = () => {
      cele.hidden = true;
      $("conf").innerHTML = "";
      stopSpeech();
      res();
    };
  });
}
function drawCele() {
  const st = $("ce-stage"),
    W = st.clientWidth,
    H = st.clientHeight,
    phone = W < 600,
    t = $("ce-head"),
    top = t.offsetTop + t.offsetHeight + (phone ? 40 : 60),
    spot = $("ce-dino").firstElementChild;
  if (!SC) return;
  standSpot(spot, spot.querySelector(".art").dataset.id, W / 2, H - 26, W * (phone ? 0.7 : 0.5), H - top - 26);
  dress(st, H - Math.min(120, H * 0.28));
}
