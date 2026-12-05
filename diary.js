// diary.js — explorable "ordinary day" on Mariam's hillside. Tap things; each tap spends one moment of the day and writes a diary line.
const DIARY_E = {
  stream: ["The stream is cold enough to wake my teeth. I kneel and the water talks over the stones the way it did yesterday, the way it always does. It never asks where I come from.", "The stream sounds slower in the afternoon. I let it carry the warmth out of my fingers. With my eyes shut, it is the only voice in the world that is not Nana's."],
  clay: ["The bank is soft clay. I press a small bowl, then a goat, then something meant to be a man in a long coat. He has Jalil's shoulders. I flatten him and start again.", "I set my figures in a row on the warm stone: goat, bowl, the coat man. They will crack by tomorrow and I will make them again. Making is the one thing I never need permission for."],
  stones: ["I skip a flat stone. One, two, three, four, and it sinks. Four is my best. I pick a smoother one, because the stream always gives you another.", "I stack stones into a small tower and the wind knocks it down. I do not mind. Building was the better part."],
  tree: ["The poplar by the hut is talking. The breeze moves through every leaf and it sounds like rain that never lands. I lean back against it and the bark is warm where the sun has been.", "The wind comes down from the hill smelling of dust and wild thyme. The poplar bends and straightens, bends and straightens. I count thirty before I notice I am smiling."],
  hut: ["Nana is at the fire with her back to me. She says the bread will not make itself and the harami should help. She says it without looking, the way you mention the weather.", "Nana stirs the pot and tells me again that a woman's only skill is tahamul, to endure. I nod because I always nod. The smoke leaves through the hole in the roof and I wish I could follow it."],
  path: ["The path climbs to the ridge, then falls away to Herat. I stand where it bends and shade my eyes. Nothing. Friday is still days off and I have already started listening for his car.", "The light goes long on the path, and a dust cloud far off makes my heart jump. It is only goats. I feel foolish, and sad all the same."]
};
const DSLOT = ["Morning", "Late morning", "Afternoon", "Dusk"], DSKY = [["#a7c7d9", "#f3e3c3"], ["#86bddb", "#e9f2ee"], ["#8fb0c9", "#f6dcae"], ["#5b4a7d", "#f0a56a"]];
let dayAC = null, dayG = null;
function dayAudio(on) {
  try {
    if (!on) { if (dayAC) { dayAC.close(); dayAC = null; } return; }
    if (typeof S !== "undefined" && S.sound === false) return;
    if (dayAC) return; dayAC = new (window.AudioContext || window.webkitAudioContext)();
    const A = dayAC, buf = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const mk = (type, f, q, g0) => { const s = A.createBufferSource(); s.buffer = buf; s.loop = true; const fl = A.createBiquadFilter(); fl.type = type; fl.frequency.value = f; fl.Q.value = q; const g = A.createGain(); g.gain.value = g0; s.connect(fl); fl.connect(g); g.connect(A.destination); s.start(); return g; };
    dayG = { stream: mk("bandpass", 1400, .7, .05), wind: mk("lowpass", 420, .5, .05) };
    const lfo = A.createOscillator(), lg = A.createGain(); lfo.frequency.value = .15; lg.gain.value = .03; lfo.connect(lg); lg.connect(dayG.wind.gain); lfo.start();
  } catch (e) {}
}
const dayBoost = k => { try { if (!dayG) return; const g = dayG[k].gain, t = dayAC.currentTime; g.cancelScheduledValues(t); g.setTargetAtTime(.3, t, .2); g.setTargetAtTime(.05, t + 3, 1); } catch (e) {} };
function daySVG(slot) {
  const sk = DSKY[slot], ev = slot === 3;
  const hot = (k, label, hl, body) => `<g class="hot" data-k="${k}" tabindex="0" role="button" aria-label="${label}"><title>${label}</title><ellipse class="hl" cx="${hl[0]}" cy="${hl[1]}" rx="${hl[2]}" ry="${hl[3]}"/>${body}</g>`;
  return `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="dsk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sk[0]}"/><stop offset="1" stop-color="${sk[1]}"/></linearGradient></defs><rect width="800" height="450" fill="url(#dsk)"/>
  <circle cx="${[130, 380, 640, 700][slot]}" cy="${[110, 60, 90, 250][slot]}" r="34" fill="${ev ? "#ffd7a0" : "#fff4cf"}"/>
  <path d="M0,300 Q150,200 320,260 T620,230 T800,260 V450 H0Z" fill="#9aa88f"/><path d="M0,340 Q200,280 420,320 T800,300 V450 H0Z" fill="#8a9a73"/><path d="M0,380 H800 V450 H0Z" fill="#7f8f62"/>
  ${hot("path", "The path to Herat", [610, 250, 120, 40], `<path d="M250,350 Q420,300 520,270 T700,225" stroke="#d6c39a" stroke-width="16" fill="none" stroke-linecap="round"/><rect x="480" y="200" width="240" height="90" fill="#fff" opacity="0"/>`)}
  ${hot("hut", "The kolba, where Nana is", [160, 300, 130, 80], `<path d="M60,345 L60,285 Q150,215 250,285 L250,345Z" fill="#b08a62"/><path d="M60,288 Q150,210 250,288" stroke="#7a5a3c" stroke-width="8" fill="none"/><rect x="132" y="296" width="48" height="49" rx="22" fill="#2b2118"/><path class="steam" d="M200,230 q-10,-20 0,-40 q10,-20 0,-40" stroke="#fff" stroke-width="5" fill="none" opacity=".6"/><path class="steam" style="animation-delay:.8s" d="M215,230 q-10,-20 0,-40" stroke="#fff" stroke-width="4" fill="none" opacity=".5"/>`)}
  ${hot("tree", "The poplar tree in the breeze", [300, 220, 60, 150], `<rect x="294" y="190" width="12" height="160" fill="#6b4a30"/><g class="sway"><ellipse cx="300" cy="170" rx="46" ry="100" fill="#5f8a55"/><ellipse cx="282" cy="200" rx="26" ry="60" fill="#79a064" opacity=".7"/></g>`)}
  ${hot("clay", "Soft clay on the bank", [545, 352, 70, 34], `<ellipse cx="545" cy="358" rx="62" ry="20" fill="#a9724c"/><ellipse cx="520" cy="348" rx="10" ry="7" fill="#c0875c"/><path d="M548,352 q10,-14 20,0Z" fill="#c0875c"/><rect x="574" y="338" width="8" height="16" rx="3" fill="#c0875c"/>`)}
  ${hot("stones", "Flat stones to skip", [400, 372, 60, 22], `<ellipse cx="380" cy="374" rx="16" ry="7" fill="#8e8e88"/><ellipse cx="408" cy="378" rx="12" ry="5" fill="#a5a59d"/><ellipse cx="430" cy="372" rx="9" ry="4" fill="#8e8e88"/>`)}
  ${hot("stream", "The stream", [400, 410, 420, 28], `<path d="M0,396 Q200,420 400,404 T800,414 V446 Q600,430 400,444 T0,436Z" fill="${ev ? "#6d6aa0" : "#6fb1cc"}"/><path class="flick" d="M80,418 q30,-6 60,0 M300,422 q30,-6 60,0 M560,426 q30,-6 60,0" stroke="#fff" stroke-width="2.5" fill="none" opacity=".7"/>`)}
  ${ev ? `<rect width="800" height="450" fill="#e8803c" opacity=".12"/>` : ""}</svg>`;
}
function explore(c, s) {
  const MAX = 4; let slot = 0, used = 0;
  screen(`<div class="eyebrow">${esc(c.name)}'s diary</div><div class="stage" id="dstage"><div class="bg" id="dsc"></div><div class="hud" id="dhud"></div></div>
    <p class="hint" id="dh">Tap things on the hillside: the stream, the tree, the clay, the hut, the path. Each one takes a part of the day.</p>
    <div class="page" id="pg"><p class="dh">Outside Herat</p><p>Thursday, I think. The breeze comes under the door before the light does, smelling of dust and wild thyme. Nana is still asleep and the stream is already talking. The hillside is mine until she calls.</p></div>
    <button class="primary" id="dc" style="display:none">Go on</button>`, c.color);
  const draw = () => { $("dsc").innerHTML = daySVG(slot); $("dhud").textContent = `${DSLOT[slot]} · ${MAX - used} left`; };
  const act = k => {
    if (used >= MAX) return; dayAudio(true); if (k === "stream" || k === "stones" || k === "clay") dayBoost("stream"); if (k === "tree" || k === "path") dayBoost("wind");
    const pg = $("pg"); pg.insertAdjacentHTML("beforeend", `<p class="dh">${DSLOT[slot]}</p><p class="new">${esc(DIARY_E[k][slot < 2 ? 0 : 1])}</p>`);
    used++; slot = Math.min(used, 3);
    if (used >= MAX) { pg.insertAdjacentHTML("beforeend", `<p class="dh">Dusk</p><p class="new">Nana calls me in. The first star is out over the ridge. The stream is still talking somewhere in the dark, and I fall asleep to it.</p>`); $("dc").style.display = ""; $("dh").style.display = "none"; }
    draw(); pg.lastElementChild.scrollIntoView && pg.lastElementChild.scrollIntoView({ block: "nearest", behavior: "smooth" });
  };
  $("dsc").addEventListener("click", e => { const h = e.target.closest(".hot"); if (h) act(h.dataset.k); });
  $("dsc").addEventListener("keydown", e => { const h = e.target.closest(".hot"); if (h && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); act(h.dataset.k); } });
  $("dc").onclick = () => { dayAudio(false); play(c.id, s.next); };
  draw();
}
