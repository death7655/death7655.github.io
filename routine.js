// routine.js — "Build a routine": questionnaire dashboard -> playable, shareable after-class story. No LLM needed.
const RQ = [
  { k: "end", q: "When does your last class end?", o: [["1:30 pm", "13:30"], ["3:30 pm", "15:30"], ["4:30 pm", "16:30"], ["5:30 pm", "17:30"]] },
  { k: "mode", q: "How do you get home?", o: [["Bus", "bus"], ["Train", "train"], ["Bike or scooter", "bike"], ["Cycle", "cycle"], ["Walk", "walk"], ["Auto", "auto"], ["I live on campus", "hostel"]] },
  { k: "home", q: "Where does your evening happen?", o: [["Hostel", "hostel"], ["Home with family", "home"], ["PG or shared flat", "pg"]] },
  { k: "company", q: "Who is with you?", o: [["Nobody", "alone"], ["Friends", "friends"], ["Roommate", "roommate"]] },
  { k: "weather", q: "What is the weather like?", o: [["Clear", "clear"], ["Rain", "rain"], ["Hot and humid", "humid"]] },
  { k: "stops", m: 1, q: "Any stops on the way? (pick up to two)", o: [["Chai stall", "stall"], ["Friends' bench", "bench"], ["Market", "market"], ["Playground", "ground"], ["Mess hall", "mess"], ["Library", "study"]] },
  { k: "hard", q: "What is the hardest part?", o: [["Crowds", "crowd"], ["Being tired", "tired"], ["Money", "money"], ["Missing the ride", "late"], ["Being alone", "alone"]] },
  { k: "evening", q: "How does your night go?", o: [["Study", "study"], ["Call home", "call"], ["Phone and videos", "scroll"], ["Side project", "project"], ["Sports", "sport"], ["Sleep early", "sleep"]] }
];
const D0 = { name: "", end: "16:30", mode: "bus", mins: 35, home: "hostel", company: "friends", weather: "clear", stops: ["stall"], hard: "crowd", evening: "study", mind: "" };
const LBL = {}; RQ.forEach(q => q.o.forEach(([l, v]) => LBL[v] = l));
const MCOL = { bus: "#e8b86b", train: "#b86a7a", bike: "#d1703a", cycle: "#8bc3a0", walk: "#7fb5d6", auto: "#e0c040", hostel: "#d68fb0" };
const f = m => { m = Math.round(m) % 1440; const h = Math.floor(m / 60); return `${h % 12 || 12}:${String(m % 60).padStart(2, "0")} ${h < 12 ? "am" : "pm"}`; };
const toM = s => { const [a, b] = s.split(":"); return +a * 60 + +b; };
const tod = m => m < 1050 ? "day" : m < 1155 ? "dusk" : "night";
const kindOf = m => ["bus", "train", "bike", "cycle", "auto"].includes(m) ? "ride" : "walk";
const enc = D => btoa(unescape(encodeURIComponent(JSON.stringify(D)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
function clean(r) {
  try {
    const D = { ...D0 };
    for (const q of RQ) { const ok = q.o.map(x => x[1]); if (q.m) D[q.k] = (Array.isArray(r[q.k]) ? r[q.k] : []).filter(v => ok.includes(v)).slice(0, 2); else D[q.k] = ok.includes(r[q.k]) ? r[q.k] : D0[q.k]; }
    D.mins = Math.max(5, Math.min(90, (+r.mins | 0) || D0.mins)); D.name = String(r.name || "Someone").slice(0, 24); D.mind = String(r.mind || "").slice(0, 140);
    if (D.mode === "hostel") D.home = "hostel";
    return D;
  } catch (e) { return null; }
}
const dec = s => { try { const t = s.trim().replace(/^.*#r=/, "").replace(/-/g, "+").replace(/_/g, "/"); return clean(JSON.parse(decodeURIComponent(escape(atob(t))))); } catch (e) { return null; } };
function timeline(D) {
  const t0 = toM(D.end), r = t0 + 5, arr = r + D.mins + D.stops.length * 10, L = [[t0, "Class ends"], [r, LBL[D.mode] === "I live on campus" ? "Walk across campus" : `${LBL[D.mode]} home, ${D.mins} min`]];
  D.stops.forEach((s, i) => L.push([r + Math.round(D.mins / 2) + i * 10, LBL[s]]));
  L.push([arr, { hostel: "Reach the hostel", home: "Reach home", pg: "Reach the flat" }[D.home]], [arr + 60, LBL[D.evening]]);
  return L;
}
const HT = { crowd: "If it's packed again, I'll lose my seat and my mood.", tired: "I just want to be flat on my bed.", money: "Is this fare worth it today?", late: "If I miss this one, it's a long wait.", alone: "Everyone is going somewhere together." };
const WX = { clear: "The afternoon is bright and loud.", rain: "Rain comes down in sheets and the road shines.", humid: "The air is thick and your shirt sticks to your back." };
const STOP = { stall: ["The chai stall is lit up, glasses clinking and steam curling into the air.", "the chai stall"], bench: ["Your usual bench is under the tree, with familiar faces already laughing.", "the bench"], market: ["The market is loud with bulbs, bargaining and the smell of fried snacks.", "the market"], ground: ["The playground is full, and a ball rolls to your feet.", "the playground"], mess: ["The mess hall clatters with steel trays, and your friends wave you over to a spot at the long table.", "the mess hall"], study: ["The library is hushed and warm, and one seat by the window is still free.", "the library"] };
const EV = {
  study: ["Your laptop glows and the assignment waits.", "Do it now", { e: -1, c: 1 }, "You did the work while it was still fresh.", "Put it off one more hour", { e: 1, c: -1 }, "You put the work off an hour and called it rest."],
  call: ["Your phone lights up with a name you always pick up for.", "Call and tell them everything", { b: 1, c: 1 }, "You called and told them the real version of the day.", "Just send a text", { e: 1, b: -1 }, "You sent a short text and said you were fine."],
  scroll: ["The phone is warm in your hand and the videos autoplay.", "Put it down after one video", { c: 1 }, "You put the phone down after one video.", "Scroll until your eyes sting", { e: -1, c: -1 }, "You scrolled until your eyes stung."],
  project: ["Your side project is open on the screen, half done.", "Give it an hour", { c: 1, e: -1 }, "You gave your project an hour it did not owe you.", "Save it for the weekend", { e: 1 }, "You saved the project for the weekend."],
  sport: ["Your legs still want to move, and there is light on the court.", "Join the game", { b: 1, e: -1 }, "You joined the evening game and lost track of time.", "Stretch alone and call it a day", { c: 1 }, "You stretched alone and called it a day."],
  sleep: ["Your eyes are heavy before you even sit down.", "Sleep now", { e: 1, c: 1 }, "You went to bed early and let the day go.", "Stay up a little longer", { e: -1 }, "You stayed up longer than you meant to."]
};
function steps(D) {
  const t0 = toM(D.end), r = t0 + 5, n = D.mins, S = [], ch = (a, b, c, d, e, g) => [[a, b, c], [d, e, g]];
  const art = (t, o) => ({ time: tod(t), weather: D.weather, seed: D.name + t, ...o });
  S.push({ t: t0, art: art(t0, { kind: "walk", mode: D.mode }), mood: "calm", thought: HT[D.hard],
    text: `The last bell goes at ${f(t0)}. ${WX[D.weather]} ${{ alone: "You pack up alone.", friends: "Your friends are already arguing about where to eat.", roommate: "Your roommate waits by the door, bag half-zipped." }[D.company]}`,
    ch: ch("Leave right away", { e: 1 }, "You left the moment the bell rang.", "Linger five minutes with people", { b: 1, e: -1 }, "You lingered at the gate and let the day slow down.") });
  const cr = D.hard === "crowd", R = { text: "", ch: [] };
  if (D.mode === "bus") { R.text = `${cr ? "The bus swings in with people hanging off the door." : "The bus swings in with a few seats free."} It is a ${n}-minute ride home.`; R.ch = cr ? ch("Squeeze in at the door", { e: -1, b: 1 }, "You squeezed in at the door with your bag held to your chest.", "Let it pass and wait for the next one", { e: 1, c: 1 }, "You let a full bus pass and waited for a seat.") : ch("Take a window seat and watch the road", { c: 1 }, "You took a window seat and watched the road go by.", "Stand near the door and chat", { b: 1 }, "You stood near the door and chatted all the way."); }
  else if (D.mode === "bike") { R.text = `The engine catches. ${n} minutes of road stand between you and the evening.${D.weather === "rain" ? " The visor is streaked with rain." : ""}`; R.ch = ch("Take the shortcut through the lanes", { e: 1, c: -1 }, "You took the shortcut and saved ten minutes, though two corners got your heart going.", "Stay on the main road", { c: 1, e: -1 }, "You stayed on the main road, slower but steady."); }
  else if (D.mode === "cycle") { R.text = `You unlock the cycle. Your legs know this ${n}-minute route by now.`; R.ch = ch("Push hard and race the clock", { e: -1, c: 1 }, "You pushed hard and your legs burned the stress out.", "Ride slow and let the evening happen", { b: 1 }, "You rode slow and waved at people you only half know."); }
  else if (D.mode === "auto") { R.text = `An auto rattles up at the gate. ${n} minutes, and the meter is already ticking.${D.hard === "money" ? " You count your coins." : ""}`; R.ch = ch("Share it with strangers and split the fare", { b: 1, e: -1 }, "You shared the auto with strangers and split the fare.", "Take it alone and pay full", { c: 1, b: -1 }, "You took the auto alone and paid full fare."); }
  else if (D.mode === "train") { R.text = `The platform hums. ${n} minutes on the rails, with the whole city sliding past the window.`; R.ch = ch("Stand by the door and watch the stations", { c: 1, e: -1 }, "You stood by the door and counted stations until yours.", "Find a seat and close your eyes", { e: 1, b: -1 }, "You found a seat and let the rhythm of the rails take the day away."); }
  else if (D.mode === "walk") { R.text = `You walk with your bag on one shoulder. ${n} minutes is enough time to think.`; R.ch = ch("Earbuds in, world off", { c: 1, b: -1 }, "You walked with earbuds in and the world turned off.", "Walk with whoever is heading your way", { b: 1 }, "You walked with whoever was heading your way."); }
  else { R.text = `Your hostel is just across campus, ${n} minutes on foot under the trees.`; R.ch = ch("Take the long way round the campus", { c: 1 }, "You took the long way round the campus.", "Go straight to the hostel", { e: 1 }, "You went straight back to the hostel."); }
  S.push({ t: r, art: art(r, { kind: kindOf(D.mode), mode: D.mode, crowd: cr }), mood: cr ? "tense" : "calm", thought: D.mind || HT[D.hard], ...R });
  D.stops.forEach((s, i) => { const t = r + Math.round(n / 2) + i * 10; S.push({ t, art: art(t, { kind: s, home: D.home }), mood: "joy", thought: "Ten minutes won't hurt.", text: STOP[s][0], ch: ch("Stop for ten minutes", { b: 1, c: 1, e: -1 }, `You stopped for ten minutes at ${STOP[s][1]}.`, "Keep going", { e: 1 }, `You skipped ${STOP[s][1]} and kept going.`) }); });
  const arr = r + n + D.stops.length * 10, H = D.home;
  S.push({ t: arr, art: art(arr, { kind: "arrive", home: H }), mood: "warm", thought: "Finally.",
    text: { hostel: "The hostel gate. Windows light up one by one, and someone shouts about mess timings.", home: "Home. The light by the door is on and you can smell dinner.", pg: "The flat's door sticks like always. Someone left the kitchen light on." }[H],
    ch: { hostel: ch("Join everyone at the mess for dinner", { b: 1, e: 1 }, "You ate at the mess with everyone.", "Skip it and go to your room", { c: 1, b: -1 }, "You skipped the mess and went to your room."), home: ch("Sit with family and talk about your day", { b: 1, c: 1 }, "You sat with your family and talked about your day.", "Go straight to your room", { c: 1, b: -1 }, "You went straight to your room."), pg: ch("Cook something together", { b: 1, e: -1 }, "You cooked something together.", "Order in and keep to yourself", { c: 1, e: 1 }, "You ordered in and kept to yourself.") }[H] });
  const e = EV[D.evening], t = arr + 60;
  S.push({ t, art: art(t, { kind: "room", home: H }), mood: "calm", thought: D.mind || "Tomorrow starts at the same time.", text: e[0], ch: ch(e[1], e[2], e[3], e[4], e[5], e[6]) });
  return S;
}
function playRoutine(D, shared) {
  const S = steps(D), st = { e: 0, b: 0, c: 0, echo: [] }, col = MCOL[D.mode], h = ART.hash(D.name);
  const look = { age: "young", gender: h % 2 ? "f" : "m", skin: ["light", "tan", "brown", "dark"][h % 4], hair: ["short", "long", "curly", "bun"][(h >> 3) % 4], clothing: ["teal", "blue", "red", "green", "yellow", "pink", "purple", "orange"][(h >> 5) % 8], expression: "worried" };
  const go = i => {
    if (i >= S.length) return finish();
    const s = S[i];
    showScene({ eyebrow: `You are ${D.name}`, time: f(s.t), text: s.text, thought: s.thought, choices: s.ch.map(c => c[0]), art: s.art, seed: s.art.seed, mood: s.mood, hud: `${D.name} · ${f(s.t)}` }, col, k => { const c = s.ch[k]; for (const x in c[1]) st[x] += c[1][x]; st.echo.push(c[2]); go(i + 1); });
  };
  const finish = () => {
    const tot = st.e + st.b + st.c, ti = tot >= 2 ? "A Good Evening" : tot >= 0 ? "An Ordinary Evening" : "A Long Evening";
    const cl = tot >= 2 ? "By the time the lights go out you notice you are not dreading tomorrow." : tot >= 0 ? "Nothing remarkable happened, and that is most of life." : "You lie awake a while, replaying the day. It was heavier than it looked from outside.";
    showScene({ eyebrow: `${D.name} · ending`, title: ti, text: st.echo.join(" ") + " " + cl, end: true, endLabel: "See what was really going on", art: { kind: "room", home: D.home, time: "night", seed: D.name }, mood: "warm" }, col, reflect);
  };
  const reflect = () => {
    const tr = st.b > 0 ? "Whenever they chose company, the day got lighter. The hard part was smaller than it felt from the inside." : st.c > 0 ? "The quiet they chose was not loneliness. It was how they put themselves back together." : "They carried more than anyone around them could see, and most of it was simply being tired.";
    screen(`<div class="eyebrow">Reflection</div><h2>${esc(D.name)}'s evening</h2><div class="cmp"><div class="card"><small>The route</small><p>${esc([LBL[D.mode], D.mins + " min", D.stops.map(s => LBL[s]).join(" + ") || "no stops", LBL[D.home], LBL[D.weather]].join(", "))}</p></div>
      <div class="card"><p><span class="lbl">What they believed</span><br>${esc(D.mind || HT[D.hard])}</p><p><span class="lbl">What was true</span><br>${esc(tr)}</p></div></div>
      <div class="row"><button class="primary" id="a">Live it again, differently</button><button class="primary alt" id="b">Build your own to compare</button><button class="primary alt" id="c">Share this story</button></div>`, col);
    $("a").onclick = () => playRoutine(D, shared); $("b").onclick = () => routineDash(); $("c").onclick = () => share(D);
  };
  introCard({ eyebrow: shared ? "A story shared with you" : "Your story", name: D.name, role: `${LBL[D.mode]} · ${D.mins} min`, look, color: col, text: `${f(toM(D.end))}: the last class ends. ${D.mode === "hostel" ? "Your bed is a short walk away" : "Home is " + D.mins + " minutes away"}, and a whole evening is ahead. Live it as ${D.name} does.` }, () => go(0));
}
function share(D) {
  const code = enc(D), link = location.href.split("#")[0] + "#r=" + code;
  screen(`<div class="eyebrow">Ready</div><h2>${esc(D.name)}'s story is built</h2><p class="sub">Send the link, or the code if the link does not open on their device. Whoever opens it lives ${esc(D.name)}'s evening.</p>
    <label class="lbl">Story code</label><textarea id="cd" rows="3" readonly>${code}</textarea><p class="err" id="msg"></p>
    <div class="row"><button class="primary" id="pl">Play it now</button><button class="primary alt" id="cl">Copy link</button><button class="primary alt" id="cc">Copy code</button><button class="primary alt" id="ed">Edit answers</button></div>`, MCOL[D.mode]);
  const cp = (t, ok) => { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => $("msg").textContent = ok, () => { $("cd").select(); $("msg").textContent = "Select the code above and copy it."; }); };
  $("pl").onclick = () => playRoutine(D); $("cl").onclick = () => cp(link, "Link copied."); $("cc").onclick = () => cp(code, "Code copied."); $("ed").onclick = () => routineDash(D);
}
function routineDash(D) {
  D = D || { ...D0, stops: [...D0.stops] };
  const chips = q => q.o.map(([l, v]) => `<button class="chip" data-k="${q.k}" data-v="${v}">${l}</button>`).join("");
  screen(`<div class="eyebrow">Build a routine</div><h1>Your way home</h1><p class="sub">Answer a few questions about what happens after class. We turn them into a story anyone can live through your eyes.</p>
    <div class="dash"><div class="dform"><label class="lbl">Your name or nickname</label><input id="nm" maxlength="24" placeholder="e.g. Anjali" value="${esc(D.name)}">
    ${RQ.map(q => `<div class="q"><h4>${q.q}</h4><div class="opts">${chips(q)}</div></div>`).join("")}
    <div class="q"><h4>How long is the journey? <b id="mn"></b></h4><input type="range" id="mins" min="5" max="90" step="5" value="${D.mins}"></div>
    <label class="lbl">What is on your mind on the way home?</label><input id="mind" maxlength="140" value="${esc(D.mind)}" placeholder="e.g. I hope there's a seat today"></div>
    <aside class="dprev"><div class="stage" id="dp"></div><ol class="tl" id="tl"></ol><button class="primary" id="mk">Create the story</button>
    <p class="hint">Got a story code from someone?</p><input id="code" placeholder="Paste a story code or link"><p class="err" id="er"></p><button id="op">Open it</button></aside></div>`, MCOL[D.mode]);
  document.body.classList.add("wide");
  const pcache = {}, pv = () => { pv.q = 0; const key = [D.mode, tod(toM(D.end) + 5), D.weather, D.hard === "crowd"].join("|"), bg = $("dp").querySelector(".bg"); if (!bg) return; if (bg.dataset.k !== key) { bg.innerHTML = pcache[key] || (pcache[key] = COMMUTE.scene({ kind: kindOf(D.mode), mode: D.mode, time: tod(toM(D.end) + 5), weather: D.weather, crowd: D.hard === "crowd", seed: "pv" + D.mode })); bg.dataset.k = key; } $("dp").querySelector(".hud").textContent = (D.name || "You") + " · " + LBL[D.mode]; app.style.setProperty("--c", MCOL[D.mode]); };
  const sync = full => {
    app.querySelectorAll(".chip").forEach(b => { const q = RQ.find(x => x.k === b.dataset.k); b.classList.toggle("on", q.m ? D[q.k].includes(b.dataset.v) : D[q.k] === b.dataset.v); });
    $("mn").textContent = D.mins + " min"; $("mins").value = D.mins;
    $("tl").innerHTML = timeline(D).map(([m, l]) => `<li><b>${f(m)}</b> ${esc(l)}</li>`).join("");
    if (full) { if (!$("dp").firstChild) $("dp").innerHTML = '<div class="bg"></div><div class="hud"></div>'; if (!pv.q) pv.q = requestAnimationFrame(pv); }
  };
  app.querySelector(".dform").addEventListener("click", e => {
    const b = e.target.closest(".chip"); if (!b) return; const q = RQ.find(x => x.k === b.dataset.k), v = b.dataset.v;
    if (q.m) { const i = D[q.k].indexOf(v); if (i >= 0) D[q.k].splice(i, 1); else { D[q.k].push(v); if (D[q.k].length > 2) D[q.k].shift(); } } else D[q.k] = v;
    if (q.k === "mode" && v === "hostel") { D.home = "hostel"; D.mins = Math.min(D.mins, 15); }
    sync(true);
  });
  $("mins").oninput = e => { D.mins = +e.target.value; sync(false); };
  $("nm").oninput = e => { D.name = e.target.value; if ($("dp").querySelector(".hud")) $("dp").querySelector(".hud").textContent = (D.name || "You") + " · " + LBL[D.mode]; };
  $("mind").oninput = e => D.mind = e.target.value;
  $("mk").onclick = () => { D.name = (D.name || "").trim() || "Someone"; share(clean(D)); };
  $("op").onclick = () => { const x = dec($("code").value); if (x) playRoutine(x, true); else $("er").textContent = "That code did not work. Copy it again in full."; };
  sync(true);
}
const fromHash = () => { const m = /^#r=(.+)$/.exec(location.hash), D = m && dec(m[1]); if (D) playRoutine(D, true); };
addEventListener("hashchange", fromHash); fromHash();
