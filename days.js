// days.js — full-screen "days" game. Each day: animated SVG scene, tappable things, a diary page, its own sound. Jump between days from the map.
const SKY = { m: ["#a7c7d9", "#f3e3c3"], l: ["#86bddb", "#e9f2ee"], a: ["#8fb0c9", "#f6dcae"], d: ["#5b4a7d", "#f0a56a"], n: ["#0f1330", "#3a3d6e"] };
const DAYS = {
  mariam: [
    { id: "m1", t: "Thursday, outside Herat", yr: "1974", env: "hill", snd: ["stream", "wind"], sky: "mlad", open: "Thursday, I think. The breeze comes under the door before the light does. Nana is asleep and the stream is already talking. The hillside is mine until she calls.", close: "Nana calls me in. The first star is over the ridge, and I fall asleep to the stream.",
      hot: [["stream", "The stream", 400, 400, "The stream is cold enough to wake my teeth. It never asks where I come from."], ["tree", "The poplar", 300, 240, "The poplar sounds like rain that never lands. The bark is warm where the sun has been."], ["clay", "The clay bank", 560, 360, "I press a goat, a bowl, a man in a long coat. He has Jalil's shoulders. I flatten him and start again."], ["hut", "The kolba", 150, 300, "Nana says a woman's only skill is tahamul, to endure. I nod because I always nod."], ["path", "The path to Herat", 620, 250, "Friday is days off and I am already listening for his car. It is only goats."]] },
    { id: "m2", t: "Herat, the night of my birthday", yr: "1974", env: "city", snd: ["crowd", "wind"], sky: "dnn", open: "I turned fifteen on the road. Herat is louder than any story Jalil ever told me.", close: "I sleep on the pavement, my eyes on one lit window that never opens.",
      hot: [["gate", "Jalil's gate", 400, 300, "The driver will not open it. I say my name through the iron and nobody answers."], ["lamp", "A street lamp", 130, 230, "Moths circle it as if it were the cinema screen I came for."], ["win", "The lit window", 650, 140, "Someone moves behind the curtain. I stand very still, as if stillness could be seen."], ["road", "The road home", 250, 400, "I will walk back at first light. Nana will not say I told you so. That will be worse."]] },
    { id: "m3", t: "Kabul, the first winter", yr: "1974", env: "room", snd: ["fire", "wind"], sky: "nnnn", open: "A house of rules. He hands me a burqa and says a woman's face is for her husband.", close: "I lie awake counting the cracks in the ceiling. Nana was right about one thing: I can endure.",
      hot: [["stove", "The stove", 150, 330, "I cook the rice three times until not one pebble could be found in it, or blamed on me."], ["win", "The window", 640, 170, "Snow on the wall of the yard. Beyond it, a city I am not allowed to see."], ["table", "The table", 400, 360, "His plate first, always. I eat after, standing, and call that being polite."], ["cloth", "The folded burqa", 270, 270, "It smells of someone else's fear. I fold it again, smaller."]] },
    { id: "m4", t: "The day Laila woke", yr: "1992", env: "room", snd: ["rain", "fire"], sky: "ndnn", open: "Rockets, and a girl of fourteen carried in with dust in her hair. Rasheed says she will be his second wife.", close: "I bring her water and say nothing. It is the first kindness I have given anyone in this house.",
      hot: [["bed", "The girl on the cot", 420, 340, "She breathes like a bird caught in a hand. I do not want to like her."], ["win", "The window", 650, 170, "The sky over Kabul is orange. Every night it is a different street."], ["cup", "A cup of water", 220, 330, "My hands know how to carry it without spilling. They have had practice."], ["door", "The door", 100, 270, "His boots in the hall. I know the sound of his coming the way I know my own name."]] }
  ],
  laila: [
    { id: "l1", t: "The street with Tariq", yr: "1987", env: "city", snd: ["crowd", "wind"], sky: "mlad", open: "Babi says the world is bigger than any marriage. Mammy sits in the dark mourning my brothers. Outside there is Tariq.", close: "We watch the lamps come on. I am not afraid, because he is next to me.",
      hot: [["tree", "The mulberry tree", 130, 260, "We climb it and look over the wall. Everything is smaller from up there, even the war."], ["lamp", "The street lamp", 640, 230, "Tariq says it hums at night. I think he makes things up so I will laugh."], ["kite", "Tariq's kite", 330, 120, "It tugs at the string like something alive. He lets me hold it a moment."], ["book", "Babi's books", 400, 380, "Babi reads the poets aloud. I want to be somebody, and he says I already am."]] },
    { id: "l2", t: "The goodbye", yr: "1992", env: "city", snd: ["wind", "crowd"], sky: "dnna", open: "The fighting has reached our street. Tariq's family are leaving for Pakistan.", close: "I said nothing. I will go over what I should have said for the rest of my life.",
      hot: [["door", "Tariq's door", 180, 280, "Boxes on the step. The house already looks like nobody's."], ["truck", "The truck", 540, 330, "The engine is running. Every second of it is rude."], ["hand", "His hand", 400, 400, "He holds out his hand and I do not know what to do with mine."], ["lamp", "The lamp", 680, 220, "It flickers once. I tell myself that is a sign."]] },
    { id: "l3", t: "Walking to the orphanage", yr: "1998", env: "road", snd: ["wind", "crowd"], sky: "mlaa", open: "Aziza is behind the gate, and Mariam and I walk to her every week. It is the only freedom we have.", close: "We hold hands the whole way home. Neither of us says it, but I would not have walked it alone.",
      hot: [["fence", "The orphanage fence", 600, 300, "Aziza's fingers through the wire. She has her father's laugh, and I try not to think of it."], ["road", "The long road", 400, 400, "Mariam walks half a step behind me out of habit. I slow down until she is beside me."], ["wall", "The painted-over wall", 150, 250, "The Taliban whitewashed a mural of flowers. Through the paint, the stems show."], ["bird", "A sparrow", 400, 130, "Mariam says the sparrow does not know it is illegal to sing."]] },
    { id: "l4", t: "The garden in Murree", yr: "2002", env: "hill", snd: ["wind", "stream"], sky: "mlad", open: "Years later, a small hill town with Tariq and the children. The air is thin and kind.", close: "I say her name aloud before bed so it does not disappear.",
      hot: [["tree", "The apple tree", 280, 240, "I planted it for Mariam. It does not know it is a memorial. It only grows."], ["stream", "The garden stream", 400, 410, "It sounds like another stream, on another hillside, that I never saw."], ["hut", "The house", 150, 300, "Tariq's leg by the door, the children's shoes in a row. I count them twice."], ["path", "The road to Kabul", 620, 250, "Some day we go back. Some day is a word I am learning to trust."]] }
  ]
};
let G = null;
const GA = () => (G.ac = G.ac || new (window.AudioContext || window.webkitAudioContext)());
const SOUND = { stream: ["bandpass", 1400, .7, .05], wind: ["lowpass", 420, .5, .05], crowd: ["bandpass", 600, .4, .03], fire: ["lowpass", 900, 1.5, .04], rain: ["highpass", 3000, .5, .04] };
function gSound(day) {
  try {
    if (G.nodes) G.nodes.forEach(n => { try { n.stop(); } catch (e) {} });
    if (typeof S !== "undefined" && S.sound === false) return;
    const A = GA(), buf = A.createBuffer(1, A.sampleRate * 2, A.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    G.nodes = []; G.g = {};
    day.snd.forEach(k => { const [ty, f, q, v] = SOUND[k], s = A.createBufferSource(), fl = A.createBiquadFilter(), g = A.createGain(); s.buffer = buf; s.loop = true; fl.type = ty; fl.frequency.value = f; fl.Q.value = q; g.gain.value = v; s.connect(fl); fl.connect(g); g.connect(A.destination); s.start(); G.nodes.push(s); G.g[k] = g; });
  } catch (e) {}
}
const gBoost = () => { try { Object.values(G.g).forEach(g => { const t = G.ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(.22, t, .2); g.gain.setTargetAtTime(.05, t + 2.5, 1); }); } catch (e) {} };
function gArt(day) {
  const sk = SKY[day.sky[0]], night = day.sky[0] === "n", E = day.env;
  const stars = Array.from({ length: 26 }, (_, i) => `<circle class="tw" style="animation-delay:${i * .3}s" cx="${(i * 97) % 800}" cy="${(i * 53) % 190 + 10}" r="${1 + i % 3 * .6}" fill="#fff"/>`).join("");
  const sun = `<g id="sung" style="transform:translate(130px,120px);transition:transform 2.5s ease-in-out"><circle id="sunc" class="sun" r="36" fill="#fff1c4" style="transition:fill 2s"/></g>`;
  const clouds = [0, 1, 2].map(i => `<ellipse class="cl" style="animation-duration:${60 + i * 25}s;animation-delay:-${i * 20}s" cx="${100 + i * 280}" cy="${60 + i * 28}" rx="70" ry="16" fill="#fff" opacity="${night ? .08 : .5}"/>`).join("");
  const birds = night ? "" : `<path class="bd" d="M0,0 q8,-8 16,0 q8,-8 16,0" stroke="#3b3a36" fill="none" stroke-width="2"/>`;
  let gnd = E === "hill" ? `<path d="M0,300 Q150,200 320,260 T620,230 T800,260 V450 H0Z" fill="#9aa88f"/><path d="M0,340 Q200,280 420,320 T800,300 V450 H0Z" fill="#8a9a73"/>` :
    E === "city" ? `<g fill="#6d6459">${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${i * 140 - 20}" y="${150 + i % 3 * 40}" width="120" height="${300 - i % 3 * 40}"/>`).join("")}</g><g fill="#f5d98a" opacity="${night || slot > 1 ? .9 : .15}">${Array.from({ length: 14 }, (_, i) => `<rect class="tw" style="animation-delay:${i * .4}s" x="${(i % 7) * 120 + 20}" y="${190 + (i % 2) * 70}" width="14" height="18"/>`).join("")}</g><rect y="380" width="800" height="70" fill="#4d463e"/>` :
    E === "road" ? `<path d="M0,300 H800 V450 H0Z" fill="#8a7d68"/><path d="M300,450 L390,300 H430 L560,450Z" fill="#6b5f4d"/><g fill="#7a6e5c">${[0, 1, 2, 3].map(i => `<rect x="${i * 220}" y="${210 + i % 2 * 30}" width="170" height="100"/>`).join("")}</g>` :
      `<rect y="0" width="800" height="450" fill="#c9a97f"/><rect y="350" width="800" height="100" fill="#7a5b3e"/><rect x="0" y="0" width="800" height="30" fill="#5e4630"/>`;
  const dim = `<rect id="dim" width="800" height="450" fill="#e8803c" style="opacity:0;transition:opacity 2s"/>`;
  const hs = day.hot.map((h, i) => `<g class="hot" data-i="${i}" tabindex="0" role="button" aria-label="${h[1]}" transform="translate(${h[2]} ${h[3]})"><title>${h[1]}</title><circle class="ring" r="30"/><circle class="dot" r="9"/><text y="-40" text-anchor="middle" class="lb">${h[1]}</text></g>`).join("");
  const weather = day.snd.includes("rain") ? Array.from({ length: 40 }, (_, i) => `<line class="rn" style="animation-delay:${(i * .07).toFixed(2)}s" x1="${i * 20}" y1="-20" x2="${i * 20 - 8}" y2="0" stroke="#cfe0f5" stroke-width="1.5"/>`).join("") : "";
  const fire = day.snd.includes("fire") ? `<ellipse class="fl" cx="150" cy="345" rx="22" ry="30" fill="#ff9a3c"/><ellipse class="fl" style="animation-delay:.2s" cx="150" cy="352" rx="12" ry="18" fill="#ffe08a"/>` : "";
  const fig = `<g class="fig"><ellipse cx="400" cy="372" rx="16" ry="5" fill="#0003"/><path d="M386,370 q14,-70 28,0Z" fill="${E === "room" || E === "city" ? "#5a6f8a" : "#6b6b66"}"/><circle cx="400" cy="318" r="12" fill="#e2b48b"/><path d="M388,316 q12,-18 24,0 q0,-6 -12,-8 q-12,2 -12,8Z" fill="#2b2118"/></g>`;
  return `<svg viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="gk" x1="0" y1="0" x2="0" y2="1"><stop id="gs0" offset="0" style="stop-color:${sk[0]};transition:stop-color 2s"/><stop id="gs1" offset="1" style="stop-color:${sk[1]};transition:stop-color 2s"/></linearGradient><radialGradient id="vg"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".55"/></radialGradient></defs><rect width="800" height="450" fill="url(#gk)"/>${E === "room" ? "" : stars + sun + clouds + birds}${gnd}${fire}${dim}${fig}${weather}<rect width="800" height="450" fill="url(#vg)" pointer-events="none"/>${hs}</svg>`;
}
function playDays(cid, from, done) {
  const c = STORY.cast.find(x => x.id === cid), list = DAYS[cid];
  G = { ac: G && G.ac, nodes: [], g: {} };
  document.body.classList.add("gm");
  const root = document.createElement("div"); root.id = "gm"; document.body.appendChild(root);
  const open = n => {
    const day = list[n], seen = []; let slot = 0;
    root.style.setProperty("--c", c.color);
    root.innerHTML = `<div id="gsc"></div><div id="gtop"><button id="gx">✕ Leave</button><button id="gcalm">Calm motion</button><div><small>${c.name} · ${day.yr}</small><b>${esc(day.t)}</b></div><span id="ghud"></span></div>
      <div id="gbook"><div class="pg" id="gpg"><p class="dh">${esc(day.t)}</p><p>${esc(day.open)}</p></div></div>
      <div id="gmap">${list.map((d, i) => `<button data-n="${i}" class="${i === n ? "on" : ""}"><small>${d.yr}</small>${esc(d.t)}</button>`).join("")}</div>
      <button class="primary" id="gnext" style="display:none">Go on →</button>`;
    $("gsc").innerHTML = gArt(day);
    const draw = () => {
      const k = day.sky[slot], sk = SKY[k], night = k === "n", dusk = slot === 3, sv = $("gsc");
      $("gs0").style.stopColor = sk[0]; $("gs1").style.stopColor = sk[1];
      $("sung").style.transform = `translate(${[130, 380, 640, 700][slot]}px,${[120, 70, 100, 230][slot]}px)`;
      $("sunc").style.fill = night ? "#e8e4ff" : "#fff1c4";
      $("stars").style.opacity = night || dusk ? 1 : 0; $("dim").style.opacity = dusk && !night ? .12 : 0;
      seen.forEach(i => sv.querySelectorAll(".hot")[i].classList.add("seen"));
      $("ghud").textContent = `${DSLOT[slot]} · ${4 - seen.length} moments left`;
    };
    const act = i => {
      if (seen.includes(i) || seen.length >= 4) return; seen.push(i); gBoost();
      const pg = $("gpg"); pg.insertAdjacentHTML("beforeend", `<p class="dh">${DSLOT[slot]} · ${esc(day.hot[i][1])}</p><p class="new">${esc(day.hot[i][4])}</p>`);
      slot = Math.min(seen.length, 3);
      if (seen.length >= 4) { pg.insertAdjacentHTML("beforeend", `<p class="dh">Dusk</p><p class="new">${esc(day.close)}</p>`); $("gnext").style.display = ""; }
      draw(); pg.scrollTop = pg.scrollHeight;
    };
    $("gsc").onclick = e => { const h = e.target.closest(".hot"); if (h) act(+h.dataset.i); };
    $("gsc").onkeydown = e => { const h = e.target.closest(".hot"); if (h && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); act(+h.dataset.i); } };
    root.querySelectorAll("#gmap button").forEach(b => b.onclick = () => open(+b.dataset.n));
    $("gnext").onclick = () => n + 1 < list.length ? open(n + 1) : leave(true);
    $("gx").onclick = () => leave(false);
    $("gcalm").onclick = () => root.classList.toggle("calm");
    if (document.fullscreenEnabled && !document.fullscreenElement) root.requestFullscreen().catch(() => {});
    gSound(day); draw();
  };
  const leave = fin => { try { G.nodes.forEach(n => n.stop()); } catch (e) {} if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); root.remove(); document.removeEventListener("keydown", G.esc); document.body.classList.remove("gm"); fin ? done() : castMenu(); };
  G.esc = e => { if (e.key === "Escape") leave(false); }; document.addEventListener("keydown", G.esc);
  open(from || 0);
}
// Hook the diary day: Mariam opens the full game; Laila gets a day too, then her story continues.
STORY.cast[1].start = "l0"; STORY.cast[1].diary = true; STORY.cast[1].scenes.l0 = { explore: true, next: "l1" };
explore = (c, s) => playDays(c.id, 0, () => play(c.id, s.next));
