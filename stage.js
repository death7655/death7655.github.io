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
    : `<div class="panel"><div class="time">${esc(s.time)}</div>${s.title ? `<h3>${esc(s.title)}</h3>` : ""}<p class="text" id="txt"></p>${s.end ? `<button class="primary" id="nx">${esc(s.endLabel || "Continue")}</button>` : ""}</div>`;
  screen(`<div class="eyebrow">${esc(s.eyebrow)}</div>${stage(bg, over, esc(s.hud || ""))}
    ${spk ? `<p class="cap">${esc(s.text)}</p>` : ""}
    ${s.end ? "" : `<p class="thought" id="th">“${esc(s.thought)}”</p><div class="choices" id="ch">${s.choices.map((x, i) => `<button data-i="${i}">${esc(x)}</button>`).join("")}</div>`}`, color);
  if (typeof setMood === "function") { setMood(s.mood); paint(s.img); }
  const txt = $("txt"), text = String(spk ? spk.line : s.text || ""); let fin = false, i = 0, tm;
  const done = () => { if (fin) return; if (!txt.isConnected) { clearInterval(tm); return; } fin = true; clearInterval(tm); txt.textContent = text; if (s.end) return; $("th").style.opacity = 1; setTimeout(() => { const c = $("ch"); if (c) c.classList.add("show"); }, 500); };
  tm = setInterval(() => { txt.textContent = text.slice(0, ++i); if (i >= text.length) done(); }, 16);
  app.querySelector(".bubble,.panel").onclick = done;
  if (s.end) $("nx").onclick = () => cb();
  else app.querySelectorAll(".choices button").forEach(b => b.onclick = () => cb(+b.dataset.i));
}
