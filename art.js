// art.js — procedural flat-vector illustration engine: scenes, character portraits, journey maps.
// The story model only writes small "art direction" JSON; this file turns it into polished SVG.
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

const ART = (() => {
  let uid = 0;
  const W = 800, H = 450;
  const hash = s => { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; };
  const rng = seed => () => { seed = (seed + 0x6D2B79F5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const hx = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
  const low = s => String(s || "").toLowerCase();
  const pick = (map, text, def) => { for (const k in map) if (map[k].test(text)) return k; return def; };

  const ENV = { interior: /interior|indoor|inside|room|kitchen|hall|office|caf[eé]|cafeteria|canteen|classroom|library|bedroom|restaurant/, city: /city|street|market|town|urban|station|square|alley/, road: /road|highway|path|journey|travel|train|bridge/, forest: /forest|wood|jungle|garden|orchard|field|meadow/, desert: /desert|dune|camp|savanna|arid|dust/, coast: /sea|coast|beach|harbou?r|shore|ocean|river|lake|dock|island/, mountain: /mountain|peak|cliff|hill|valley|snow/, village: /village|farm|hut|cottage|settlement|rural|countryside/ };
  const TIME = { night: /night|midnight|moon/, dusk: /dusk|sunset|evening|twilight/, dawn: /dawn|sunrise|morning/ };
  const WX = { rain: /rain|storm|drizzle/, fog: /fog|mist|haze/, snow: /snow|blizzard/ };
  const TIMES = {
    dawn:  { sky: ["#9d8fbf", "#e8aeb0", "#f8dcc4"], sun: "#fde9c9", far: "#c9a5ae", mid: "#a8849a", near: "#6b5568", tint: ["#f2a28c", .10], lit: "#ffd98a" },
    day:   { sky: ["#8fbad0", "#c9e0e4", "#f1ede0"], sun: "#fff4d6", far: "#a9c6c4", mid: "#7fa89f", near: "#4f7a72", tint: null, lit: "#cfdfe3" },
    dusk:  { sky: ["#5d4b7a", "#d8765a", "#f6c27c"], sun: "#ffe3a8", far: "#d9906a", mid: "#b0675a", near: "#6a4350", tint: ["#e8803c", .10], lit: "#ffd98a" },
    night: { sky: ["#0f1330", "#272b5a", "#4c4a80"], sun: "#f1ecd4", far: "#363c70", mid: "#262b58", near: "#171a3d", tint: ["#0b1030", .22], lit: "#ffd98a" }
  };
  const GROUND = { village: "#c8a574", city: "#8d8884", road: "#a08f7c", forest: "#5e7d58", desert: "#dcb67f", coast: "#dcc59b", mountain: "#7e8b84" };
  const WALL = { dawn: "#dcc4b8", day: "#eadfcf", dusk: "#dcb899", night: "#3d3f63" };

  const ridge = (R, y, amp, c, step = 90) => {
    const p = []; for (let x = -step; x <= W + step; x += step) p.push([x, y - R() * amp]);
    let d = `M${p[0][0]},${H}L${p[0][0]},${p[0][1]}`;
    for (let i = 1; i < p.length - 1; i++) d += `Q${p[i][0]},${p[i][1]} ${(p[i][0] + p[i + 1][0]) / 2},${(p[i][1] + p[i + 1][1]) / 2}`;
    return `<path d="${d}L${W + step},${H}Z" fill="${c}"/>`;
  };
  const g = (x, y, s, inner) => `<g transform="translate(${x},${y}) scale(${s})">${inner}</g>`;
  const tree = (x, y, s, c1, c2) => g(x, y, s, `<rect x="-4" y="-40" width="8" height="40" fill="${mix(c1, "#000000", .55)}"/><circle cx="0" cy="-62" r="27" fill="${c1}"/><circle cx="-19" cy="-44" r="19" fill="${c1}"/><circle cx="19" cy="-44" r="19" fill="${c1}"/><circle cx="-6" cy="-70" r="14" fill="${c2}" opacity=".7"/>`);
  const pine = (x, y, s, c) => g(x, y, s, `<rect x="-4" y="-14" width="8" height="14" fill="${mix(c, "#000000", .5)}"/>${[0, 1, 2].map(i => `<path d="M${-30 + i * 6},${-14 - i * 28} L0,${-62 - i * 28} L${30 - i * 6},${-14 - i * 28}Z" fill="${c}"/>`).join("")}`);
  const palm = (x, y, s, c) => g(x, y, s, `<path d="M0,0 Q12,-50 4,-100" stroke="${mix(c, "#6b4a30", .6)}" stroke-width="7" fill="none"/>${[-160, -120, -75, -30, 10].map(a => `<path transform="rotate(${a} 4 -100)" d="M4,-100 Q30,-126 66,-100 Q30,-112 4,-100Z" fill="${c}"/>`).join("")}`);
  const house = (x, y, s, w, r, l) => g(x, y, s, `<rect x="-40" y="-56" width="80" height="56" fill="${w}"/><path d="M-48,-56 L0,-90 L48,-56Z" fill="${r}"/><rect x="-10" y="-34" width="20" height="34" fill="${mix(w, "#000000", .35)}"/><rect x="-32" y="-44" width="14" height="14" fill="${l}"/><rect x="18" y="-44" width="14" height="14" fill="${l}"/>`);
  const tent = (x, y, s, c) => g(x, y, s, `<path d="M-62,0 L0,-72 L62,0Z" fill="${c}"/><path d="M0,-72 L62,0 L20,0Z" fill="${mix(c, "#000000", .2)}"/><path d="M-12,0 L0,-34 L12,0Z" fill="${mix(c, "#000000", .55)}"/>`);
  const tower = (x, y, s, c, l) => g(x, y, s, `<rect x="-22" y="-150" width="44" height="150" fill="${c}"/><path d="M-26,-150 L0,-184 L26,-150Z" fill="${mix(c, "#000000", .25)}"/>${[0, 1, 2, 3].map(i => `<rect x="-5" y="${-130 + i * 30}" width="10" height="14" fill="${l}"/>`).join("")}`);
  const car = (x, y, s, c) => g(x, y, s, `<rect x="-60" y="-34" width="120" height="26" rx="6" fill="${c}"/><path d="M-34,-34 L-22,-58 L22,-58 L36,-34Z" fill="${mix(c, "#000000", .15)}"/><path d="M-26,-36 L-18,-54 L-2,-54 L-2,-36Z M4,-36 L4,-54 L18,-54 L28,-36Z" fill="#cfe3ea"/><circle cx="-34" cy="-8" r="12" fill="#2a2a2e"/><circle cx="34" cy="-8" r="12" fill="#2a2a2e"/><circle cx="-34" cy="-8" r="5" fill="#9a9a9a"/><circle cx="34" cy="-8" r="5" fill="#9a9a9a"/>`);
  const boat = (x, y, s, c) => g(x, y, s, `<path d="M-54,0 L54,0 L38,18 L-38,18Z" fill="${mix(c, "#000000", .3)}"/><rect x="-2" y="-70" width="4" height="70" fill="#4a3a30"/><path d="M4,-68 L48,-8 L4,-8Z" fill="#f3ece0"/><path d="M-4,-58 L-40,-8 L-4,-8Z" fill="${c}"/>`);
  const lamp = (x, y, s, night) => g(x, y, s, `${night ? `<circle cx="0" cy="-96" r="46" fill="#ffd98a" opacity=".3"/>` : ""}<rect x="-3" y="-96" width="6" height="96" fill="#2e2c30"/><rect x="-10" y="-108" width="20" height="14" rx="4" fill="${night ? "#ffe9b0" : "#cbbfa8"}"/>`);
  const fire = (x, y, s) => g(x, y, s, `<circle cx="0" cy="-16" r="44" fill="#ffb347" opacity=".25"/><path d="M-14,0 Q-18,-24 0,-44 Q18,-24 14,0Z" fill="#e8743c"/><path d="M-7,0 Q-9,-14 0,-28 Q9,-14 7,0Z" fill="#ffd25a"/>`);
  const fig = (x, y, s, c, a, sk) => g(x, y, s, `<path d="M-26,0 C-26,-70 -18,-96 0,-100 C18,-96 26,-70 26,0Z" fill="${c}"/><circle cx="0" cy="-118" r="19" fill="${sk}"/><path d="M-19,-122 C-19,-148 19,-148 19,-122 C10,-135 -10,-135 -19,-122Z" fill="${mix(c, "#000000", .5)}"/><path d="M-22,-96 Q0,-80 22,-96 L20,-84 Q0,-70 -20,-84Z" fill="${a}"/>`);
  const sitter = (x, y, c, sk, hc) => `<rect x="${x - 22}" y="${y - 62}" width="44" height="64" rx="18" fill="${c}"/><circle cx="${x}" cy="${y - 78}" r="17" fill="${sk}"/><path d="M${x - 17},${y - 82} a17,17 0 0 1 34,0 q-17,-10 -34,0Z" fill="${hc}"/>`;

  function scene(a, seed, text) {
    a = a || {}; text = low(text);
    const id = "s" + uid++, R = rng(hash(seed + "|" + text.slice(0, 60)));
    const env = pick(ENV, low(a.env), 0) || pick(ENV, text, "village");
    const time = pick(TIME, low(a.time), 0) || pick(TIME, text, "day");
    const wx = pick(WX, low(a.weather), 0) || pick(WX, text, "");
    const P = low((a.props || []).join(" ")) + " " + text, has = re => re.test(P);
    const T = TIMES[time], night = time === "night", k = night ? .5 : time === "day" ? .08 : .25, col = c => mix(c, T.near, k);
    const lit = T.lit, sd = hash(seed);
    let o = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="${id}a" x1="0" y1="0" x2="0" y2="1">${T.sky.map((c, i) => `<stop offset="${[0, .55, 1][i]}" stop-color="${c}"/>`).join("")}</linearGradient><filter id="${id}n"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 .4 0 0 0 0 .35 0 0 0 0 .3 0 0 0 .09 0"/></filter></defs><rect width="${W}" height="${H}" fill="url(#${id}a)"/>`;
    const accents = ["#4a7c8c", "#c46a4a", "#e0b04a", "#6b5b95"], skins = ["#e2ae7e", "#b9794f", "#f3cfb0", "#7c4b33"], suits = ["#5a6b72", "#8a5a4a", "#4f5d4c", "#6b5a6b"];

    if (env === "interior") {
      const wall = col(WALL[time]);
      o += `<rect width="${W}" height="${H}" fill="${wall}"/><rect y="250" width="${W}" height="92" fill="${mix(wall, T.near, .22)}"/><path d="M0,340 H${W} V${H} H0Z" fill="${col("#a67c52")}"/>`;
      for (let i = 0; i < 7; i++) o += `<path d="M${i * 140},340 L${i * 200 - 150},${H}" stroke="#000" stroke-opacity=".07" stroke-width="3"/>`;
      o += `<rect x="100" y="50" width="240" height="190" rx="6" fill="#f3ece0"/><svg x="110" y="60" width="220" height="170" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice"><rect width="${W}" height="${H}" fill="url(#${id}a)"/>${ridge(R, 300, 70, T.far)}${ridge(R, 370, 40, T.mid)}</svg><path d="M220,60 v170 M110,145 h220" stroke="#f3ece0" stroke-width="6"/>`;
      if (!night) o += `<path d="M110,240 L330,240 L560,${H} L230,${H}Z" fill="#fff" opacity=".1"/>`;
      o += `<path d="M600,0 V80" stroke="#3a3330" stroke-width="3"/><path d="M570,112 Q600,58 630,112Z" fill="${col("#c9a15a")}"/><circle cx="600" cy="118" r="${night ? 95 : 55}" fill="#ffd98a" opacity="${night ? .28 : .12}"/>`;
      o += `<rect x="440" y="170" width="260" height="8" fill="${col("#6b5340")}"/>`;
      for (let x = 448, i = 0; x < 690; i++) { const w = 12 + R() * 10, h = 28 + R() * 26; o += `<rect x="${x}" y="${170 - h}" width="${w}" height="${h}" fill="${col(["#a8573f", "#4a6f8a", "#c9a15a", "#5c7a5a"][i % 4])}"/>`; x += w + 3; }
      if (has(/bed/)) o += `<rect x="500" y="290" width="250" height="64" rx="8" fill="${col("#8a6a8f")}"/><rect x="500" y="268" width="76" height="44" rx="16" fill="#f2ede2"/>`;
      if (has(/plant|flower/)) o += `<rect x="716" y="300" width="30" height="40" fill="${col("#a8573f")}"/>` + [0, 1, 2].map(i => `<ellipse cx="${731 + (i - 1) * 16}" cy="${284 - i % 2 * 12}" rx="12" ry="26" fill="${col("#4f7a52")}"/>`).join("");
      const tb = has(/crowd|table|cafe|canteen|lunch|restaurant/) ? 3 : 1;
      for (let i = 0; i < tb; i++) {
        const x = tb === 1 ? 400 : 140 + i * 260 + R() * 30, y = 346 + (i % 2) * 20;
        for (let j = 0; j < 2; j++) o += sitter(x - 42 + j * 84, y - 18, col(suits[(i + j + sd) % 4]), skins[(i * 2 + j + sd) % 4], col("#2a2a30"));
        o += `<rect x="${x - 95}" y="${y - 16}" width="190" height="14" rx="4" fill="${col("#b98a5b")}"/><rect x="${x - 82}" y="${y - 2}" width="8" height="64" fill="${col("#7a5a3c")}"/><rect x="${x + 74}" y="${y - 2}" width="8" height="64" fill="${col("#7a5a3c")}"/>`;
      }
    } else {
      const gy = { village: 332, city: 352, road: 300, forest: 340, desert: 340, coast: 392, mountain: 350 }[env], G = col(GROUND[env]);
      const sx = 520 + R() * 180, sy = time === "day" ? 80 + R() * 50 : night ? 90 + R() * 40 : 215;
      if (night) for (let i = 0; i < 45; i++) o += `<circle cx="${R() * W}" cy="${R() * 230}" r="${.6 + R() * 1.4}" fill="#fff" opacity="${.3 + R() * .6}"/>`;
      o += `<circle cx="${sx}" cy="${sy}" r="78" fill="${T.sun}" opacity=".22"/><circle cx="${sx}" cy="${sy}" r="${night ? 30 : 40}" fill="${T.sun}"/>`;
      for (let i = 0; i < 3; i++) { const x = R() * 700, y = 50 + R() * 120; o += `<g fill="#fff" opacity="${night ? .08 : .4}"><ellipse cx="${x}" cy="${y}" rx="64" ry="14"/><ellipse cx="${x + 30}" cy="${y - 9}" rx="40" ry="14"/></g>`; }
      if (has(/bird/) || (R() > .6 && !night)) for (let i = 0; i < 3; i++) { const x = 100 + R() * 400, y = 80 + R() * 90; o += `<path d="M${x},${y} q6,-7 12,0 q6,-7 12,0" stroke="#3a3540" stroke-width="2" fill="none"/>`; }
      if (env === "mountain") for (const [c, y, n, amp] of [[T.far, 250, 5, 160], [T.mid, 300, 6, 110]]) { let d = `M-20,${H}`; for (let i = 0; i < n; i++) { const x = -20 + i * (W + 40) / n; d += ` L${x},${y - R() * amp} L${x + (W + 40) / n / 2},${y + 10}`; } o += `<path d="${d} L${W + 20},${H}Z" fill="${c}"/>`; }
      else if (env === "desert") o += ridge(R, 290, 45, mix(T.far, "#e8c590", .5), 160) + ridge(R, 325, 35, mix(T.mid, "#d9b27c", .5), 140);
      else if (env === "coast") {
        o += ridge(R, 262, 28, T.far, 200) + `<rect y="262" width="${W}" height="${H - 262}" fill="${mix("#5f93a6", T.near, k + .1)}"/><rect x="${sx - 14}" y="262" width="28" height="140" fill="${T.sun}" opacity=".25"/>`;
        for (let i = 0; i < 12; i++) { const x = R() * W, y = 275 + R() * 110; o += `<path d="M${x},${y} q20,-6 40,0" stroke="#fff" stroke-opacity=".35" stroke-width="2" fill="none"/>`; }
      } else if (env === "city") {
        const sky = (y, c, wc) => { let s = ""; for (let x = -10; x < W;) { const w = 34 + R() * 50, h = 50 + R() * 140; s += `<rect x="${x}" y="${y - h}" width="${w}" height="${h + H}" fill="${c}"/>`; if (wc) for (let wy = y - h + 10; wy < y - 6; wy += 16) for (let wx = x + 6; wx < x + w - 8; wx += 14) if (R() < .35) s += `<rect x="${wx}" y="${wy}" width="6" height="8" fill="${wc}"/>`; x += w + R() * 10; } return s; };
        o += sky(260, T.far) + sky(300, T.mid, lit);
      } else if (env === "road") o += ridge(R, 262, 55, T.far, 150) + ridge(R, 292, 30, T.mid, 120);
      else o += ridge(R, env === "forest" ? 250 : 262, env === "forest" ? 65 : 55, T.far, 130) + ridge(R, 300, 38, T.mid, 110);
      if (env !== "coast") o += `<rect y="${gy}" width="${W}" height="${H - gy}" fill="${G}"/>` + ridge(R, gy + 2, 12, G, 120);
      else o += ridge(R, 395, 14, G, 140);
      if (env === "road") o += `<path d="M350,${gy} L450,${gy} L${W},${H} L0,${H}Z" fill="${col("#7b706a")}"/>` + [0, 1, 2, 3].map(i => `<path d="M${398 + i * 2},${gy + 10 + i * 34} h${4 + i * 3} l${i * 3},16 h-${4 + i * 3}Z" fill="#f1e6c8" opacity=".8"/>`).join("");
      const items = [];
      const nt = env === "forest" ? 9 : env === "mountain" ? 6 : has(/tree|garden|orchard/) ? 4 : (env === "village" || env === "road") ? 2 : 0;
      for (let i = 0; i < nt; i++) { const y = gy + 6 + R() * 44; items.push([y, `${env === "mountain" || has(/pine/) ? pine(30 + R() * 740, y, .7 + R() * .6 + (y - gy) / 90, col("#456b4f")) : tree(30 + R() * 740, y, .7 + R() * .6 + (y - gy) / 90, col("#4f7a52"), col("#6b9a62"))}`]); }
      if (env === "village" || has(/house|hut|cottage|home\b/)) for (let i = 0; i < 3; i++) items.push([gy + 4, house(110 + i * 230 + R() * 60, gy + 4, .85 + R() * .4, col(["#e9d8bd", "#d9a47a", "#c9856a", "#e5c88f"][(i + sd) % 4]), col(["#a8573f", "#6f7f86", "#8b6b4f"][(i + sd) % 3]), lit)]);
      if (has(/tent|camp|shelter/)) for (let i = 0; i < 4; i++) items.push([gy + 10 + (i % 2) * 24, tent(90 + i * 190 + R() * 50, gy + 10 + (i % 2) * 24, .85 + R() * .35, col(["#d9c9a8", "#c9b48a", "#e5dcc5", "#b9a98a"][i]))]);
      if (has(/palm/) || (env === "desert" && R() > .4)) for (let i = 0; i < 2; i++) items.push([gy + 12, palm(60 + R() * 680, gy + 12, .9 + R() * .4, col("#4f7a52"))]);
      if (has(/tower|church|minaret|temple|castle/)) items.push([gy, tower(80 + R() * 600, gy, 1 + R() * .4, col("#cfc3ad"), lit)]);
      if (has(/car|truck|bus|vehicle|cart|taxi/)) items.push([env === "road" ? 400 : gy + 30, env === "road" ? car(380 + R() * 60, 392, 1.5, col(["#4a7c8c", "#c46a4a", "#d9a93f"][sd % 3])) : car(120 + R() * 560, gy + 34, 1, col("#c46a4a"))]);
      if (has(/boat|ship|sail|ferry/) || env === "coast") items.push([300, boat(180 + R() * 400, 318, 1 + R() * .5, col("#c46a4a"))]);
      if (has(/lamp|lantern|streetlight/) || env === "city") for (let i = 0; i < 2; i++) items.push([gy + 14, lamp(160 + i * 460 + R() * 60, gy + 14, 1.15, night || time === "dusk")]);
      if (has(/fire|torch|candle/)) items.push([gy + 40, fire(330 + R() * 200, gy + 40, 1.1)]);
      items.sort((x, y) => x[0] - y[0]); o += items.map(i => i[1]).join("");
      const nf = a.figures != null ? Math.min(3, a.figures | 0) : has(/crowd|people|market/) ? 3 : has(/figure|person|man|woman|girl|boy|walk/) ? 2 : 1;
      for (let i = 0; i < nf; i++) o += fig(120 + i * 240 + R() * 100, H + 8, 1.35 + R() * .5, mix(suits[(i + sd) % 4], T.near, k), accents[(i + sd) % 4], skins[((i + sd) >> 1) % 4]);
    }
    if (wx === "rain") for (let i = 0; i < 70; i++) { const x = R() * W, y = R() * H; o += `<line x1="${x}" y1="${y}" x2="${x - 8}" y2="${y + 22}" stroke="#fff" stroke-opacity=".35" stroke-width="1.5"/>`; }
    if (wx === "snow") for (let i = 0; i < 90; i++) o += `<circle cx="${R() * W}" cy="${R() * H}" r="${1 + R() * 2.5}" fill="#fff" opacity=".7"/>`;
    if (wx === "fog") o += `<defs><linearGradient id="${id}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".6"/></linearGradient></defs><rect y="170" width="${W}" height="280" fill="url(#${id}f)"/>`;
    if (T.tint) o += `<rect width="${W}" height="${H}" fill="${T.tint[0]}" opacity="${T.tint[1]}"/>`;
    return o + `<rect width="${W}" height="${H}" fill="#000" fill-opacity="0" filter="url(#${id}n)"/></svg>`;
  }

  // ---------- portraits ----------
  const SKIN = { light: "#f3cfb0", tan: "#e2ae7e", brown: "#b9794f", dark: "#7c4b33" }, SKINR = { dark: /dark|black|ebony|deep/, brown: /brown|bronze/, light: /light|fair|pale|white/, tan: /tan|olive|medium|wheat|golden/ };
  const HAIRC = { black: "#1f2a30", brown: "#4b3425", grey: "#a9a8a6", white: "#e6e3dc", blond: "#d6b468", red: "#a8482b" }, HAIRR = { white: /white|silver/, grey: /gr[ae]y/, blond: /blond|yellow|golden/, red: /red|ginger|auburn/, brown: /brown|chestnut/, black: /black|dark/ };
  const CLOTH = { teal: "#3f7f8c", blue: "#4a6fa5", red: "#b24a3e", green: "#5c8a5a", yellow: "#d9a93f", pink: "#c77a9a", purple: "#7a5c9a", orange: "#d17a3c", grey: "#7d8588", gray: "#7d8588", black: "#2e3238", white: "#e8e4da", brown: "#8a6a4f" };
  const HSTYLE = { bald: /bald|shaved/, cover: /cover|hijab|veil|turban|headscarf|shawl/, curly: /curl|afro|coil|wav/, bun: /bun|knot|ponytail|pony/, long: /long|braid|plait/, short: /short|crop|buzz/ };
  const EXPR = { smile: /smil|happy|warm|joy|kind|friendly|hope/, sad: /sad|grief|tear|tired|lonely|weary|sorrow/, worried: /worr|anx|nerv|afraid|fear|uneasy|tense|awkward|shy/, angry: /angry|stern|furious|cold|hostile|annoy|bitter/ };
  const MOUTH = { neutral: "M-16,0 Q0,3 16,0", smile: "M-21,-3 Q0,19 21,-3", sad: "M-16,7 Q0,-8 16,7", worried: "M-15,4 Q-7,-3 0,2 T15,4", angry: "M-15,6 Q0,-3 15,6" };

  function portrait(look, o) {
    look = look || {}; o = o || {};
    const id = "p" + uid++, L = {}; for (const k in look) L[k] = low(look[k]);
    const skin = SKIN[pick(SKINR, L.skin, "tan")], dk = mix(skin, "#000000", .14);
    const old = /old|elder|aged|senior/.test(L.age);
    let hcName = pick(HAIRR, L.hair_color, old ? "grey" : "black"); const hc = HAIRC[hcName];
    const style = pick(HSTYLE, L.hair, /^f|wom|girl|fem/.test(L.gender) ? "long" : "short");
    const ex = pick(EXPR, L.expression, "neutral"), acc = L.accessory || "";
    const cw = L.clothing || "", ck = Object.keys(CLOTH).find(c => cw.includes(c));
    const cloth = /^#[0-9a-f]{6}$/.test(cw) ? cw : CLOTH[ck] || Object.values(CLOTH)[hash(JSON.stringify(look)) % 13];
    const scarfC = mix(cloth, "#ffffff", .25), d = ex === "angry" ? 8 : /sad|worried/.test(ex) ? -8 : 0;
    let s = `<svg viewBox="0 0 360 420" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="${id}c"><ellipse cx="180" cy="190" rx="62" ry="76"/></clipPath><linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${mix(cloth, "#f4efe5", .8)}"/><stop offset="1" stop-color="${mix(cloth, "#f4efe5", .55)}"/></linearGradient></defs>`;
    if (o.bg) s += `<rect width="360" height="420" rx="28" fill="url(#${id}b)"/><circle cx="180" cy="210" r="150" fill="${mix(cloth, "#f4efe5", .4)}" opacity=".35"/>`;
    if (style === "long") s += `<path d="M112,170 C98,84 262,84 248,170 L264,340 L96,340Z" fill="${hc}"/>`;
    if (style === "curly") s += [[180, 118, 52], [130, 150, 40], [230, 150, 40], [116, 202, 34], [244, 202, 34], [150, 96, 40], [210, 96, 40], [180, 84, 44]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="${hc}"/>`).join("");
    if (style === "bun") s += `<circle cx="180" cy="84" r="25" fill="${hc}"/>`;
    if (style === "cover") s += `<path d="M108,200 C86,106 140,76 180,76 C220,76 274,106 252,200 C254,264 232,306 180,306 C128,306 106,264 108,200Z" fill="${scarfC}"/>`;
    s += `<rect x="158" y="248" width="44" height="90" rx="18" fill="${dk}"/><path d="M24,420 C30,350 96,326 180,326 C264,326 330,350 336,420Z" fill="${cloth}"/><path d="M180,326 C264,326 330,350 336,420 L180,420Z" fill="#000" opacity=".12"/><path d="M148,331 L180,374 L212,331Z" fill="${dk}"/>`;
    s += `<circle cx="118" cy="198" r="11" fill="${dk}"/><circle cx="242" cy="198" r="11" fill="${dk}"/><ellipse cx="180" cy="190" rx="62" ry="76" fill="${skin}"/><ellipse cx="216" cy="196" rx="44" ry="84" fill="${dk}" opacity=".18" clip-path="url(#${id}c)"/>`;
    s += `<circle cx="141" cy="224" r="12" fill="#e07a6a" opacity=".16"/><circle cx="219" cy="224" r="12" fill="#e07a6a" opacity=".16"/>`;
    if (old) s += `<path d="M146,150 Q180,142 214,150 M136,184 l-8,-4 M136,191 l-9,3 M224,184 l8,-4 M224,191 l9,3 M146,228 q-5,14 6,24 M214,228 q5,14 -6,24" stroke="${dk}" stroke-width="2" fill="none" opacity=".6"/>`;
    for (const x of [152, 208]) s += `<ellipse cx="${x}" cy="189" rx="11" ry="${ex === "smile" ? 5 : 7}" fill="#fbf8f2"/><circle cx="${x + (ex === "worried" ? -2 : 0)}" cy="190" r="5" fill="#2a2320"/><path d="M${x - 12},189 Q${x},180 ${x + 12},189" stroke="#2a2320" stroke-width="2.5" fill="none"/>`;
    s += `<path d="M134,${168} L168,${168 + d}" stroke="${hc}" stroke-width="5" stroke-linecap="round"/><path d="M192,${168 + d} L226,168" stroke="${hc}" stroke-width="5" stroke-linecap="round"/>`;
    s += `<path d="M180,196 Q171,218 180,225 Q189,227 192,222" stroke="${mix(dk, "#000000", .15)}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
    if (/beard|stubble|mustache/.test(acc)) s += `<path d="M126,226 C128,296 232,296 234,226 C216,262 144,262 126,226Z" fill="${hc}"/>`;
    s += `<g transform="translate(180,246)"><path d="${MOUTH[ex]}" stroke="#7a3b32" stroke-width="3.5" fill="none" stroke-linecap="round"/></g>`;
    if (style === "short" || style === "bun" || style === "long") s += `<path d="M118,178 C106,106 150,92 182,92 C220,92 256,108 242,178 C232,146 206,130 180,130 C156,130 130,146 118,178Z" fill="${hc}"/>`;
    if (style === "curly") s += `<path d="M122,164 C130,126 230,126 238,164 C216,146 144,146 122,164Z" fill="${hc}"/>`;
    if (style === "cover") s += `<path d="M116,170 C124,106 236,106 244,170 C222,136 138,136 116,170Z" fill="${scarfC}"/>`;
    if (/glass|spectacle/.test(acc)) s += `<g stroke="#2a2320" stroke-width="3" fill="#fff" fill-opacity=".12"><circle cx="152" cy="189" r="19"/><circle cx="208" cy="189" r="19"/><path d="M171,188 h18" fill="none"/></g>`;
    if (/hat|cap/.test(acc)) s += `<path d="M112,150 C116,78 244,78 248,150Z" fill="${mix(cloth, "#000000", .3)}"/><rect x="96" y="146" width="168" height="12" rx="6" fill="${mix(cloth, "#000000", .45)}"/>`;
    if (/scarf|shawl|wrap/.test(acc) || style === "cover") s += `<path d="M112,334 C134,296 226,296 248,334 C240,376 120,376 112,334Z" fill="${scarfC}"/><path d="M146,322 Q180,356 214,322" stroke="${mix(scarfC, "#000000", .3)}" stroke-width="4" fill="none"/>`;
    return s + "</svg>";
  }

  // ---------- journey map ----------
  function journey(nodes) {
    const n = nodes.length, R = rng(hash(nodes.map(x => x.label).join("|"))), Wd = 800, Hd = 270;
    const pts = nodes.map((_, i) => [60 + i * (Wd - 120) / Math.max(1, n - 1), 135 + Math.sin(i * 1.4) * 55 + (R() - .5) * 24]);
    let d = `M${pts[0][0]},${pts[0][1]}`; for (let i = 1; i < n; i++) { const mx = (pts[i - 1][0] + pts[i][0]) / 2; d += ` C${mx},${pts[i - 1][1]} ${mx},${pts[i][1]} ${pts[i][0]},${pts[i][1]}`; }
    const rd = (y, a, c) => { const p = []; for (let x = -60; x <= Wd + 60; x += 100) p.push([x, y - R() * a]); let q = `M-60,${Hd}L-60,${p[0][1]}`; for (let i = 1; i < p.length - 1; i++) q += `Q${p[i][0]},${p[i][1]} ${(p[i][0] + p[i + 1][0]) / 2},${(p[i][1] + p[i + 1][1]) / 2}`; return `<path d="${q}L${Wd + 60},${Hd}Z" fill="${c}"/>`; };
    let s = `<svg viewBox="0 0 ${Wd} ${Hd}" xmlns="http://www.w3.org/2000/svg"><rect width="${Wd}" height="${Hd}" fill="#e7e2d2"/>${rd(120, 50, "#ddd8c4")}${rd(190, 40, "#d3cdb6")}${rd(250, 30, "#c9c3aa")}<path d="M-10,${60 + R() * 40} C200,${R() * 80} 500,${120 + R() * 60} 820,${70 + R() * 40}" stroke="#b9cfd0" stroke-width="12" fill="none" opacity=".7"/><path d="${d}" stroke="#6b6458" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round" fill="none"/>`;
    nodes.forEach((nd, i) => { const [x, y] = pts[i], l = String(nd.label || ""); s += `<circle cx="${x}" cy="${y}" r="14" fill="${nd.canon ? "#2c4a52" : "#d1703a"}" stroke="#f4efe5" stroke-width="3"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="13" font-weight="700" fill="#fff">${i + 1}</text><text x="${x}" y="${y + (i % 2 ? 36 : -24)}" text-anchor="middle" font-family="system-ui,sans-serif" font-size="12" fill="#3a352e">${esc(l.length > 24 ? l.slice(0, 23) + "…" : l)}</text>`; });
    return s + "</svg>";
  }

  return { scene, portrait, journey, hash };
})();
if (typeof module !== "undefined") module.exports = ART;
