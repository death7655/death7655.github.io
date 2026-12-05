// stage.js — shared "visual novel" layouts used by the demo and by book mode
function stage(bg, over, hud) {
  return `<div class="stage"><div class="bg" id="pic">${bg}</div>${hud ? `<div class="hud">${hud}</div>` : ""}${over}</div>`;
}

function introCard(o, next) {
  screen(`<div class="intro"><div class="ipor">${ART.portrait(o.look, { bg: true })}</div>
    <div class="itext"><div class="eyebrow">${esc(o.eyebrow || "")}</div><h2><i>${esc(o.name)}</i></h2>
    <div class="time">${esc(o.role)}</div><p class="text" style="min-height:0;cursor:default">${esc(o.text)}</p>
    <button class="primary" id="bg">Continue →</button></div></div>`, o.color);
  $("bg").onclick = next;
}

// s: {eyebrow,time,text,thought,choices[],art,seed,speaker{name,role,line,look},mood,img,hud,end,title,endLabel}
function showScene(s, color, cb) {
  const none = typeof S !== "undefined" && S.img === "none";
  const spk = s.speaker && s.speaker.line ? s.speaker : null;
  const bg = none ? "" : (s.art && s.art.kind ? COMMUTE.scene(s.art) : ART.scene(s.art, s.seed || s.time, s.imgText || ""));
  const over = spk
    ? `${none ? "" : `<div class="por">${ART.portrait(spk.look, {})}</div>`}<div class="bubble"><b>${esc(spk.name)}${spk.role ? `<i> · ${esc(spk.role)}</i>` : ""}</b><span id="txt"></span></div>`
    : `<div class="panel${/diary/i.test(s.eyebrow || "") ? " dia" : ""}"><div class="time">${esc(s.time)}</div>${s.title ? `<h3>${esc(s.title)}</h3>` : ""}<p class="text" id="txt"></p>${s.end ? `<button class="primary" id="nx">${esc(s.endLabel || "Continue")}</button>` : ""}</div>`;
  screen(`<div class="eyebrow">${esc(s.eyebrow)}</div>${stage(bg, over, esc(s.hud || ""))}
    ${spk ? `<p class="cap">${esc(s.text)}</p>` : ""}
    ${s.end ? "" : `<p class="thought" id="th">“${esc(s.thought)}”</p><div class="choices" id="ch">${s.choices.map((x, i) => `<button data-i="${i}">${esc(x)}</button>`).join("")}</div>`}`, color);
  if (typeof setMood === "function") { setMood(s.mood); paint(s.img); }
  const txt = $("txt"), text = String(spk ? spk.line : s.text || ""); let fin = false, i = 0, tm;
  const done = () => { if (fin) return; if (!txt.isConnected) { clearInterval(tm); return; } fin = true; txt.classList.remove("wr"); clearInterval(tm); txt.textContent = text; if (s.end) return; $("th").style.opacity = 1; setTimeout(() => { const c = $("ch"); if (c) c.classList.add("show"); }, 500); };
  const stg = app.querySelector(".stage"); if (stg && !none) fx(stg, s);
  txt.classList.add("wr"); tm = setInterval(() => { txt.textContent = text.slice(0, ++i); if (i >= text.length) done(); }, 16);
  app.querySelector(".bubble,.panel").onclick = done;
  if (s.end) $("nx").onclick = () => cb();
  else app.querySelectorAll(".choices button").forEach(b => b.onclick = () => cb(+b.dataset.i));
}

// Per-scene animation layer: weather, time of day, props and mood each add their own motion.
function fx(st, s) {
  const a = s.art || {}, w = a.weather, t = a.time, m = s.mood || "calm", pr = a.props || [];
  const n = (k, f) => Array.from({ length: k }, (_, i) => f(i)).join("");
  let h = "";
  if (w === "rain") h += n(60, i => `<i class="rd" style="left:${i * 17 % 100}%;animation-delay:-${(i * .13 % 1).toFixed(2)}s;animation-duration:${(.5 + i % 4 * .15).toFixed(2)}s"></i>`);
  if (w === "snow") h += n(45, i => `<i class="sn" style="left:${i * 23 % 100}%;animation-delay:-${i % 9}s;animation-duration:${6 + i % 5 * 2}s;width:${3 + i % 3 * 2}px;height:${3 + i % 3 * 2}px"></i>`);
  if (w === "fog") h += n(3, i => `<i class="fg" style="top:${30 + i * 18}%;animation-duration:${30 + i * 14}s;animation-delay:-${i * 9}s"></i>`);
  if (t === "night" || t === "dusk" || m === "joy") h += n(16, i => `<i class="mt" style="left:${i * 31 % 100}%;top:${i * 47 % 90}%;animation-delay:-${i % 7}s;animation-duration:${6 + i % 5 * 2}s"></i>`);
  if (pr.includes("fire") || pr.includes("lamp")) h += n(12, i => `<i class="em" style="left:${40 + i * 7 % 20}%;animation-delay:-${(i * .5).toFixed(1)}s"></i>`);
  if (t === "day" || t === "dawn") h += n(10, i => `<i class="lv" style="top:${i * 11 % 70}%;animation-delay:-${i * 2}s;animation-duration:${14 + i % 4 * 5}s"></i>`);
  st.insertAdjacentHTML("beforeend", `<div class="fx m-${esc(m)}">${h}</div>`);
}
