// ===== ENGINE =====
const app = document.getElementById("app");
const played = {}; // charId -> ending scene id

function screen(html, color) {
  const ld = document.getElementById("ld"); if (ld) { ld.classList.add("out"); setTimeout(() => ld.remove(), 500); }
  document.body.classList.remove("wide");
  app.style.setProperty("--c", color || "#e8b86b");
  app.innerHTML = '<div class="fade">' + html + "</div>";
  window.scrollTo(0, 0);
}

function title() {
  screen(`${stage(ART.scene({ env: "mountain", time: "dusk", props: ["house", "tree"], figures: 1 }, "title", ""), "")}<div class="eyebrow">An interactive perspective</div>
    <h1>${STORY.title}</h1>
    <p class="sub">${STORY.tagline}</p>
    <p class="sub">Live this story through two women's eyes. Your choices change how they endure, and what each never finds out.</p><p class="hint">${STORY.note}</p>
    <div class="row"><button class="primary" id="go">Play the story</button><button class="primary alt" id="bk">Live a book</button><button class="primary alt" id="rt">Build a routine</button></div>`);
  document.getElementById("go").onclick = castMenu;
  document.getElementById("bk").onclick = () => bookMenu();
  document.getElementById("rt").onclick = () => routineDash();
}

function castMenu() {
  const n = Object.keys(played).length;
  const cards = STORY.cast.map(c => `
    <button class="card" data-id="${c.id}" style="--c:${c.color}">
      ${played[c.id] ? '<span class="done">LIVED ✓</span>' : ""}
      <span class="thumb">${ART.portrait(c.look, { bg: true })}</span><b>${c.name}</b><small>${c.role}</small>
    </button>`).join("");
  screen(`<div class="eyebrow">Choose whose eyes to open</div>
    <h2>${n === 0 ? "Who will you be first?" : n < STORY.cast.length ? "Step into another life" : "You've lived both."}</h2>
    <div class="cast">${cards}</div>
    ${n ? `<button class="primary" id="ref">${n < STORY.cast.length ? "See the reflection so far" : "See the full picture"}</button>` : ""}`);
  app.querySelectorAll(".card").forEach(b => b.onclick = () => { const c = STORY.cast.find(c => c.id === b.dataset.id); introCard({ eyebrow: "Your life begins", name: c.name, role: c.role, text: c.intro, look: c.look, color: c.color }, () => play(c.id, c.start)); });
  const r = document.getElementById("ref"); if (r) r.onclick = reflect;
}

const EXT = new Set(["mOut", "mSafe"]);
function play(cid, sid) {
  const c = STORY.cast.find(x => x.id === cid), s = c.scenes[sid], out = EXT.has(sid), t = s.end ? "dusk" : "day";
  if (s.explore) return explore(c, s);
  const art = s.art || (out ? { env: "village", time: t, props: ["tree", "house", "lamp"], figures: 1 } : { env: "interior", time: t, props: ["crowd", "table", "window", "lamp"] });
  const base = { eyebrow: s.end ? `${c.name} · ending` : c.diary ? `${c.name}'s diary` : `You are ${c.name}`, art, seed: sid, time: s.time || "", mood: s.end ? "warm" : (s.mood || "calm"), hud: c.name };
  if (s.end) { played[cid] = sid; return showScene({ ...base, title: s.title, text: s.text, end: true, endLabel: "Choose another life" }, c.color, castMenu); }
  showScene({ ...base, text: s.text, thought: s.thought, choices: s.choices.map(x => x[0]) }, c.color, i => play(cid, s.choices[i][1]));
}

function reflect() {
  const cards = STORY.cast.map(c => {
    const e = played[c.id];
    if (!e) return `<div class="card locked" style="--c:${c.color}"><b>${c.name}</b><small>Not yet lived. Their side is still hidden.</small></div>`;
    const end = c.scenes[e];
    return `<div class="card" style="--c:${c.color}"><b>${c.name}</b><small>Ended with “${end.title}”</small>
      <p><span class="lbl">What they believed</span><br>${c.believed}</p>
      <p><span class="lbl">What was true</span><br>${c.truth}</p></div>`;
  }).join("");
  const all = Object.keys(played).length === STORY.cast.length;
  screen(`<div class="eyebrow">Reflection</div><h2>Two women, one house</h2>
    <div class="cmp">${cards}</div>
    ${all ? `<p class="final">${STORY.finale}</p>` : '<p class="sub">Live the remaining perspectives to complete the picture.</p>'}
    <button class="primary" id="back">${all ? "Replay a perspective" : "Back"}</button>`);
  document.getElementById("back").onclick = castMenu;
}

title();
