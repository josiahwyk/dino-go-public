/* ---------- The battle stage: outlined scenery in layers, and where the two dinosaurs stand ---------- */
// Each habitat has its colours and a big thing on the skyline. Outlines are thick and dark, like the dinosaurs' own.
const VALLEY = {
  jungle: {
    sky: ["#5fc0dd", "#d8f3e0", "#eaf7c9"],
    far: ["#8fcfb0", "#4b8d74"],
    mid: ["#6dbb72", "#37764a"],
    ground: ["#a9d977", "#4f8b43"],
    mark: "#86bf5c",
    shadow: "#2f6a3466",
    props: ["palm", "palm", "bush"],
  },
  plains: {
    sky: ["#6cc5e4", "#dff4ea", "#fdf6cf"],
    far: ["#b5d48a", "#6f9650"],
    mid: ["#93c86a", "#55893f"],
    ground: ["#d3e07f", "#8a9a3c"],
    mark: "#b4c45f",
    shadow: "#6a742a66",
    props: ["tree", "tree", "bush"],
  },
  swamp: {
    sky: ["#74bfc0", "#d2ecd5", "#eef3cf"],
    far: ["#86b99a", "#4a7d64"],
    mid: ["#5f9f78", "#33664b"],
    ground: ["#a3c878", "#567f42"],
    mark: "#82ab5c",
    shadow: "#33582f66",
    big: "water",
    water: ["#7cc0b8", "#3f8580"],
    props: ["reed", "tree", "reed"],
  },
  beach: {
    sky: ["#4fb8e8", "#c4ecf8", "#fff3cf"],
    far: ["#8ccf9b", "#4a8f68"],
    mid: ["#f3d592", "#b98a45"],
    ground: ["#fbe3a6", "#bd8f49"],
    mark: "#e6c57f",
    shadow: "#9a713566",
    big: "water",
    water: ["#4cc0e6", "#1f7fa8"],
    props: ["palm", "palm", "rock"],
  },
  volcano: {
    sky: ["#6cc5e4", "#ffe3b0", "#ffc58e"],
    far: ["#c98f8c", "#8a5560"],
    mid: ["#e2b07e", "#96633f"],
    ground: ["#f5d08a", "#a87437"],
    mark: "#d8a95c",
    shadow: "#8a5a2a66",
    big: "volcano",
    props: ["palm", "palm", "rock"],
  },
  canyon: {
    sky: ["#6fc4e0", "#fde3bd", "#ffd19b"],
    far: ["#dc9672", "#9a5539"],
    mid: ["#ebb281", "#a96d3f"],
    ground: ["#f7cf92", "#ad7538"],
    mark: "#dfae69",
    shadow: "#8a562a66",
    big: "mesa",
    props: ["cactus", "cactus", "rock"],
  },
  cliffs: {
    sky: ["#5aaee6", "#cfe9fb", "#f6f3e0"],
    far: ["#a9bdd6", "#64799a"],
    mid: ["#8fc48f", "#4c8258"],
    ground: ["#b9dc88", "#5f8d45"],
    mark: "#97c067",
    shadow: "#3f683266",
    big: "peaks",
    props: ["tree", "bush", "rock"],
  },
};
const INK = "#2a2238";
// Props are drawn standing on (0,0) and about 100 to 220 units tall. Each is its own small picture, so it can sway without redrawing the scene.
const g = (body, c, o = INK) =>
  `<g stroke="${o}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round" fill="${c}">${body}</g>`;
const PROP = {
  fern: () =>
    g(
      [-72, 72, -46, 46, -20, 20, 0]
        .map(
          (a) =>
            `<g transform="rotate(${a})"><path d="M-7 0C-17-32-13-66 0-94 13-66 17-32 7 0Z"/><path d="M0-8V-70" fill="none" opacity=".45"/></g>`,
        )
        .join(""),
      "#3f9e5b",
      "#1c4a30",
    ),
  palm: () =>
    g(
      `<path d="M-10 0C-6-50-2-90 14-140L30-136C18-90 14-50 16 0Z" fill="#a8703f"/>` +
        [
          [-78, -8],
          [-60, -52],
          [92, -6],
          [78, -52],
          [8, -74],
        ]
          .map(
            ([a, b]) =>
              `<path d="M20-140Q${20 + a * 0.5} ${-174 + b} ${20 + a} ${-114 + b}Q${20 + a * 0.45} ${-132 + b * 0.4} 20-140Z"/>`,
          )
          .join("") +
        '<circle cx="16" cy="-134" r="9" fill="#8a5a32"/>',
      "#55b06a",
      "#245438",
    ),
  tree: () =>
    g(
      `<path d="M-12 0C-8-30-8-60-6-90H12C12-60 14-30 20 0Z" fill="#a8703f"/><path d="M-62-96A36 36 0 0 1-44-160 48 48 0 0 1 44-172 38 38 0 0 1 72-104 34 34 0 0 1 32-84Q4-70-20-84A34 34 0 0 1-62-96Z"/><path d="M-34-138Q-26-156-6-158" fill="none" stroke="#a7dc8c" stroke-width="8"/>`,
      "#5fb562",
      "#245438",
    ),
  bush: () =>
    g(
      `<path d="M-66 0A30 30 0 0 1-52-50 38 38 0 0 1 14-64 34 34 0 0 1 62-36 24 24 0 0 1 66 0Z"/><path d="M-34-36Q-26-52-8-52" fill="none" stroke="#a7dc8c" stroke-width="8"/>`,
      "#55ab5f",
      "#245438",
    ),
  rock: () =>
    g(
      `<path d="M-58 0C-62-30-42-54-12-58 24-62 56-36 60 0Z"/><path d="M-38-20C-34-36-20-45-6-46" stroke="#ddd0da" stroke-width="8" fill="none"/>`,
      "#b9a7b5",
      "#5d4a62",
    ),
  reed: () =>
    g(
      [-26, 0, 28]
        .map(
          (x, i) =>
            `<path d="M${x} 0Q${x + 4}-60 ${x + 10}-${96 + i * 18}" fill="none" stroke="#33664b" stroke-width="7"/><rect x="${x + 3}" y="${-124 - i * 18}" width="15" height="44" rx="7.500" fill="#9a6238"/>`,
        )
        .join("") + '<path d="M-40 0Q-52-40-70-62-34-50-26 0ZM40 0Q50-44 74-66 66-30 56 0Z"/>',
      "#5fa05f",
      "#2c5a3e",
    ),
  cactus: () =>
    g(
      '<path d="M-14 0V-52H-30Q-52-52-52-74V-98Q-52-108-43-108-34-108-34-98V-76Q-34-70-28-70H-14V-128Q-14-146 2-146 18-146 18-128V-52H28Q34-52 34-58V-82Q34-92 43-92 52-92 52-82V-56Q52-34 32-34H18V0Z"/><path d="M-2-120V-20" fill="none" stroke="#a7dc8c" stroke-width="6"/>',
      "#5fae68",
      "#28583a",
    ),
};
const CLOUD =
  '<path d="M-80 20a26 26 0 0 1 4-52 42 42 0 0 1 78-16 34 34 0 0 1 56 22 24 24 0 0 1 8 46Z" fill="#fff" opacity=".95"/>';
const sprite = (body, x, y, k, cls, style = "") =>
  `<svg class="${cls}" style="left:${(x - 120 * k).toFixed(1)}px;top:${(y - 230 * k).toFixed(1)}px;width:${(240 * k).toFixed(1)}px;height:${(250 * k).toFixed(1)}px;${style}" viewBox="-120 -230 240 250">${body}</svg>`;

let SKY = 0;
// W, H: the stage. hy: where the ground starts. R: the scene's own dice, so a resize draws the same picture.
// ledges: more ground lower down, for a tall page with rows of dinosaurs (My dinos).
function valleyHtml(k, W, H, hy, R, ledges = []) {
  const s = VALLEY[k],
    u = Math.max(0.5, Math.min(1.15, W / 1000, H / 430)),
    sw = Math.max(3, 5 * u),
    r = (a, b) => a + R() * (b - a),
    f = (n) => n.toFixed(1),
    sky = "vsky" + ++SKY; // its own name each time: two pictures can't share a gradient when one is hidden
  const wave = (y, a, n, p) => {
    const w = (W + 40) / n,
      at = (i) => f(y + Math.sin(p + i * 2.1) * a);
    let d = `M-20 ${H + 20}V${at(0)}`;
    for (let i = 0; i < n; i++) {
      const x = -20 + i * w;
      d += `C${f(x + w / 2)} ${at(i)} ${f(x + w / 2)} ${at(i + 1)} ${f(x + w)} ${at(i + 1)}`;
    }
    return d + `V${H + 20}Z`;
  };
  const hill = (y, a, n, c) =>
    `<path d="${wave(y, a, n, r(0, 6))}" fill="${c[0]}" stroke="${c[1]}" stroke-width="${f(sw)}"/>`;
  const cx = W * 0.5,
    at = (x, y, z, body) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(z)})">${body}</g>`;
  let b = `<defs><linearGradient id="${sky}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${s.sky[0]}"/><stop offset=".55" stop-color="${s.sky[1]}"/><stop offset=".85" stop-color="${s.sky[2]}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${sky})"/>`;
  const sx = cx + r(-0.06, 0.06) * W,
    sy = hy - 235 * u;
  b += `<g fill="#fff6cf"><circle cx="${f(sx)}" cy="${f(sy)}" r="${f(92 * u)}" opacity=".5"/><circle cx="${f(sx)}" cy="${f(sy)}" r="${f(60 * u)}"/></g>`;
  if (s.big === "volcano")
    b += at(
      cx,
      hy - 20 * u,
      u,
      '<g stroke="#6d4a6e" stroke-width="5" stroke-linejoin="round"><path d="M-270 30C-180-50-120-170-80-235-10-250 68-235 105-165 170-50 260 30 260 30Z" fill="#a87a96"/><path d="M-10-240C30-247 50-243 68-235 105-165 170-50 260 30H100C80-60 40-150-10-240Z" fill="#8d6283" stroke="none"/><path d="M-80-235Q-10-250 68-235L50-178Q36-208 24-172 14-110-2-154-14-200-30-178-50-150-60-194Z" fill="#ff7b3a" stroke="#a8401f"/></g>',
    );
  if (s.big === "mesa")
    b +=
      at(
        cx - 90 * u,
        hy,
        u,
        '<g stroke="#8a4a34" stroke-width="5" stroke-linejoin="round"><path d="M-150 20-116-150H70L112 20Z" fill="#d98760"/><path d="M-124-110H80M-136-52H94" fill="none" stroke="#b9623f" stroke-width="7"/></g>',
      ) +
      at(
        cx + 130 * u,
        hy,
        u,
        '<g stroke="#8a4a34" stroke-width="5" stroke-linejoin="round"><path d="M-70 20-50-205H34L64 20Z" fill="#e39a70"/><path d="M-54-150H42M-60-90H48" fill="none" stroke="#c4704a" stroke-width="7"/></g>',
      );
  if (s.big === "peaks")
    b += at(
      cx,
      hy,
      u,
      '<g stroke="#56688a" stroke-width="5" stroke-linejoin="round"><path d="M-290 20-150-170-20 20Z" fill="#9db1cf"/><path d="M-120 20 50-245 220 20Z" fill="#8a9fc2"/><path d="M50-245 92-180 66-162 48-184 26-160 8-180Z" fill="#fff"/><path d="M-150-170-120-129-144-112-164-128-182-126Z" fill="#fff"/></g>',
    );
  b += hill(hy - 62 * u, 24 * u, 4 + Math.round(W / 700), s.far);
  if (s.water) {
    b += `<path d="M-20 ${f(hy - 58 * u)}H${W + 20}V${H}H-20Z" fill="${s.water[0]}" stroke="${s.water[1]}" stroke-width="${f(sw)}"/>`;
    for (let i = 0; i < 6; i++)
      b += `<path d="M${f((W * (i + r(0.1, 0.6))) / 6)} ${f(hy - (18 + (i % 3) * 13) * u)}q${f(22 * u)} ${f(-9 * u)} ${f(44 * u)} 0t${f(44 * u)} 0" fill="none" stroke="#fff" stroke-width="${f(sw)}" stroke-linecap="round" opacity=".7"/>`;
    b += hill(hy + 4 * u, 6 * u, 4, s.mid);
  } else b += hill(hy - 26 * u, 13 * u, 4, s.mid);
  b += hill(hy + 14 * u, 7 * u, 3, s.ground);
  ledges.forEach((y, i) => (b += hill(y, 7 * u, 3, [i % 2 ? s.ground[0] : s.ledge || s.mark, s.ground[1]])));
  for (let i = 0; i < 5; i++)
    b += `<path d="M${f((W * (i + r(0.1, 0.5))) / 5)} ${f(hy + (H - hy) * (i % 3 ? 0.36 : 0.62))}q${f(45 * u)} ${f(12 * u)} ${f(95 * u)} ${f(3 * u)}" stroke="${s.mark}" stroke-width="${f(sw * 1.3)}" stroke-linecap="round" fill="none"/>`;
  let out = `<svg class="v-back" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">${b}</svg>`;
  if (s.big === "volcano")
    for (let i = 0; i < 3; i++)
      out += `<i class="v-smoke" style="left:${f(cx - 14 * u)}px;top:${f(hy - 290 * u)}px;width:${f(56 * u)}px;height:${f(56 * u)}px;animation-delay:${-i * 2.4}s"></i>`;
  for (let i = 0; i < 3; i++)
    out += sprite(
      CLOUD,
      W * [0.36, 0.68, 0.94][i],
      hy - [215, 300, 190][i] * u + 60 * u,
      u * [0.95, 0.8, 0.7][i],
      "v-cloud",
      `animation-delay:${-i * 9}s`,
    );
  const prop = (t, x, y, z, i) =>
    sprite(PROP[t](), x, y, z * u, t === "rock" ? "v-prop" : "v-prop sway", `animation-delay:${-i * 1.3}s`);
  out += prop(s.props[0], W * 0.045, hy + 12 * u, 1.05, 0) + prop(s.props[1], W * 0.955, hy + 10 * u, 1, 1);
  out += prop(s.props[2], W * r(0.46, 0.54), hy + 6 * u, 0.55, 2);
  return out;
}
const valleyFront = (W, H) => {
  const u = Math.max(0.55, Math.min(1.15, W / 1000));
  return (
    sprite(PROP.fern(), 14 * u, H + 4, u, "v-prop sway", "") +
    sprite(PROP.fern(), W - 14 * u, H + 4, u, "v-prop sway", "animation-delay:-2s")
  );
};

/* Standing: a .spot is exactly the dinosaur's own shape (not its square picture), with its feet on the ground. */
function placeArt(box, key) {
  const b = BOX[key] || [0.05, 0.05, 0.95, 0.95],
    spot = box.parentElement,
    k = spot._k || 0,
    st = box.style,
    cx = (b[0] + b[2]) / 2;
  // centred on the spot, feet on its bottom edge
  st.width = st.height = k + "px";
  st.left = spot._w / 2 - cx * k + "px";
  st.top = spot._h - b[3] * k + "px";
  st.setProperty("--ox", cx * 100 + "%");
  st.setProperty("--oy", b[3] * 100 + "%");
}
function stand(box, id, x, feet, maxW, maxH) {
  const b = (!IMG[id] && BOX[id]) || [0.05, 0.05, 0.95, 0.95],
    bw = b[2] - b[0],
    bh = b[3] - b[1],
    k = Math.min(maxW / bw, maxH / bh),
    spot = box.parentElement;
  spot._k = k;
  spot._w = bw * k;
  spot._h = bh * k;
  spot.style.width = spot._w + "px";
  spot.style.height = spot._h + "px";
  spot.style.left = x - spot._w / 2 + "px";
  spot.style.top = feet - spot._h + "px";
  placeArt(box, IMG[id] ? "" : id);
}
// Paints the scenery on a stage. hy: where the ground starts. lap: how much of the bottom the dock covers.
function dress(st, hy, lap = 0) {
  const W = st.clientWidth,
    H = st.clientHeight;
  st.style.setProperty("--ground", VALLEY[SC.k].shadow);
  st.querySelector(".v-scene").innerHTML = valleyHtml(SC.k, W, H, hy, seeded(SC.seed));
  const front = st.querySelector(".v-front");
  if (front) front.innerHTML = valleyFront(W, H - lap * 0.4);
}
// A dinosaur on its own patch of ground: <div or button class="spot"> with its shadow and picture inside.
function makeSpot(sp, tag = "div") {
  const s = document.createElement(tag),
    a = document.createElement("div");
  s.className = "spot";
  s.innerHTML = '<i class="shade"></i>';
  a.className = "art";
  a.dataset.id = sp.id;
  art(a, sp);
  s.append(a);
  return s;
}
// One dinosaur in a row: it stands on the ground with its name under it. One they haven't caught is a shadow.
function makeCell(sp, caught) {
  const o = S.owned[sp.id],
    b = document.createElement("button"),
    s = makeSpot(sp);
  b.className = "cell v-card" + (caught ? "" : " shadow");
  b.dataset.id = sp.id;
  if (caught) {
    decorate(s.querySelector(".art"), sp.id, false);
    b.append(s);
    b.insertAdjacentHTML("beforeend", `${lvStar(o)}<span class="plate2">${nameHtml(sp, o)}</span>`);
  } else {
    s.querySelectorAll("img").forEach((im) => (im.alt = ""));
    b.append(s);
    b.insertAdjacentHTML("beforeend", '<span class="plate2">?</span>');
    b.setAttribute("aria-label", "Not caught yet");
  }
  return b;
}
const lvStar = (o) =>
  `<span class="lvstar" role="img" aria-label="Level ${lvl(o)}">${icon("star")}<b>${lvl(o)}</b></span>`;
// Sizes a row of cells: every dinosaur as big as its place allows, every name small enough to fit.
function fitCells(cells, w, h) {
  const big = innerWidth > 700,
    foot = big ? 52 : 40;
  cells.forEach((c) => {
    c.style.width = w + "px";
    c.style.height = h + "px";
    stand(c.querySelector(".art"), c.dataset.id, w / 2, h - foot - 8, w * 0.84, h - foot - 20);
    const p = c.querySelector(".plate2"),
      t = p.querySelector(".ttl");
    if (t) t.remove(); // "Mighty" and so on: on the dinosaur's own page there is room for it
    fitText(p, big ? 21 : 15, 9);
  });
}
const standSpot = (s, id, ...at) => stand(s.querySelector(".art"), id, ...at);
const lapOf = (dock) => parseFloat(getComputedStyle(dock).getPropertyValue("--lap")) || 0;
function drawBattle() {
  const st = $("arena"),
    W = st.clientWidth,
    H = st.clientHeight;
  if (!W || !E.me || !E.wild || !SC) return;
  const top = $("hud").getBoundingClientRect().bottom - st.getBoundingClientRect().top,
    lap = lapOf($("dock")) || 28,
    wide = W / H > 1.45,
    feet = H - lap - Math.max(12, H * 0.035),
    room = feet - top;
  let far = feet,
    me,
    wild;
  if (wide) {
    me = [W * 0.28, feet, W * 0.37, Math.min(room - 6, H * 0.62)];
    wild = [W * 0.72, feet, W * 0.37, Math.min(room + 30, H * 0.65)];
  } else {
    // a tall screen: the wild dinosaur stands further back, up the hill, so both can be big
    far = feet - Math.max(26, room * 0.2);
    me = [W * 0.29, feet, W * 0.54, room * 0.74];
    wild = [W * 0.72, far, W * 0.52, (far - top) * 0.86];
  }
  stand($("b-me"), E.me, ...me);
  stand($("b-wild"), E.wild.id, ...wild);
  dress(st, far - Math.min(46, H * 0.09), lap);
  // the "!" sits over the wild dinosaur's back, clear of its face (it looks left)
  const w = $("b-warn").style,
    sp = $("b-wild").parentElement;
  w.left = Math.min(W - (W < 600 ? 44 : 70), wild[0] + sp._w * 0.42) + "px";
  w.top = Math.max(top + 34, wild[1] - sp._h * 0.92) + "px";
}
