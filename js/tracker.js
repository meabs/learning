// The progress page: weekly time, tasks for each month, course progress, and moving progress between devices.
// Each log entry is its own saved item (log_<time>). Removing one saves null.
const YEAR = Math.max(2027, new Date().getFullYear());
const Track = {
  entries: () => Store.keys("log_").map(k => ({ k, ...Store.get(k) })).filter(e => e.d && typeof e.h === "number").sort((a, b) => a.d === b.d ? (a.k < b.k ? 1 : -1) : a.d < b.d ? 1 : -1),
  hours: (from, to) => Track.entries().filter(e => e.d >= from && e.d <= to).reduce((a, e) => a + e.h, 0),
  month: m => Track.entries().filter(e => e.w === m.id).reduce((a, e) => a + e.h, 0),
  day: d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`,
  hm: h => `${+h.toFixed(2)} h`,
  tasks: m => m.weeks.filter((_, i) => Store.get(`it_${m.id}_${i}`, false)).length
};

// Optional problems solved. Shown on the page, but never part of passing a month.
const solved = m => m.adv.probs.filter((_, i) => Store.get(`a_${m.id}_${i}`, false)).length;
function trackerPage(main, passed) {
  // Time goes to the month last opened, unless the course's own calendar has started.
  const now = new Date(), at = now.getFullYear() === YEAR ? COURSE[now.getMonth()].id : (Store.get("last") || {}).m;
  main.innerHTML = `<section class="jh"><div class="wrap"><h1 tabindex="-1">Your progress</h1><div class="big" id="tt"></div></div></section>
    <div class="wrap trk"><section><h2>Log some time</h2><form id="tf" class="box"><div class="fl"><label for="tw">What you worked on</label><select id="tw">${COURSE.map(m => `<option value="${m.id}"${m.id === at ? " selected" : ""}>${m.title}</option>`).join("")}<option value="other">Something else</option></select></div>
      <div class="ctl"><div class="fl"><label for="th">Hours</label><input type="number" id="th" min="0.25" max="12" step="0.25" value="1" inputmode="decimal" required></div><div class="fl"><label for="td">Date</label><input type="date" id="td" value="${Track.day(now)}" required></div></div>
      <div class="fl"><label for="tn">Note, if you want one</label><input type="text" id="tn" maxlength="200" autocomplete="off"></div><div class="row"><button class="pri">Log this time</button></div><p id="tm" class="say" role="status"></p></form></section>
      <section><h2>The last eight weeks</h2><div id="tk"></div>${range("tg", "Weekly target", 1, 15, 1, Store.get("goal", 3))}</section></div>
    <section class="band"><div class="wrap check"><h2>Month by month</h2><ul class="set mon" id="tq"></ul></div></section>
    <section class="wrap check"><h2>Recent entries</h2><ul class="set" id="te"></ul></section>
    <section class="wrap check" style="padding-top:0"><h2>Your study notes</h2><p style="max-width:66ch">One document with every month's notes, and everything you've written.</p><div class="row"><button type="button" id="dall">Download all my notes</button></div></section>
    <section class="wrap check" style="padding-top:0"><h2>Move to another device</h2><p style="max-width:66ch">Your progress is kept in this browser and nowhere else. Clearing your browsing data deletes it, so copy a backup now and then. Paste it on another device to carry on there. Restoring merges the two and keeps the newest of each item.</p>
      <div class="row"><button type="button" class="pri" id="bk">Copy my backup</button></div><div class="fl" style="max-width:66ch"><label for="bi">Paste a backup here</label><textarea id="bi" rows="4" spellcheck="false"></textarea></div><div class="row"><button type="button" id="br2">Restore from this backup</button></div><p id="bm" class="say" role="status"></p></section>`;
  const $ = id => document.getElementById(id), label = Object.fromEntries(COURSE.map(m => [m.id, m.title]));
  let touched = false;
  const show = () => {
    const E = Track.entries(), goal = num(main, "tg"), total = E.reduce((a, e) => a + e.h, 0), t = COURSE.reduce((a, m) => a + Track.tasks(m), 0); out(main, "tg", goal + " h");
    const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - (now.getDay() + 6) % 7); // weeks run Monday to Sunday
    const W = [...Array(8)].map((_, i) => { const a = new Date(mon); a.setDate(a.getDate() - 7 * (7 - i)); const b = new Date(a); b.setDate(b.getDate() + 6); return { a, h: Track.hours(Track.day(a), Track.day(b)) }; });
    $("tt").innerHTML = `<div><b>${COURSE.filter(passed).length} of 12</b>months passed</div><div><b>${t} of ${COURSE.length * 4}</b>weekly tasks done</div><div><b>${+W[7].h.toFixed(2)} of ${goal}</b>hours this week</div><div><b>${+total.toFixed(2)}</b>hours in total</div>`;
    const mx = Math.max(goal, ...W.map(w => w.h));
    $("tk").innerHTML = `<div class="boxes wk" style="--goal:${Math.round(goal / mx * 110)}px">${W.map(w => `<div><b>${+w.h.toFixed(2)}</b><i class="${w.h >= goal ? "hit" : ""}" style="height:${Math.round(w.h / mx * 110) + 2}px"></i>${w.a.getDate()}<br>${w.a.toLocaleDateString("en-GB", { month: "short" })}</div>`).join("")}</div>
      <p class="say">${!E.length ? "Nothing logged yet. Your first entry starts the chart." : W[7].h >= goal ? "You've reached this week's target." : W[7].h ? `${Track.hm(goal - W[7].h)} to go this week.` : W[6].h ? "Nothing yet this week. Even 20 minutes of recall cards counts." : "Two quiet weeks. Pick one lab and start there."}</p><p class="note">Three hours a week covers everything except Level 400. Add one more for that. The line is your target, and weeks that reach it turn yellow.</p>`;
    $("tq").innerHTML = COURSE.map(m => { const k = Track.tasks(m), h = Track.month(m), q = m.quiz.filter((_, i) => Store.get(`q_${m.id}_${i}`, false)).length, fresh = !k && !q && !solved(m) && !["ex_", "j_", "pj_"].some(x => Store.get(x + m.id)); return `<li><span class="patch${passed(m) ? " done" : ""}" data-mo="${m.id}">${m.n}</span><span><a href="#${m.id}">${m.month}: ${m.title}</a><br><span class="note">${fresh ? "Not started" : `${k} of 4 weekly tasks, ${q} of ${m.quiz.length} check questions, ${passed(m) || Store.get("x_" + m.id) ? "explained back" : "not explained back yet"}${Store.get("j_" + m.id) ? ", judgement call made" : ""}${Store.get("pj_" + m.id) ? ", project milestone done" : ""}${solved(m) ? `, ${solved(m)} of ${m.adv.probs.length} level 400 problems` : ""}`}</span></span><span class="mb"><span class="t"><i class="${passed(m) ? "y" : ""}" style="width:${(k + q) / (4 + m.quiz.length) * 100}%"></i></span><b>${h ? Track.hm(h) : passed(m) ? "passed" : ""}</b></span></li>`; }).join("");
    $("te").innerHTML = E.length ? E.slice(0, 60).map(e => `<li><span>${esc(label[e.w] || "Something else")}<br><span class="note">${new Date(e.d + "T12:00").toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" })}${e.n ? ". " + esc(e.n) : ""}</span></span><span class="row" style="align-items:center"><b>${Track.hm(e.h)}</b><button type="button" data-k="${esc(e.k)}" aria-label="Remove ${Track.hm(e.h)} on ${esc(e.d)}">Remove</button></span></li>`).join("") : `<li><span>Entries appear here as you log them.</span></li>`;
  };
  $("td").oninput = () => { touched = true; };
  $("tg").oninput = () => { Store.put("goal", num(main, "tg")); show(); };
  $("tf").onsubmit = e => {
    e.preventDefault(); const h = +$("th").value, d = touched ? $("td").value : Track.day(new Date()); if (!(h > 0) || !d) return;
    Store.put("log_" + Date.now(), { d, h, w: $("tw").value, n: $("tn").value.trim() }); $("tn").value = ""; $("tm").textContent = `Logged ${Track.hm(h)}.`; show();
  };
  $("te").onclick = e => { const b = e.target.closest("[data-k]"); if (b) { Store.put(b.dataset.k, null); $("tm").textContent = "Entry removed."; show(); } };
  $("bk").onclick = e => { $("bi").value = Store.backup(); copy(Store.backup(), e.currentTarget); $("bm").textContent = "The same text is in the box below, in case copying is blocked."; };
  $("br2").onclick = () => { const r = Store.restore($("bi").value), items = n => `${n} item${n > 1 ? "s" : ""}`;
    $("bm").textContent = !r ? "That isn't a complete backup. Copy the whole text and try again." : (r.changed ? `Restored ${items(r.changed)}.` : r.skipped ? "Nothing was restored." : "Everything in that backup is already here.") + (r.skipped ? ` Left out ${items(r.skipped)} that this course doesn't recognise.` : "") + (r.saved ? "" : " This browser couldn't save them, so they will go when you close the page.");
    if (r && r.changed) { $("tg").value = Store.get("goal", 3); show(); }
  };
  $("dall").onclick = () => save("year-of-ai-notes.md", COURSE.map(notes).join("\n\n"));
  show();
  return show;
}
