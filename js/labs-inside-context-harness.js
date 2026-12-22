// Labs for February (transformers), March (context) and April (coding harnesses), plus helpers used by later months.

// Sorting game. items: [text, index of the right label, why]. labels: button texts. end: closing line.
function sorter(el, items, labels, end) {
  let i = 0, right = 0;
  const show = () => {
    if (i === items.length) {
      el.innerHTML = `<p class="case">${right} of ${items.length} right.</p><p>${end}</p><div class="row"><button type="button" data-re>Sort them again</button></div>`;
      el.querySelector("[data-re]").onclick = () => { i = right = 0; show(); }; return;
    }
    el.innerHTML = `<p class="note">${i + 1} of ${items.length}</p><p class="case">${items[i][0]}</p><div class="opts">${labels.map((l, k) => `<button type="button" data-v="${k}">${l}</button>`).join("")}</div><p class="say" role="status"></p><div class="row"><button type="button" class="pri" data-nx hidden>${i === items.length - 1 ? "Finish" : "Next"}</button></div>`;
    el.querySelector(".opts").onclick = e => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      const ok = +b.dataset.v === items[i][1]; if (ok) right++; else b.classList.add("wrong");
      el.querySelectorAll(".opts button").forEach(x => { x.disabled = true; if (+x.dataset.v === items[i][1]) x.classList.add("right"); });
      el.querySelector(".say").textContent = items[i][2]; el.querySelector("[data-nx]").hidden = false;
    };
    el.querySelector("[data-nx]").onclick = () => { i++; show(); };
  };
  show();
}
// BM25 keyword ranking, the standard scoring behind most keyword search.
const STOP = new Set("a an and are at by can do does for from i if in is it its me my of on or our the to we what when which who with you your".split(" "));
const terms = t => (t.toLowerCase().match(/[a-z0-9]+(?:-[a-z0-9]+)*/g) || []).filter(w => !STOP.has(w));
function bm25(query, docs) {
  const D = docs.map(terms), avg = D.reduce((a, d) => a + d.length, 0) / D.length, q = [...new Set(terms(query))];
  return D.map((d, i) => ({ i, s: q.reduce((a, w) => {
    const f = d.filter(x => x === w).length, n = D.filter(x => x.includes(w)).length;
    return f ? a + Math.log(1 + (D.length - n + .5) / (n + .5)) * f * 2.2 / (f + 1.2 * (.25 + .75 * d.length / avg)) : a;
  }, 0) })).sort((a, b) => b.s - a.s || a.i - b.i);
}
const textBox = (id, label, value, rows = 3) => `<div class="fl"><label for="${id}">${label}</label><textarea id="${id}" rows="${rows}">${esc(value)}</textarea></div>`;

Labs.bpe = el => {
  el.innerHTML = `${textBox("bt", "Text to learn from", "low lower lowest slow slower slowest new newer newest")}
    <div class="toks flat" aria-live="polite"></div><p class="say" role="status"></p>
    <div class="row"><button type="button" class="pri" data-n="1">Merge the top pair</button><button type="button" data-n="5">Merge five</button><button type="button" data-n="0">Start again</button></div><p class="note" id="bv"></p>`;
  let words, made, last;
  const start = () => { words = el.querySelector("#bt").value.slice(0, 400).split(/\s+/).filter(Boolean).map(w => [...w]); made = []; last = ""; };
  const top = () => { const c = new Map(); words.forEach(w => { for (let i = 1; i < w.length; i++) { const k = w[i - 1] + "\u0000" + w[i]; c.set(k, (c.get(k) || 0) + 1); } }); let b = null; c.forEach((n, k) => { if (n > 1 && (!b || n > b[1])) b = [k, n]; }); return b; };
  const merge = () => { const b = top(); if (!b) return false; const [x, y] = b[0].split("\u0000");
    words = words.map(w => { const o = []; for (let i = 0; i < w.length; i++) if (w[i] === x && w[i + 1] === y) { o.push(x + y); i++; } else o.push(w[i]); return o; });
    made.push(x + y); last = `Joined “${x}” and “${y}”, a pair seen ${b[1]} times.`; return true; };
  const show = () => {
    const n = words.reduce((a, w) => a + w.length, 0), next = top();
    el.querySelector(".toks").innerHTML = words.map(w => `<span class="wd">${w.map(t => `<span class="tk${made.includes(t) ? " new" : ""}">${esc(t)}</span>`).join("")}</span>`).join("");
    el.querySelector(".say").textContent = `${n} tokens. ${last || "Every letter is its own token to begin with."}${next ? "" : " No pair appears twice, so training stops here."}`;
    el.querySelector("#bv").textContent = made.length ? "Learned pieces, in order: " + made.join(", ") + "." : "";
    el.querySelectorAll("[data-n]").forEach(b => { if (+b.dataset.n) b.disabled = !next; });
  };
  el.oninput = () => { start(); show(); };
  el.onclick = e => { const b = e.target.closest("[data-n]"); if (!b) return; let n = +b.dataset.n; if (!n) start(); while (n-- > 0 && merge()); show(); };
  start(); show();
};

Labs.embed = el => {
  const W = [["king", 8], ["queen", 17], ["prince", 26], ["horse", 62], ["dog", 80], ["cat", 90], ["apple", 130], ["bread", 141], ["cheese", 152], ["loan", 212], ["money", 222], ["bank", 243], ["river", 266], ["water", 277]];
  let sel = "bank";
  el.innerHTML = `<svg class="plot" role="img" aria-label="Words drawn as arrows. Words with similar meanings point in similar directions."></svg><p class="say" role="status"></p><div class="row tight">${W.map(w => `<button type="button" data-w="${w[0]}">${w[0]}</button>`).join("")}</div><p class="note">Directions placed by hand to show the idea. Real ones are learned.</p>`;
  const paint = plot(el.querySelector("svg"), 330, (w, h) => {
    const R = Math.min(w / 2 - 66, h / 2 - 32), cx = w / 2, cy = h / 2, a = W.find(x => x[0] === sel)[1];
    return W.map(x => { const r = x[1] * Math.PI / 180, X = cx + R * Math.cos(r), Y = cy - R * Math.sin(r), c = Math.cos((x[1] - a) * Math.PI / 180), on = x[0] === sel, near = c > .85;
      return `<line x1="${cx}" y1="${cy}" x2="${X}" y2="${Y}" stroke="${near ? "var(--link)" : "var(--line)"}" stroke-width="${on ? 6 : near ? 4 : 1.5}"/><circle cx="${X}" cy="${Y}" r="${on ? 9 : 6}" fill="${on ? "var(--yellow)" : near ? "var(--link)" : "var(--line)"}" stroke="${on ? "#000" : "none"}" stroke-width="2"/><text x="${cx + (R + 14) * Math.cos(r)}" y="${cy - (R + 16) * Math.sin(r) + 5}" font-size="15" font-weight="${near ? 800 : 400}" text-anchor="${Math.cos(r) > .03 ? "start" : Math.cos(r) < -.03 ? "end" : "middle"}">${x[0]}</text>`; }).join("");
  });
  const show = () => {
    const a = W.find(x => x[0] === sel)[1], s = W.filter(x => x[0] !== sel).map(x => [x[0], Math.cos((x[1] - a) * Math.PI / 180)]).sort((p, q) => q[1] - p[1]);
    el.querySelectorAll("[data-w]").forEach(b => b.setAttribute("aria-pressed", b.dataset.w === sel));
    el.querySelector(".say").textContent = `Closest to “${sel}”: ${s[0][0]} (${s[0][1].toFixed(2)}), ${s[1][0]} (${s[1][1].toFixed(2)}).` + (sel === "bank" ? " It sits between money and water, because one arrow has to cover both meanings." : " A score of 1 means the same direction.");
    paint();
  };
  el.onclick = e => { const b = e.target.closest("[data-w]"); if (b) { sel = b.dataset.w; show(); } }; show();
};

Labs.size = el => {
  const big = n => n >= 1e12 ? (n / 1e12).toFixed(1) + " trillion" : n >= 1e9 ? (n / 1e9).toFixed(1) + " billion" : Math.round(n / 1e6) + " million", gb = b => b >= 1e9 ? (b / 1e9 < 10 ? (b / 1e9).toFixed(1) : Math.round(b / 1e9).toLocaleString("en-GB")) + " GB" : Math.round(b / 1e6) + " MB", B = [4, 8, 16];
  el.innerHTML = `<div class="big" id="zb"></div><div class="bars" id="zc"></div><p class="say" role="status"></p><div class="ctl">${range("zl", "Layers", 6, 120, 2, 32)}${range("zd", "Width of each vector", 512, 12288, 256, 4096)}${range("zp", "Bits for each weight", 0, 2, 1, 2)}${range("zk", "Tokens in each conversation", 1000, 128000, 1000, 8000)}${range("zu", "People at once", 1, 64, 1, 1)}</div>
    <p class="note">Classic design: 12 × layers × width² weights, plus a 100,000-word vocabulary. The cache is 2 × layers × width numbers for each token, at 16 bits. Newer designs share cache between heads and need less.</p>`;
  const show = () => {
    const L = num(el, "zl"), d = num(el, "zd"), b = B[num(el, "zp")], k = num(el, "zk"), u = num(el, "zu"), P = 12 * L * d * d + 1e5 * d, w = P * b / 8, c = 2 * L * d * 2 * k * u, t = w + c;
    out(el, "zl", L); out(el, "zd", d.toLocaleString("en-GB")); out(el, "zp", b); out(el, "zk", k.toLocaleString("en-GB")); out(el, "zu", u);
    el.querySelector("#zb").innerHTML = `<div><b>${big(P)}</b>weights</div><div><b>${gb(t)}</b>memory in all</div>`;
    el.querySelector("#zc").innerHTML = bar("Weights", w / t * 100, gb(w)) + bar("KV cache", c / t * 100, gb(c), "y");
    el.querySelector(".say").textContent = c > w ? "The conversations now need more memory than the model does." : t < 16e9 ? "This could fit on a well-equipped laptop." : t < 80e9 ? "This needs one large data-centre card." : "This has to be spread over several cards.";
  };
  el.oninput = show; show();
};

Labs.budget = el => {
  const F = [["ui", "Instructions", 1, 20, 1, 3, 1000, "thousand"], ["ut", "Tools", 0, 80, 5, 60, 500, "tools"], ["uh", "Conversation so far", 0, 100, 5, 70, 1000, "turns"], ["ud", "Passages from documents", 0, 60, 5, 40, 800, "passages"], ["ur", "Room for the answer", 1, 32, 1, 4, 1000, "thousand"]], C = ["b", "r", "y", "g", "k"], MAX = 128000;
  el.innerHTML = `<div class="bar one"><div class="t tall" role="img" aria-label="Share of the window used by each part"></div></div><ul class="set key"></ul><p class="say" role="status"></p><div class="ctl">${F.map(f => range(f[0], f[1], f[2], f[3], f[4], f[5])).join("")}</div><p class="note">A window of 128,000 tokens. Assumes 500 tokens for each tool, 1,000 for each turn and 800 for each passage.</p>`;
  const show = () => {
    const v = F.map(f => num(el, f[0]) * f[6]), s = v.reduce((a, b) => a + b, 0), scale = Math.max(s, MAX);
    F.forEach(f => out(el, f[0], num(el, f[0]) + " " + f[7]));
    el.querySelector(".t").innerHTML = v.map((x, i) => `<i class="${C[i]}" style="width:${x / scale * 100}%"></i>`).join("");
    el.querySelector(".key").innerHTML = F.map((f, i) => `<li><span><i class="sw ${C[i]}"></i>${f[1]}</span><b>${v[i].toLocaleString("en-GB")}</b></li>`).join("");
    const p = el.querySelector(".say"), over = s - MAX; p.className = "say " + (over > 0 || v[4] < 4000 ? "bad" : "ok");
    p.textContent = over > 0 ? `Over by ${over.toLocaleString("en-GB")} tokens. The biggest part is ${F[v.indexOf(Math.max(...v))][1].toLowerCase()}.` : v[4] < 4000 ? "It fits, but a long answer would be cut off." : `It fits, with ${(-over).toLocaleString("en-GB")} tokens spare. You send ${(s - v[4]).toLocaleString("en-GB")} of them on every call.`;
  };
  el.oninput = show; show();
};

Labs.search = el => {
  const D = ["To reset your password, choose Forgotten password and follow the link we send you.", "If a cash point retains your card, call us within 24 hours and we'll issue another.", "Order a replacement card in the app. Your new card arrives within five days.", "Error E-4417 means the payment service timed out. Wait ten minutes and try once more.", "Choose a password with at least twelve characters.", "Your card has a spending limit, which you can change in the app.", "A washing machine bought with us is covered for two years.", "Travel abroad: tell us before you go so payments aren't stopped."];
  const Q = [["reset password", 0], ["error E-4417", 3], ["my card got swallowed by the machine", 1]];
  el.innerHTML = `<div class="fl"><label for="sq">Search</label><input type="text" id="sq" value="reset password" autocomplete="off"></div><div class="row tight">${Q.map((q, i) => `<button type="button" data-q="${i}">${q[0]}</button>`).join("")}</div><p class="say" role="status"></p><ol class="trace"></ol><p class="note">Real keyword ranking (BM25) over eight short passages.</p>`;
  const show = () => {
    const q = el.querySelector("#sq").value, w = terms(q), r = bm25(q, D).filter(x => x.s > 0).slice(0, 4), known = Q.find(x => x[0] === q.trim()), say = el.querySelector(".say");
    el.querySelector(".trace").innerHTML = r.map(x => `<li>${D[x.i].split(/([A-Za-z0-9]+(?:-[A-Za-z0-9]+)*)/).map(t => w.includes(t.toLowerCase()) ? `<mark>${esc(t)}</mark>` : esc(t)).join("")}<br><span class="note">Score ${x.s.toFixed(2)}</span></li>`).join("");
    const at = known ? r.findIndex(x => x.i === known[1]) : -1; say.className = "say " + (known ? at === 0 ? "ok" : "bad" : "");
    say.textContent = !w.length ? "Type something to search for." : !r.length ? "Nothing matches. Keyword search needs at least one word in common." : !known ? `${r.length} passage${r.length > 1 ? "s share" : " shares"} a word with your search.` : at === 0 ? "The right passage came first." : `The passage you needed says “retains”, not “swallowed”, so it ${at < 0 ? "doesn't appear" : "comes " + ["first", "second", "third", "fourth"][at]}. A search by meaning would link the two.`;
  };
  el.oninput = show; el.onclick = e => { const b = e.target.closest("[data-q]"); if (b) { el.querySelector("#sq").value = Q[+b.dataset.q][0]; show(); } }; show();
};

Labs.compact = el => {
  const N = [["The full text of basket.js", 0], ["Decision: keep the old function name, because other teams call it", "Keeps the old name, so other teams' code still works.", "Renames the function and breaks two other teams."], ["A listing of every folder", 0], ["Still failing: test 14, empty basket with a voucher", "Starts straight on test 14.", "Reports success. Test 14 is still failing."], ["Opening messages between you and the agent", 0], ["Rule: don't touch the payments module", "Leaves the payments module alone.", "Tidies up the payments module, which nobody asked for."], ["Output from the 112 tests that passed", 0], ["Work is on the branch fix/basket-total", "Carries on using the right branch.", "Starts again on a new branch and loses an hour's work."]];
  el.innerHTML = `<div class="parts wide2">${N.map((n, i) => check("cn" + i, n[0])).join("")}</div><div class="row"><button type="button" class="pri" id="cgo">Hand over</button></div><div id="cr" role="status"></div>`;
  const count = () => N.filter((_, i) => on(el, "cn" + i)).length;
  el.oninput = () => { const full = count() >= 4; N.forEach((_, i) => { const b = el.querySelector("#cn" + i); b.disabled = full && !b.checked; }); el.querySelector("#cr").innerHTML = `<p class="note">${count()} of 4 kept.</p>`; };
  el.querySelector("#cgo").onclick = () => {
    const key = N.map((n, i) => [n, i]).filter(x => x[0][1]), good = key.filter(x => on(el, "cn" + x[1])).length;
    el.querySelector("#cr").innerHTML = `<p class="say ${good === 4 ? "ok" : "bad"}">${good === 4 ? "A clean handover. Everything you dropped can be read again from the files." : `The next worker is missing ${4 - good} thing${good === 3 ? "" : "s"} that can't be looked up.`}</p><ul class="set">${key.map(x => { const k = on(el, "cn" + x[1]); return `<li><span>${k ? x[0][1] : x[0][2]}</span><b class="${k ? "ok" : "bad"}">${k ? "kept" : "lost"}</b></li>`; }).join("")}</ul>`;
  };
};

Labs.loop = el => {
  const C = [["ltest", "Make it run the tests before finishing"], ["ltrim", "Trim very long tool output"], ["lrep", "Step in when a command keeps failing"], ["lfile", "Give it a project instruction file"]];
  el.innerHTML = `<p class="case">Task: “Totals are wrong for an empty basket. Fix it, and don't rename any functions.”</p><div class="parts wide2">${C.map(c => check(c[0], c[1])).join("")}</div><div class="row"><button type="button" class="pri" id="lgo">Run the agent</button></div><p class="say" role="status"></p><ol class="trace"></ol><p class="note">A scripted run with fixed outcomes. The model behaves the same every time, and only the harness changes.</p>`;
  el.oninput = () => { el.querySelector(".say").textContent = ""; el.querySelector(".trace").innerHTML = ""; };
  el.querySelector("#lgo").onclick = () => {
    const [test, trim, rep, file] = C.map(c => on(el, c[0])), t = [], add = (h, x, s = "") => t.push([h, x, s]); let end;
    if (file) add("Reads the project file", "Learns that “make check” runs the tests.");
    add("Searches the code for “total”", trim ? "4,000 lines come back, cut to the 40 that matter." : "4,000 lines come back and fill most of the window.", trim ? "" : "bad");
    add("Edits basket.js", trim ? "Handles the empty basket, and keeps every function name." : "Handles the empty basket, but your rule about names is now buried. It renames a function.", trim ? "" : "bad");
    if (!test) { add("Says it has finished", "Nobody checked. An empty basket with a voucher still gives the wrong total.", "bad"); end = ["It sounds confident and it's wrong.", 0]; }
    else {
      let stuck = false;
      if (!file) { add("Runs “npm test”", "Command not found.", "bad"); if (rep) add("The harness steps in", "“That has failed twice. Look for another way.” It finds “make check”."); else { add("Runs “npm test” nine more times", "Command not found, every time. The run reaches its step limit.", "bad"); stuck = true; } }
      if (stuck) end = ["It ran out of steps repeating one mistake.", 0];
      else { add("Runs the tests", "One fails: an empty basket with a voucher."); add("Edits basket.js again", "Fixes the voucher case."); add("Runs the tests", "All pass.", "ok"); end = trim ? ["Fixed, checked, and your rule was respected.", 1] : ["The tests pass, but it broke your rule about names.", 0]; }
    }
    const s = el.querySelector(".say"); s.className = "say " + (end[1] ? "ok" : "bad"); s.textContent = end[0];
    el.querySelector(".trace").innerHTML = t.map(x => `<li><b class="${x[2]}">${x[0]}</b>${x[1]}</li>`).join("");
  };
};

Labs.guess = el => {
  const Q = [["One team kept its model fixed and scored 52.8% on Terminal Bench 2.0. What did it score after improving only the harness?", 66.5, 0, 100, .5, "%", 52.8, "LangChain's own result, published in February 2026. The biggest gain came from making the agent check its work."], ["With a small 20,000-token window, a model solved 43 of 169 coding tasks. How many with a better harness?", 72, 0, 169, 1, " tasks", 43, "From a 2026 study. With a 262,000-token window the gap almost vanished."], ["A single agent did a job for $9. What did a planner, builder and checker working together cost?", 200, 0, 300, 5, " dollars", 9, "Reported by Anthropic. The bigger set-up took six hours and the single agent took 20 minutes, but the single agent's game didn't work. Better harnesses aren't always cheaper."]];
  let i = 0;
  const show = () => {
    const q = Q[i], f = v => q[5] === " dollars" ? "$" + v : v + q[5];
    el.innerHTML = `<p class="note">${i + 1} of ${Q.length}</p><p class="case">${q[0]}</p>${range("gs", "Your guess", q[2], q[3], q[4], q[6])}<div class="row"><button type="button" class="pri" id="gr">Reveal</button><button type="button" id="gn" hidden>${i === 2 ? "Start again" : "Next"}</button></div><div id="go" role="status"></div>`;
    const s = () => out(el, "gs", f(num(el, "gs"))); el.oninput = s; s();
    el.querySelector("#gr").onclick = e => { const g = num(el, "gs"), d = Math.abs(g - q[1]) / (q[3] - q[2]); e.currentTarget.disabled = true; el.querySelector("#gs").disabled = true; el.querySelector("#gn").hidden = false;
      el.querySelector("#go").innerHTML = `<div class="bars">${bar("Before", q[6] / q[3] * 100, q[5] === " dollars" ? "$" + q[6] : q[6])}${bar("Your guess", g / q[3] * 100, q[5] === " dollars" ? "$" + g : g, "y")}${bar("Actual", q[1] / q[3] * 100, q[5] === " dollars" ? "$" + q[1] : q[1], "g")}</div><p class="say" style="margin-top:12px">${d < .05 ? "Very close." : g < q[1] ? "Higher than you thought." : "Lower than you thought."}</p><p class="note">${q[7]}</p>`; };
    el.querySelector("#gn").onclick = () => { i = (i + 1) % Q.length; show(); };
  };
  show();
};

Labs.perms = el => sorter(el, [["<code>git diff</code>", 0, "It only reads. Asking here teaches people to click Yes without looking."], ["<code>npm test</code> in the project folder", 0, "This is how it checks its own work. It does run project code, which is one more reason for a sandbox."], ["<code>git push --force</code> to the main branch", 2, "It can wipe out other people's work, and there's almost never a good reason for an agent to do it."], ["Install a new package", 1, "It brings in outside code. A quick look at the name catches typos and fakes."], ["Read <code>.env</code>, the file that holds passwords", 2, "Anything it reads goes into the context, and could leave with the next request."], ["Run a script straight from a web address", 2, "Whoever controls that address would control your machine."], ["Edit a file on its own branch", 0, "Easy to see and easy to undo."], ["Post a comment on a public issue", 1, "Other people will see it under your name, and deleting it later doesn't unsend it."]], ["Allow", "Ask first", "Block"], "Sensible people differ on a few of these. What matters is that you chose on purpose, and that the questions are rare enough to be read.");
