// Pages, progress, explain-it-back, spaced recall and the glossary.
{
const $ = id => document.getElementById(id), main = $("main"), GAPS = [1, 3, 7, 21, 60];
// A month is passed with three right answers and an explanation compared with the key points, saved as x_<month>.
// Months passed under the first rule, on the questions alone, stay passed.
const RULE = Date.UTC(2026, 11, 22, 22), ENOUGH = 120;
const right = m => m.quiz.every((_, i) => Store.get(`q_${m.id}_${i}`, false));
const done = m => right(m) && (Store.get("x_" + m.id, false) || m.quiz.every((_, i) => Store.when(`q_${m.id}_${i}`) < RULE));
const nextUp = () => COURSE.find(m => !done(m));
const cards = () => COURSE.flatMap(m => m.cards.map((c, i) => ({ key: `c_${m.id}_${i}`, q: c[0], a: c[1], m })));
// Cards join the deck once their month is passed. Saved as [box, day due].
const due = () => cards().filter(c => { const s = Store.get(c.key); return s ? s[1] <= Date.now() : done(c.m); });
const labsOf = m => [...m.sections, ...m.focus.filter(f => f.lab)], LT = COURSE.flatMap(m => labsOf(m).map(s => [s.lab, m.id]));
// The chosen level decides where a month opens. The place last read is saved as {m: month, s: section}.
const LEVELS = { ideas: ["The ideas", "p-walk"], technical: ["The technical layer", "p-tech"], expert: ["Level 400", "p-adv"] };
const level = () => LEVELS[Store.get("level")] ? Store.get("level") : "ideas";
const NAMES = m => [["p-walk", "Step by step"], ["p-ideas", "Labs"], ...(m.focus.length ? [["p-focus", "In focus"]] : []), ["p-depth", "More depth"], ["p-tech", "Technical layer"], ["p-adv", "Level 400"], ["p-plan", "Four-week plan"], ["p-check", "Check"], ["p-judge", "Judgement call"], ["p-explain", "Explain it back"], ["p-more", "Watch and read"]];
const time = (m, id) => `<p class="note tm">About ${long(Times[id](m))}</p>`;
const thisMonth = () => new Date().getFullYear() === YEAR ? COURSE[new Date().getMonth()] : null;
const piece = s => `<li><a href="${s[1]}">${s[0]}</a><span class="by">${s[2]}</span>${s[3]}.</li>`;
const link = s => `<li><a href="${s[1]}">${s[0]}</a>${s[2] ? ". " + s[2] + "." : ""}</li>`;

function nav() {
  const here = location.hash.slice(1), n = due().length, cur = id => here === id ? ' aria-current="page"' : "";
  const pages = [["project", "Project"], ["progress", "Progress"], ["recall", `Recall${n ? ` (${n})` : ""}`], ["glossary", "Glossary"]].map(([id, t]) => `<a href="#${id}"${cur(id)}>${t}</a>`).join("");
  document.body.classList.toggle("at-home", !!main.querySelector(".trip"));
  $("nav").innerHTML = COURSE.map(m => `<a class="j" href="#${m.id}" data-tip="${m.month}: ${m.title}" aria-label="${m.month}, ${m.title}${done(m) ? ", passed" : ""}"${cur(m.id)}><span class="patch${done(m) ? " done" : ""}">${m.n}</span></a>`).join("") + `<span class="pgs">${pages}</span>` +
    `<details class="menu"><summary><span class="few">Menu</span><span class="mny">Months</span></summary><div class="sheet"><div class="pgs">${pages}</div><ol>${COURSE.map(m => `<li><a href="#${m.id}"${cur(m.id)}><span class="patch${done(m) ? " done" : ""}">${m.n}</span><span>${m.title}${done(m) ? '<span class="vh">, passed</span>' : ""}</span></a></li>`).join("")}</ol></div></details>`;
}

function home() {
  const up = nextUp(), passed = COURSE.filter(done).length, now = thisMonth(), last = Store.get("last"), at = last && COURSE.find(m => m.id === last.m), sec = at && NAMES(at).find(x => x[0] === last.s), open = at && !done(at), next = at && !open && COURSE.slice(at.n).find(m => !done(m)) || up, here = open ? at : next;
  main.innerHTML = `<section class="hero open"><div class="wrap"><div class="say1"><h1 tabindex="-1">Learn how AI really works, one month at a time</h1>
    <div><p>This is my own learning plan for the year, and I'm sharing it. It's a foundations track for people who work in technology: twelve months, ${LT.length} labs and no account.</p>
    <div class="go">${open ? `<a class="btn pri" href="#${at.id}/${sec ? sec[0] : "p-walk"}" id="resume">Resume ${at.month}${sec ? ": " + sec[1].toLowerCase().replace("level", "Level") : ""}</a>` : ""}${open && up === at ? "" : `<a class="btn${open ? "" : " pri"}" href="#${next ? next.id : "recall"}">${!next ? "Go to recall" : passed ? `Continue with ${next.month}` : "Start with January"}</a>`}${now && now !== next && now !== at ? `<a class="btn" href="#${now.id}">Go to ${now.month}</a>` : ""}</div></div></div>
    <nav class="trip" aria-label="The twelve months"><ol class="road">${COURSE.map(m => `<li><button type="button" class="jn" data-m="${m.id}" aria-controls="x-${m.id}"><span class="to">${m.title}${done(m) ? '<span class="vh">, passed</span>' : ""}</span><span class="patch${done(m) ? " done" : ""}">${m.n}</span></button>
      <div class="exit" id="x-${m.id}" hidden><div><h2><span class="mo">${m.month}${done(m) ? ", passed" : m === here && open ? ", where you are" : ""}</span> <span class="ti">${m.title}</span></h2><p>${m.lead}</p><a class="btn${m === here ? " same" : ""}" href="#${m.id}">Open ${m.month}</a></div><div class="tr"><h3>Labs to try</h3><ul>${labsOf(m).map(s => `<li><a href="#lab-${s.lab}">${s.lt}</a></li>`).join("")}</ul></div>${COURSE[m.n] ? `<button type="button" class="nx" data-m="${COURSE[m.n].id}"><span>Next: ${COURSE[m.n].title}</span></button>` : ""}</div></li>`).join("")}</ol></nav></div></section>
    <section class="home2 wrap"><h2>What this is, and isn't</h2><div class="two2 three">
      <div><h3>One person's plan</h3><p>I made it to learn from, and I share it as it is. It's free and independent, and there's no certificate at the end.</p></div>
      <div><h3>Broad foundations</h3><p>How models work, how to measure them, and how to build with them, attack them, govern them and run them.</p></div>
      <div><h3>Not a guide to tools</h3><p>It doesn't teach running local models, sandboxes such as gVisor, or any one company's agent platform. Learn those alongside it.</p></div></div></section>
    <section class="home2 wrap" id="levels"><h2>Choose how far to go</h2><div class="far" aria-hidden="true"><i></i></div><div class="two2 three">
      <div><h3>The ideas</h3><p>Plain English and labs you can play with. You need no background, and you could stop here and still hold your own in most conversations about AI.</p><button type="button" data-lv="ideas"></button></div>
      <div><h3>The technical layer</h3><p>The maths, a short program with its real output, the papers behind it and the questions nobody has settled. It's written for someone starting a technical job at an AI company.</p><button type="button" data-lv="technical"></button></div>
      <div><h3>Level 400, if you want it</h3><p>Derivations, expert methods, a harder program and problems to work out, with every answer checked. It's optional and never holds up your progress.</p><button type="button" data-lv="expert"></button></div></div><p class="note" id="lvn" role="status" style="margin-top:16px"></p></section>
    <section class="home2 wrap"><h2>How a month works</h2><ol class="steps wks">
      <li><h3>Week 1: work the labs</h3><p>Predict what will happen, change something, then look.</p></li>
      <li><h3>Weeks 2 and 3: go deeper</h3><p>Read, run the program, and try the idea on something real.</p></li>
      <li><h3>Week 4: prove it</h3><p>Make the judgement call. Answer the check and explain the idea from memory to pass the month.</p></li>
      <li><h3>Afterwards: keep it</h3><p>Recall cards return after 1, 3, 7, 21 and 60 days.</p></li></ol>
      <p class="pace">Set aside <b>3 hours a week</b>. You can start in any month, and each one says what it builds on.</p>
      <details class="sums"><summary>How the hours add up</summary><p>The work adds up to about <b>${long(weekly("total"))}</b> a week on average, and the rest is slack. Level 400 and its papers take about <b>${long(weekly("expert"))} more</b>, only if you want them. These are estimates, and each month shows its own. That is 48 weeks of work, and the other four are free, one at the end of each quarter, to catch up or rest. Track it all on the <a href="#progress">progress page</a>.</p></details></section>
    <section class="band"><div class="wrap build"><div><h2>Build something as you go</h2><p>The optional project grows one assistant from January's bare model to December's release decision. You get a starter pack with a messy handbook, test questions and a pretend booking system.</p></div><a class="btn" href="#project">See the project</a></div></section>`;
  levels();
  // One month is always open. The page holds still under the finger while the panel changes height.
  const pick = (id, tapped) => { const y = tapped && tapped.getBoundingClientRect().top; main.querySelectorAll(".jn").forEach(b => { const on = b.dataset.m === id; b.setAttribute("aria-expanded", on); $("x-" + b.dataset.m).hidden = !on; }); if (tapped) scrollBy(0, tapped.getBoundingClientRect().top - y); };
  main.querySelectorAll(".jn").forEach(b => b.onclick = () => pick(b.dataset.m, b)); pick((here || COURSE[0]).id);
  // On a phone the next month is also a button in the panel or a swipe away.
  const go = i => { const b = COURSE[i] && main.querySelector(`.jn[data-m="${COURSE[i].id}"]`); if (b) pick(b.dataset.m, b); return b; }, trip = main.querySelector(".trip"); let from;
  main.querySelectorAll(".nx").forEach(b => b.onclick = () => go(COURSE.findIndex(m => m.id === b.dataset.m)).focus({ preventScroll: true }));
  trip.ontouchstart = e => { const t = e.touches[0]; from = e.touches.length === 1 && innerWidth < 1080 && t.clientX > 24 && t.clientX < innerWidth - 24 ? [t.clientX, t.clientY] : null; };
  trip.ontouchend = e => { if (!from) return; const t = e.changedTouches[0], x = t.clientX - from[0], y = t.clientY - from[1]; from = null; if (Math.abs(x) > 50 && Math.abs(x) > 2 * Math.abs(y)) go(COURSE.findIndex(m => m.id === main.querySelector(".jn[aria-expanded=true]").dataset.m) + (x < 0 ? 1 : -1)); };
}
// Buttons that choose a level, on the home page and at the top of each month.
function levels(go) {
  const show = () => { main.querySelectorAll("[data-lv]").forEach(b => { const on = b.dataset.lv === level(); b.setAttribute("aria-pressed", on); if (!go) b.textContent = on ? "Chosen" : "Choose this"; if (!go) b.setAttribute("aria-label", `${on ? "Chosen" : "Choose"}: ${LEVELS[b.dataset.lv][0]}`); }); if (!go) $("lvn").textContent = `Months open at ${LEVELS[level()][0].replace("The", "the")}${level() === "ideas" ? ", which is where each one starts" : ". The earlier sections are still there above it"}. Change it whenever you like.`; };
  main.querySelectorAll("[data-lv]").forEach(b => b.onclick = () => { Store.put("level", b.dataset.lv); show(); if (go) jumpTo(LEVELS[level()][1]); }); show();
}
const jumpTo = id => { const x = $(id), f = x.closest("details.fold") || (x.id !== "p-focus" && x.querySelector("details.fold")); if (id === "p-adv") $("adv").open = true; if (f) f.open = true; menu(false); x.scrollIntoView(); };
// The list of sections, which drops down from the bar on small screens.
const menu = on => { const b = $("jbar"); if (b) { b.classList.toggle("open", on); $("jm").setAttribute("aria-expanded", on); } };
const mix = (n, seed) => [...Array(n).keys()].sort((a, b) => (a * 7 + seed * 5) % 11 - (b * 7 + seed * 5) % 11);

// One open decision a month: choose, say what evidence you'd want, justify it, then compare. Saved as j_<month> and jw_<month>.
function judgement(m) {
  const J = m.judge, box = $("jb"), O = mix(4, m.n), E = mix(6, m.n + 3), jw = "jw_" + m.id;
  const form = () => {
    const was = Store.get("j_" + m.id) || {};
    box.innerHTML = `<fieldset><legend>${J.q}</legend>${O.map(i => `<label class="ck"><input type="radio" name="jo" value="${i}"${was.o === i ? " checked" : ""}><span>${J.o[i][0]}</span></label>`).join("")}</fieldset>
      <fieldset><legend>Tick the three pieces of missing evidence most likely to change that decision</legend>${E.map(i => check("je" + i, J.e[i][0], (was.e || []).includes(i))).join("")}</fieldset>
      <div class="fl"><label for="jw">Justify it in two or three sentences</label><textarea id="jw" rows="4"></textarea></div>
      <div class="row"><button type="button" class="pri" id="jg">Compare my decision</button></div><p class="say bad" id="js" role="status"></p>`;
    $("jw").value = Store.get(jw, ""); $("jw").oninput = () => Store.put(jw, $("jw").value);
    $("jg").onclick = () => {
      const o = box.querySelector("[name=jo]:checked"), e = E.filter(i => $("je" + i).checked), say = t => { $("js").textContent = t; };
      if (!o) return say("Choose one of the four decisions first."); if (e.length !== 3) return say(`Tick exactly three. You have ${e.length}.`); if ($("jw").value.trim().length < 40) return say("Write a sentence or two first. The reason matters more than the choice.");
      Store.put("j_" + m.id, { o: +o.value, e }); result(); $("jr").focus();
    };
  };
  const result = () => {
    const was = Store.get("j_" + m.id), s = J.o[was.o][1], hit = was.e.filter(i => J.e[i][1]).length;
    box.innerHTML = `<h3 id="jr" tabindex="-1">${s === 2 ? "That's the strongest of the four" : s ? "That's defensible" : "That one is hard to defend"}</h3><p>You found ${hit} of the 3 pieces of evidence that matter most.</p>
      <ul class="set jl">${[...O].sort((a, b) => J.o[b][1] - J.o[a][1]).map(i => `<li><span><b>${J.o[i][0]}</b>${i === was.o ? ' <mark>your choice</mark>' : ""}<br>${J.o[i][2]}</span><b class="${["bad", "", "ok"][J.o[i][1]]}">${["weak", "defensible", "strongest"][J.o[i][1]]}</b></li>`).join("")}</ul>
      <h3>Evidence that could change the decision</h3><ul class="src">${J.e.map((x, i) => x[1] ? `<li>${x[0]}${was.e.includes(i) ? ". You ticked this." : ". You missed this."}</li>` : "").join("")}</ul>
      <h3>What you wrote</h3><p class="ans">${esc(Store.get(jw, ""))}</p><p class="note">People who know the subject can disagree here. If your reason beats ours, keep it.</p>
      <div class="row"><button type="button" id="ja">Change my answer</button><button type="button" id="jc">Copy a marking prompt</button></div>`;
    $("ja").onclick = () => { form(); box.querySelector("input").focus(); };
    $("jc").onclick = e => copy(`Challenge my decision. Be direct and don't flatter me.\n\nSituation: ${J.s}\n\nQuestion: ${J.q}\n\nI chose: ${J.o[was.o][0]}\n\nMy reasons:\n${Store.get(jw, "")}\n\nEvidence I'd want: ${was.e.map(i => J.e[i][0]).join("; ")}\n\nIn under 150 words, give the strongest argument against me, name an assumption I haven't stated, and say what result would prove me wrong.`, e.currentTarget);
  };
  Store.get("j_" + m.id) ? result() : form();
}

const cells = t => `<table class="tb"><thead><tr>${t[0].map(c => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${t.slice(1).map(r => `<tr>${r.map((c, i) => `<td data-l="${t[0][i]}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const labBox = s => `<div class="lab" id="lab-${s.lab}"><h3>${s.lt}</h3><p class="try">${s.tr}</p><div class="box"></div></div>`;

// The optional section. Answers are saved as a_<month>_<n> and never affect whether a month is passed.
function advanced(m, program) {
  const tally = () => { const k = m.adv.probs.filter((_, i) => Store.get(`a_${m.id}_${i}`, false)).length; $("as").textContent = k ? `${k} of ${m.adv.probs.length} solved.` : "A calculator is fine. Close answers count."; };
  let loaded = false; $("adv").ontoggle = () => { if ($("adv").open && !loaded) { loaded = true; program("advanced/" + m.adv.code[0], "ad", "ao"); } };
  $("acp").onclick = e => copy($("ad").textContent, e.currentTarget);
  main.querySelectorAll(".pb").forEach(f => {
    const i = +f.dataset.p, p = m.adv.probs[i], say = f.querySelector(".say"), ans = f.querySelector(".ans"), tell = (c, t) => { say.className = "say " + c; say.textContent = t; };
    if (Store.get(`a_${m.id}_${i}`, false)) tell("ok", "Solved.");
    f.onsubmit = e => {
      e.preventDefault(); const raw = f.querySelector("input").value.replace(/[,\s%£$]/g, ""), v = Number(raw), a = p[1]();
      if (!raw || !Number.isFinite(v)) return tell("bad", "Enter a number, such as 12.5.");
      if (Math.abs(v - a) <= Math.abs(a) * p[2] + 1e-9) { Store.put(`a_${m.id}_${i}`, true); tell("ok", "Right. Compare your method with the working."); ans.hidden = false; f.querySelector("[data-w]").textContent = "Hide the working"; tally(); }
      else tell("bad", Math.abs(v / a) > 10 || Math.abs(v / a) < .1 ? "Not close yet. Check the units and the size of your answer." : v > a ? "Too high. Try again." : "Too low. Try again.");
    };
    f.querySelector("[data-w]").onclick = e => { ans.hidden = !ans.hidden; e.currentTarget.textContent = ans.hidden ? "Show the working" : "Hide the working"; };
  });
  tally();
}

// The bars that count down to a motorway exit: one for each question left, then the month's number in yellow.
const countdown = (left, n, passed) => left ? `<svg viewBox="0 0 64 100"><rect width="64" height="100" rx="9" fill="#0a4fa3"/><rect x="5" y="5" width="54" height="90" rx="5" fill="none" stroke="#fff" stroke-width="3"/>${[...Array(left).keys()].map(i => `<path d="M14 ${72 - i * 23}L50 ${56 - i * 23}V${68 - i * 23}L14 ${84 - i * 23}z" fill="#fff"/>`).join("")}</svg>` : `<span class="patch${passed ? " done" : ""}">${n}</span>`;
// A check question. A wrong answer gives its reason and closes the question. Asking again puts the answers in a new order.
function question(host, answers, won) {
  const ask = () => {
    choice(host, answers, ok => {
      if (ok) return won();
      host.querySelectorAll(".opts button").forEach(b => { b.disabled = true; });
      host.insertAdjacentHTML("beforeend", `<div class="row"><button type="button" class="again">Ask me again</button></div>`);
      host.querySelector(".again").onclick = () => { ask(); host.querySelector("button").focus(); };
    });
  };
  ask();
}
// On a phone, the longer sections fold down to their headings. Following a link to one opens it.
function fold(el) {
  const h = el.querySelector("h2"), d = document.createElement("details"), s = document.createElement("summary"), t = h.nextElementSibling, body = document.createElement("div");
  d.className = "fold"; s.append(h); if (t && t.classList.contains("tm")) s.append(t); body.append(...el.childNodes); d.append(s, body); el.append(d);
}

function lesson(m) {
  const nx = COURSE[m.n], pv = COURSE[m.n - 2], jump = NAMES(m), T = month(m), core = T.page;
  main.innerHTML = `<section class="jh"><div class="wrap jm"><div><div class="row"><span class="patch${done(m) ? " done" : ""}" id="jp" aria-hidden="true">${m.n}</span><h1 tabindex="-1">${m.title}</h1></div><p>${m.lead}</p>
      <div class="lvl"><p id="lvq">Open every month at</p><div class="seg" role="group" aria-labelledby="lvq">${[core, Times["p-tech"](m), Times["p-adv"](m)].map((t, i) => { const [k, v] = Object.entries(LEVELS)[i]; return `<button type="button" data-lv="${k}"><span>${v[0]}</span><small>${long(t)}</small></button>`; }).join("")}</div></div></div>
      <div class="outs"><div><h2>By the end you can</h2><ul>${m.can.map(c => `<li>${c}</li>`).join("")}</ul></div><div><h2>What it builds on</h2><p>${m.need}</p></div></div></div></section>
    <div class="jump" id="jbar"><div class="wrap jmw"><button type="button" id="jm" aria-expanded="false" aria-controls="jump"><span>On this page</span><b></b></button></div><div class="wrap scroll" id="jump"><button type="button" id="up" aria-label="Back to the top of ${m.month}, ${m.title}"><span class="patch">${m.n}</span><span class="tpt">Top of the page</span></button>${jump.map(j => `<button type="button" data-to="${j[0]}">${j[1]}</button>`).join("")}</div></div>
    <section class="wrap" id="p-walk"><div class="wkh"><h2>Step by step</h2>${time(m, "p-walk")}<p>${m.walk.intro}</p></div><ol class="walk">${m.walk.steps.map((s, i) => `<li><div class="txt"><h3><span>${i + 1}.</span> ${s[0]}</h3><p>${s[1]}</p>${s[4] ? `<p><a href="#lab-${s[4]}">Try it in the lab: ${m.sections.find(x => x.lab === s[4]).lt.replace(/^./, c => c.toLowerCase())}</a></p>` : ""}</div><div class="pic" role="img" aria-label="${s[3].replace(/"/g, "&quot;")}">${s[2]}</div></li>`).join("")}</ol></section>
    <div class="labband"><div class="wrap" id="p-ideas"><h2>Try it yourself</h2><div class="tmw">${time(m, "p-ideas")}</div>${m.sections.map(s => `<section class="les${s.wide ? " wide" : ""}"><div class="txt"><h2>${s.h}</h2>${s.p}</div>${labBox(s)}</section>`).join("")}</div></div>
    ${m.focus.length ? `<section class="wrap foc" id="p-focus"><div class="tmw">${time(m, "p-focus")}</div>${m.focus.map(f => `<div class="fx${f.lab && f.t ? "" : " one"}"><div class="txt"><h2>${f.h}</h2>${f.p}</div>${f.t ? cells(f.t) : ""}${f.lab && !f.t ? labBox(f) : ""}<div class="txt aft">${f.after}${f.src ? `<ul class="src">${f.src.map(link).join("")}</ul>` : ""}</div>${f.lab && f.t ? labBox(f) : ""}</div>`).join("")}</section>` : ""}
    <section class="band" id="p-depth"><div class="wrap check"><h2>More depth</h2>${time(m, "p-depth")}<div class="cols">${m.more.map(d => `<div><h3>${d[0]}</h3><p>${d[1]}</p></div>`).join("")}</div></div></section>
    <section class="wrap check" id="p-tech"><h2>The technical layer</h2>${time(m, "p-tech")}<div class="cols">${m.maths.map(d => `<div class="mth"><h3>${d[0]}</h3><div>${d[1]}</div></div>`).join("")}</div>
      <div class="prog"><div><h3>Run it yourself</h3><p>${m.code[1]}</p><p class="note">Python 3${m.id === "transformer" ? " with numpy" : ", with no extra packages"}. <a href="code/${m.code[0]}.py">Open ${m.code[0]}.py</a></p><div class="row"><button type="button" id="ccp">Copy the program</button></div></div><div><pre tabindex="0" aria-label="Program"><code id="cd">Loading the program.</code></pre><h3>What it prints</h3><pre tabindex="0" aria-label="Output"><code id="co"></code></pre></div></div>
      <div class="cols"><div><h3>Papers and primary sources</h3><ul class="src">${m.papers.map(link).join("")}</ul></div><div><h3>Still being argued about</h3><ul class="src">${m.open.map(o => `<li>${o}</li>`).join("")}</ul></div></div></section>
    <section class="wrap check adv" id="p-adv"><details id="adv"><summary><span><b>Level 400</b><span class="note">Optional, for experts. It doesn't count towards passing the month. About ${long(Times["p-adv"](m))}.</span></span></summary>
      <p class="pre">You'll need: ${m.adv.need}</p><div class="cols">${m.adv.topics.map(d => `<div class="mth"><h3>${d[0]}</h3><div>${d[1]}</div></div>`).join("")}</div>
      <div class="prog"><div><h3>Run it yourself</h3><p>${m.adv.code[1]}</p><p class="note">Python 3${m.adv.code[2] ? " with " + m.adv.code[2] : ", with no extra packages"}. <a href="code/advanced/${m.adv.code[0]}.py">Open ${m.adv.code[0]}.py</a></p><div class="row"><button type="button" id="acp">Copy the program</button></div></div><div><pre tabindex="0" aria-label="Advanced program"><code id="ad">Loading the program.</code></pre><h3>What it prints</h3><pre tabindex="0" aria-label="Advanced program output"><code id="ao"></code></pre></div></div>
      <h3 class="ah">Work it out</h3><p class="note" id="as" role="status"></p>${m.adv.probs.map((p, i) => `<form class="pb" data-p="${i}"><p id="pq${i}">${p[0]}</p><div class="row"><input type="text" inputmode="decimal" autocomplete="off" id="pi${i}" aria-label="Your answer to problem ${i + 1}" aria-describedby="pq${i}">${p[3] ? `<span class="un">${p[3]}</span>` : ""}<button type="submit">Check</button><button type="button" data-w="${i}">Show the working</button></div><p class="say" role="status"></p><div class="ans" hidden>${p[4]}</div></form>`).join("")}
      <h3 class="ah">Design brief</h3><p>${m.adv.brief[0]}</p><details class="pts"><summary>What a strong answer covers</summary><ul>${m.adv.brief[1].map(x => `<li>${x}</li>`).join("")}</ul></details>
      <h3 class="ah">Papers</h3><ul class="src">${m.adv.papers.map(p => link([p[0], A + p[1]])).join("")}</ul></details></section>
    <section class="band" id="p-plan"><div class="wrap check"><h2>Your four weeks</h2><div class="parts four">${m.weeks.map((w, i) => check(`it_${m.id}_${i}`, `<b>Week ${i + 1}</b><br>${w}`, Store.get(`it_${m.id}_${i}`, false))).join("")}</div>
      <h3>Where the time goes</h3><table class="tms"><tbody>${T.parts.map(x => `<tr><td>${x[0]}</td><td>${long(x[1])}</td></tr>`).join("")}<tr><td><b>The whole month</b></td><td><b>${long(T.total)}</b></td></tr></tbody></table>
      <p style="max-width:72ch">That is about ${long(five(T.total / 4))} a week${T.total > 660 ? ", which is the fullest month of the year, so start early or let it run into the free week" : ", so three hours leaves you some slack"}. The rest of the watch and read lists and Level 400 are extra. ${m.n % 3 ? "" : `<b>After ${m.month}, take a catch-up week.</b> Nothing new is planned for it, so finish what slipped or rest.`}</p><p style="max-width:72ch">Building <a href="#project/pj-${m.id}">the year-long project</a>? This month: ${m.project[0].charAt(0).toLowerCase() + m.project[0].slice(1)}.</p></div></section>
    <section class="wrap check" id="p-check"><div class="cd"><div id="count" aria-hidden="true"></div><div><h2>Check yourself</h2>${time(m, "p-check")}<p id="qstat" class="say" role="status"></p></div></div>${m.quiz.map((q, i) => `<div class="q"><h3>${q.q}</h3><div id="q${i}"></div></div>`).join("")}</section>
    <section class="band" id="p-judge"><div class="wrap check"><h2>Judgement call</h2>${time(m, "p-judge")}<p class="case">${m.judge.s}</p><p class="note">There is no single right answer, and it doesn't count towards passing the month.</p><div id="jb" class="jud"></div></div></section>
    <section id="p-explain"><div class="wrap check"><h2>Explain it back</h2>${time(m, "p-explain")}<p class="note">To pass the month, answer the three questions above, then write this from memory and compare it.</p><div class="explain"><p><label for="ex">${m.explain.ask}</label></p><textarea id="ex" rows="7"></textarea>
      <div class="row"><button type="button" class="pri" id="cmp">Compare with the key points</button><button type="button" id="ask">Copy a marking prompt</button></div><div id="pts" role="status"></div><p class="note">The marking prompt works in any AI assistant. It contains your answer and the key points.</p></div></div></section>
    <section class="band" id="p-more"><div class="wrap check"><h2>Watch and read</h2><p style="max-width:66ch">The first in each list is counted in this month's time. The others are extra, for when something catches your interest.</p>
      <div class="cols"><div><h3>Watch</h3><ul class="src lib">${m.watch.map(piece).join("")}</ul></div><div><h3>Read</h3><ul class="src lib">${m.read.map(piece).join("")}</ul></div></div>
      ${m.src.length ? `<h3>Documentation and evidence</h3><ul class="src">${m.src.map(link).join("")}</ul>` : ""}<h3>Take it with you</h3><p style="max-width:66ch">The notes hold this month's text, words, recall questions and sources, along with anything you've written here.</p><div class="row"><button type="button" id="dn">Download ${m.month}'s study notes</button></div></div></section>
    <section class="next"><div class="wrap">${pv ? `<a class="btn" href="#${pv.id}">Back to ${pv.month}</a>` : `<a class="btn" href="#map">Back to the map</a>`}<a class="btn pri" href="#${nx ? nx.id : "recall"}">${nx ? `${nx.month}: ${nx.title}` : "Go to recall"}</a></div></section>`;
  // One broken lab must not take the lesson down with it.
  labsOf(m).forEach(s => { const b = main.querySelector(`#lab-${s.lab} .box`); try { Labs[s.lab](b); } catch (e) { console.error(s.lab, e); b.textContent = "This lab didn't load. Refresh the page to try again."; } });
  main.querySelectorAll("[data-to]").forEach(b => b.onclick = () => jumpTo(b.dataset.to));
  if (innerWidth < 760) main.querySelectorAll("#p-focus .fx, #p-depth .wrap, #p-tech").forEach(fold);
  $("jm").onclick = () => menu(!$("jbar").classList.contains("open"));
  $("jbar").onkeydown = e => { if (e.key === "Escape" && $("jbar").classList.contains("open")) { menu(false); $("jm").focus(); } };
  $("up").onclick = () => { menu(false); scrollTo(0, 0); main.querySelector("h1").focus({ preventScroll: true }); };
  levels(true); judgement(m); $("dn").onclick = () => save(`${m.n}-${m.id}-notes.md`, notes(m));
  main.querySelectorAll("[id^=it_]").forEach(c => c.onchange = () => Store.put(c.id, c.checked));
  const program = (file, code, out) => { const get = x => fetch(`code/${file}.${x}?v=${V}`).then(r => r.ok ? r.text() : Promise.reject(r.status)); Promise.all([get("py"), get("txt")]).then(([p, o]) => { if (page === m.id) { $(code).textContent = p; $(out).textContent = o; } }, () => { if (page === m.id) $(code).textContent = "The program didn't load. Use the link to open it."; }); };
  program(m.code[0], "cd", "co"); advanced(m, program);
  $("ccp").onclick = e => copy($("cd").textContent, e.currentTarget);
  const status = () => { const k = m.quiz.filter((_, i) => Store.get(`q_${m.id}_${i}`, false)).length; $("qstat").innerHTML = done(m) ? "Passed. Its recall cards are in your deck." : k === m.quiz.length ? `All ${k} right. Now <button type="button" class="lk" id="toex">explain it back</button> to pass the month.` : `${k} of ${m.quiz.length} answered correctly.`; if ($("toex")) $("toex").onclick = () => jumpTo("p-explain"); $("count").innerHTML = countdown(m.quiz.length - k, m.n, done(m)); ["jp", "up"].forEach(x => { const b = $(x); (b.querySelector(".patch") || b).classList.toggle("done", done(m)); }); nav(); };
  m.quiz.forEach((q, i) => question($("q" + i), q.a, () => { Store.put(`q_${m.id}_${i}`, true); status(); }));
  status();
  const ex = $("ex"), key = "ex_" + m.id, early = () => { if (ex.value.trim().length >= 40) return false; $("pts").innerHTML = `<p class="say">Write a few sentences first. Struggling to recall it is what makes it stick.</p>`; return true; };
  ex.value = Store.get(key, ""); ex.oninput = () => Store.put(key, ex.value);
  $("cmp").onclick = () => {
    if (early()) return; const enough = ex.value.trim().length >= ENOUGH, was = done(m); if (enough) { Store.put("x_" + m.id, true); status(); }
    $("pts").innerHTML = `<p class="say">Did you cover these?</p><ul>${m.explain.points.map(p => `<li>${p}</li>`).join("")}</ul>` + (was ? "" : done(m) ? `<p class="say ok">You've passed ${m.month}.</p><div class="row"><a class="btn pri" href="#${nx ? nx.id : "recall"}">${nx ? `Go to ${nx.month}: ${nx.title}` : "Go to recall"}</a></div>` : enough ? `<p class="note">That's the explanation done. Answer the three questions in the check to pass the month.</p>` : `<p class="note">To pass the month, write a little more: two or three full sentences, then compare again.</p>`);
  };
  $("ask").onclick = e => { if (!early()) copy(`Mark my explanation. I wrote it from memory while learning about AI.\n\nQuestion: ${m.explain.ask}\n\nKey points: ${m.explain.points.join(" ")}\n\nMy answer:\n${ex.value}\n\nIn under 150 words, say what is right, then the most important thing that is missing or wrong, then ask me one question that tests whether I really understand it. Be direct and don't flatter me.`, e.currentTarget); };
}

function recall() {
  const list = due(), inDeck = cards().filter(c => Store.get(c.key) || done(c.m));
  const counts = GAPS.map((_, b) => inDeck.filter(c => (Store.get(c.key) || [0])[0] === b).length), mx = Math.max(1, ...counts);
  const boxes = `<h2>Your deck</h2><div class="boxes" role="img" aria-label="${GAPS.map((g, i) => `${counts[i]} cards on a ${g} day gap`).join(", ")}">${GAPS.map((g, i) => `<div><b>${counts[i]}</b><i style="height:${Math.round(counts[i] / mx * 50) + 2}px"></i>${g} day${g > 1 ? "s" : ""}</div>`).join("")}</div>`;
  if (!list.length) {
    const nextDue = Math.min(...inDeck.map(c => (Store.get(c.key) || [0, Infinity])[1])), up = nextUp() || COURSE[0];
    main.innerHTML = `<div class="wrap"><section class="flash"><h1 tabindex="-1">${inDeck.length ? "Nothing due" : "No cards yet"}</h1><p>${inDeck.length ? `Your next card is due on ${new Date(nextDue).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })}.` : "Pass a month and its cards appear here."}</p><a class="btn pri" href="#${up.id}">Go to ${up.month}</a>${inDeck.length ? boxes : ""}</section></div>`;
    return;
  }
  const c = list[0], box = (Store.get(c.key) || [0])[0];
  main.innerHTML = `<div class="wrap"><section class="flash"><h1 tabindex="-1">Recall</h1><p class="note">${list.length} due. From ${c.m.month}, ${c.m.title.toLowerCase()}.</p><p class="cardq">${c.q}</p><p>Say your answer out loud before you look.</p><div class="row"><button type="button" class="pri" id="rev">Show the answer</button></div><div id="ra" role="status"></div>${boxes}</section></div>`;
  $("rev").onclick = e => {
    e.currentTarget.parentNode.hidden = true;
    $("ra").innerHTML = `<div class="ans">${c.a}</div><div class="row" style="margin-top:16px"><button type="button" class="pri" id="yes">I knew it</button><button type="button" id="no">I didn't</button></div>`;
    const mark = b => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + GAPS[b]); Store.put(c.key, [b, d.getTime()]); nav(); recall(); ($("rev") || main.querySelector("h1")).focus(); };
    $("yes").onclick = () => mark(Store.get(c.key) ? Math.min(box + 1, 4) : 0); $("no").onclick = () => mark(0);
    $("yes").focus();
  };
}

function glossary() {
  main.innerHTML = `<div class="wrap check"><h1 tabindex="-1">Glossary</h1><div class="fl" style="max-width:420px"><label for="gq">Find a term</label><input type="text" id="gq" autocomplete="off"></div><p class="note" id="gc" role="status"></p><dl class="glo"></dl></div>`;
  const show = () => { const q = $("gq").value.trim().toLowerCase(), g = GLOSSARY.filter(t => (t[0] + " " + t[1]).toLowerCase().includes(q)); $("gc").textContent = g.length ? `${g.length} terms` : "No match. Try a shorter word."; main.querySelector("dl").innerHTML = g.map(t => { const m = COURSE.find(x => x.id === t[2]); return `<div><dt>${t[0]}</dt><dd>${t[1]} <a href="#${m.id}">${m.month}</a></dd></div>`; }).join(""); };
  $("gq").oninput = show; show();
}

// A tab can stay open for days. When it's looked at again, check for a newer release, then load it on the next page change, so nobody is interrupted.
const V = (document.currentScript.src.match(/v=(\w+)/) || [])[1]; let newer = null;
const update = () => { try { if (!newer || sessionStorage.getItem("updated-to") === newer) return false; sessionStorage.setItem("updated-to", newer); } catch { return false; } location.reload(); return true; };
const look = () => fetch("index.html", { cache: "no-cache" }).then(r => r.ok ? r.text() : "").then(t => { const v = (t.match(/app\.js\?v=(\w+)/) || [])[1]; if (v && V && v !== V) { newer = v; if (page === "map") update(); } }).catch(() => {});
document.addEventListener("visibilitychange", () => { if (!document.hidden) look(); });

let page = null;
const PAGES = { recall, glossary, project: () => projectPage(main), progress: () => trackerPage(main, done), map: home };
function route(e) {
  if (e && update()) return;
  const [h, sub] = location.hash.slice(1).split("/"), lab = h.startsWith("lab-") && LT.find(l => l[0] === h.slice(4)), m = COURSE.find(x => x.id === (lab ? lab[1] : h)), want = m ? m.id : PAGES[h] ? h : "map";
  if (want !== page || !m) { page = want; m ? lesson(m) : PAGES[want](); }
  nav();
  document.title = (m ? m.title + ", " : want === "map" ? "" : main.querySelector("h1").textContent + ", ") + "A year of AI";
  const to = lab ? h : sub && /^p[-j]/.test(sub) && $(sub) ? sub : m && level() !== "ideas" ? LEVELS[level()][1] : null;
  if (to && to !== "p-walk") { const go = () => jumpTo(to); go(); requestAnimationFrame(go); if (e) { const t = $(to).querySelector("h1,h2,h3,summary"); if (t.tagName !== "SUMMARY") t.tabIndex = -1; t.focus({ preventScroll: true }); } }
  else if (e) { scrollTo(0, 0); main.querySelector("h1").focus({ preventScroll: true }); }
  if (m) place(m);
}
// Remembers the section in view, for the Resume button.
const section = m => { let at = "p-walk"; NAMES(m).forEach(([id]) => { const x = $(id); if (x && x.getBoundingClientRect().top < innerHeight * .4) at = id; }); return at; };
// Marks the section in view on the bar, and keeps it in sight when the bar is wider than the screen.
function mark(m = COURSE.find(x => x.id === page)) {
  const bar = $("jump"); if (!m || !bar) return; const b = bar.querySelector(`[data-to="${section(m)}"]`); if (b.hasAttribute("aria-current")) return;
  bar.querySelectorAll("[aria-current]").forEach(x => x.removeAttribute("aria-current")); b.setAttribute("aria-current", "true"); $("jm").querySelector("b").textContent = b.textContent; bar.scrollLeft = b.offsetLeft - (bar.clientWidth - b.offsetWidth) / 2;
}
function place(m = COURSE.find(x => x.id === page)) {
  if (!m) return; const at = section(m); mark(m);
  const was = Store.get("last"); if (!was || was.m !== m.id || was.s !== at) Store.put("last", { m: m.id, s: at });
}
let wait, tick; addEventListener("scroll", () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; mark(); }); clearTimeout(wait); wait = setTimeout(place, 250); }, { passive: true });
Store.onFail(bad => { $("nosave").innerHTML = bad ? `<p class="wrap"><b>Your progress isn't being saved.</b> This browser is blocking storage or has run out of space. You can carry on, but copy a backup from the <a href="#progress">progress page</a> before you close this tab.</p>` : ""; });
Store.check();
$("skip").onclick = e => { e.preventDefault(); main.focus(); };
// The menu on small screens closes after a choice, a tap elsewhere or Escape.
const shut = focus => { const d = document.querySelector(".menu[open]"); if (d) { d.open = false; if (focus) d.querySelector("summary").focus(); } };
addEventListener("click", e => { if (!e.target.closest(".menu") || e.target.closest(".menu a")) shut(); });
addEventListener("keydown", e => { if (e.key === "Escape") shut(true); });
addEventListener("hashchange", route);
route();
}
