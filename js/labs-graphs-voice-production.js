// Labs for June (knowledge graphs), July (voice), November (production) and December (bringing it together).

// Settles nodes with simple forces: every pair repels, every edge pulls. Returns positions between 0 and 1.
function layout(n, edges) {
  const p = [...Array(n)].map((_, i) => ({ x: .5 + .35 * Math.cos(i * 2.4) * Math.sqrt((i + 1) / n), y: .5 + .35 * Math.sin(i * 2.4) * Math.sqrt((i + 1) / n) })), k = .8 / Math.sqrt(n || 1);
  for (let s = 0; s < 260; s++) {
    const f = p.map(q => ({ x: (.5 - q.x) * .3, y: (.5 - q.y) * .3 })), t = .05 * (1 - s / 260);
    for (let a = 0; a < n; a++) for (let b = 0; b < a; b++) { const dx = p[a].x - p[b].x || .001, dy = p[a].y - p[b].y || .001, d = Math.hypot(dx, dy) || .001, r = k * k / d / d; f[a].x += dx * r; f[a].y += dy * r; f[b].x -= dx * r; f[b].y -= dy * r; }
    edges.forEach(([a, b]) => { const dx = p[a].x - p[b].x, dy = p[a].y - p[b].y, d = Math.hypot(dx, dy), r = d / k; f[a].x -= dx * r; f[a].y -= dy * r; f[b].x += dx * r; f[b].y += dy * r; });
    p.forEach((q, i) => { const m = Math.hypot(f[i].x, f[i].y) || 1, st = Math.min(m, t) / m; q.x += f[i].x * st; q.y += f[i].y * st; });
  }
  const xs = p.map(q => q.x), ys = p.map(q => q.y), x0 = Math.min(...xs), y0 = Math.min(...ys), w = Math.max(...xs) - x0 || 1, h = Math.max(...ys) - y0 || 1;
  return p.map(q => ({ x: (q.x - x0) / w, y: (q.y - y0) / h }));
}
// Draws a graph. lit is a set of node numbers to pick out, and edges between lit nodes are picked out too.
function drawGraph(W, H, names, edges, pos, lit) {
  const X = i => 58 + pos[i].x * (W - 116), Y = i => 26 + pos[i].y * (H - 62);
  return edges.map(([a, b, r]) => { const on = lit.has(a) && lit.has(b); return `<line x1="${X(a)}" y1="${Y(a)}" x2="${X(b)}" y2="${Y(b)}" stroke="${on ? "var(--link)" : "var(--line)"}" stroke-width="${on ? 6 : 2}"/>${r && W > 420 && (on || !lit.size) ? `<text x="${(X(a) + X(b)) / 2}" y="${(Y(a) + Y(b)) / 2 + 4}" font-size="13" text-anchor="middle" paint-order="stroke" stroke="var(--panel)" stroke-width="6">${esc(r)}</text>` : ""}`; }).join("") +
    names.map((n, i) => `<g data-node="${i}" style="cursor:pointer"><circle cx="${X(i)}" cy="${Y(i)}" r="22" fill="transparent"/><circle cx="${X(i)}" cy="${Y(i)}" r="11" fill="${lit.has(i) ? "var(--yellow)" : "var(--blue)"}" stroke="${lit.has(i) ? "#000" : "#fff"}" stroke-width="2"/><text x="${X(i)}" y="${Y(i) + 28}" font-size="14" font-weight="800" text-anchor="middle" paint-order="stroke" stroke="var(--panel)" stroke-width="5">${esc(n.length > 18 ? n.slice(0, 17) + "…" : n)}</text></g>`).join("");
}

Labs.triples = el => {
  const start = "Ada, works for, Northwind\nNorthwind, based in, Hull\nNorthwind, makes, water pumps\nBen, works for, Northwind\nBen, trained by, Ada\nCastle Homes, buys, water pumps\nCastle Homes, based in, York";
  el.innerHTML = `<div class="duo">${textBox("tx", "Facts: subject, relation, object", start, 9)}<svg class="plot" role="img" aria-label="The facts drawn as a graph"></svg></div><p class="say" role="status"></p><div class="row tight" id="tn2"></div>`;
  let names = [], edges = [], pos = [], sel = -1, bad = 0;
  const svg = el.querySelector("svg"), lit = () => { const s = new Set(); if (sel >= 0) { s.add(sel); edges.forEach(([a, b]) => { if (a === sel) s.add(b); if (b === sel) s.add(a); }); } return s; };
  const paint = plot(svg, 380, (W, H) => names.length ? drawGraph(W, H, names, sel < 0 ? edges : edges.filter(e => e[0] === sel || e[1] === sel).concat(edges.filter(e => e[0] !== sel && e[1] !== sel).map(e => [e[0], e[1], ""])), pos, lit()) : "");
  const say = () => { el.querySelector(".say").textContent = sel >= 0 ? `${names[sel]} has ${edges.filter(e => e[0] === sel || e[1] === sel).length} direct links: ${edges.filter(e => e[0] === sel || e[1] === sel).map(e => `${names[e[0]]} ${e[2]} ${names[e[1]]}`).join("; ")}.` : `${names.length} nodes and ${edges.length} edges.${bad ? ` ${bad} line${bad > 1 ? "s need" : " needs"} three parts separated by commas.` : " Try adding: Hull, has a, port."}`; el.querySelectorAll("#tn2 button").forEach((b, i) => b.setAttribute("aria-pressed", i === sel)); };
  const read = () => {
    names = []; edges = []; bad = 0; sel = -1; const id = n => { const i = names.findIndex(x => x.toLowerCase() === n.toLowerCase()); return i >= 0 ? i : names.push(n) - 1; };
    el.querySelector("#tx").value.split("\n").slice(0, 30).forEach(l => { if (!l.trim()) return; const p = l.split(",").map(x => x.trim()); if (p.length === 3 && p.every(Boolean)) edges.push([id(p[0]), id(p[2]), p[1]]); else bad++; });
    pos = layout(names.length, edges); el.querySelector("#tn2").innerHTML = names.map((n, i) => `<button type="button" data-node="${i}">${esc(n)}</button>`).join(""); say(); paint();
  };
  el.oninput = read; el.onclick = e => { const n = e.target.closest("[data-node]"); if (n) { sel = sel === +n.dataset.node ? -1 : +n.dataset.node; say(); paint(); } }; read();
};

Labs.hops = el => {
  const D = ["Brightwell ships all its goods through the Hull port.", "Brightwell makes the pump used in the Mk2 boiler.", "The Mk2 boiler is sold to Castle Homes and Orchard Care.", "The Hull port gates open at 6am.", "Orchard Care runs twelve care homes.", "Linford makes the valve used in the Mk3 boiler."];
  const N = ["Hull port", "Brightwell", "Mk2 boiler", "Castle Homes", "Orchard Care", "Linford", "Mk3 boiler"], E = [[1, 0, "ships through"], [1, 2, "supplies"], [2, 3, "sold to"], [2, 4, "sold to"], [5, 6, "supplies"]], P = [[.02, .5], [.32, .15], [.6, .5], [1, .12], [1, .75], [.1, 1], [.55, 1]].map(p => ({ x: p[0], y: p[1] }));
  const Q = [["Which customers are affected if the Hull port closes?", [0, 1, 2], [0, 1, 2, 3, 4], "Castle Homes and Orchard Care, in three steps."], ["What time does the Hull port open?", [3], [], ""], ["Which supplier does Orchard Care depend on?", [1, 2], [4, 2, 1], "Brightwell, in two steps."]];
  let q = 0, mode = 0;
  el.innerHTML = `<div class="opts" id="hq">${Q.map((x, i) => `<button type="button" data-q="${i}">${x[0]}</button>`).join("")}</div><div class="row"><button type="button" data-m="0">Text search</button><button type="button" data-m="1">Knowledge graph</button></div><p class="say" role="status"></p><svg class="plot" role="img" aria-label="A small supply chain graph"></svg><ol class="trace"></ol><p class="note">The search is real keyword ranking and passes on its best two passages.</p>`;
  const paint = plot(el.querySelector("svg"), 300, (W, H) => drawGraph(W, H, N, E, P, new Set(Q[q][2])));
  const show = () => {
    const x = Q[q], s = el.querySelector(".say"), top = bm25(x[0], D).filter(r => r.s > 0).slice(0, 2).map(r => r.i), miss = x[1].filter(i => !top.includes(i)).length;
    el.querySelectorAll("[data-q]").forEach((b, i) => b.setAttribute("aria-pressed", i === q)); el.querySelectorAll("[data-m]").forEach((b, i) => b.setAttribute("aria-pressed", i === mode));
    el.querySelector("svg").style.display = mode ? "block" : "none";
    el.querySelector(".trace").innerHTML = mode ? "" : D.map((d, i) => `<li class="${top.includes(i) ? "" : "dim"}"><b class="${x[1].includes(i) ? (top.includes(i) ? "ok" : "bad") : ""}">${top.includes(i) ? (x[1].includes(i) ? "Found, and needed" : "Found, not needed") : (x[1].includes(i) ? "Needed, but not found" : "Not found")}</b>${d}</li>`).join("");
    const ok = mode ? x[2].length > 0 : miss === 0; s.className = "say " + (ok ? "ok" : "bad");
    s.textContent = mode ? (ok ? x[3] + " The route is its own explanation." : "No answer. Nobody added opening hours to the graph, and it only knows what was put in.") : ok ? "Everything needed was in the top two passages." : `${miss} needed passage${miss > 1 ? "s were" : " was"} missed, because ${miss > 1 ? "they share" : "it shares"} too few words with the question.`;
    if (mode) paint();
  };
  el.onclick = e => { const a = e.target.closest("[data-q]"), b = e.target.closest("[data-m]"); if (a) q = +a.dataset.q; else if (b) mode = +b.dataset.m; else return; show(); }; show();
};

Labs.entities = el => {
  const A = [["Northwind Ltd", "Hull, company 4471", 1, "Ada"], ["Northwind Limited", "Hull, company 4471", 1, "water pumps"], ["NORTHWIND", "postcode HU1, company 4471", 1, "Castle Homes"], ["Northwind Energy Ltd", "Leeds, company 8820", 0, "wind farm"], ["N. Wind Ltd", "Hull, same phone number as Northwind Ltd", 1, "Hull port"], ["North Wind Sailing Club", "Whitby", 0, "regatta"]];
  el.innerHTML = `<div class="parts wide2">${A.map((a, i) => check("en" + i, `<b>${a[0]}</b><br><span class="note">${a[1]}</span>`)).join("")}</div><svg class="plot" role="img" aria-label="Each name and the fact attached to it. Merged names share one node."></svg><p class="say" role="status"></p>`;
  const paint = plot(el.querySelector("svg"), 330, (W, H) => {
    const on_ = A.map((_, i) => on(el, "en" + i)), names = [], edges = [], pos = [], lit = new Set(), m = on_.filter(Boolean).length > 1, thin = W < 420; let hub = -1;
    if (m) { hub = names.push("Merged") - 1; pos.push({ x: thin ? 1 : .5, y: .5 }); lit.add(hub); }
    A.forEach((a, i) => { const y = thin ? i / 5 : Math.floor(i / 2) / 2, left = thin || i % 2 === 0, f = names.push(a[3]) - 1; pos.push({ x: left ? 0 : 1, y }); let n = hub; if (m && on_[i]) lit.add(f); else { n = names.push(a[0].replace(/ (Ltd|Limited)$/, "")) - 1; pos.push({ x: thin ? .62 : left ? .33 : .67, y: thin ? y : Math.min(1, y + .06) }); } edges.push([f, n, ""]); });
    return drawGraph(W, H, names, edges, pos, lit);
  });
  const show = () => {
    const s = A.map((_, i) => on(el, "en" + i)), wrong = A.filter((a, i) => s[i] && !a[2]).length, right = A.filter((a, i) => s[i] && a[2]).length, p = el.querySelector(".say");
    p.className = "say " + (wrong ? "bad" : right === 4 ? "ok" : "");
    p.textContent = wrong ? "You've joined two different organisations, so one now carries the other's facts. That is worse than a missing link, because the answers look right." : right === 4 ? "All four are one company. You can now get from Ada to Castle Homes, which was impossible before." : right > 1 ? `${right} names merged. There ${4 - right === 1 ? "is one" : "are " + (4 - right)} more to find.` : "Six separate names. Nothing connects Ada to Castle Homes.";
    paint();
  };
  el.oninput = show; show();
};

Labs.kgfit = el => sorter(el, [["What does our returns policy say about opened items?", 0, "One passage holds the answer."], ["Which of our suppliers share a director?", 1, "It joins suppliers, companies and people. No document lists the answer."], ["Find the clause about late payment in this contract.", 0, "A single lookup in a single document."], ["If this component is recalled, which finished products and customers are affected?", 1, "A chain of links, and people will ask to see each one."], ["What have customers been saying about delivery this week?", 0, "Start by collecting and summarising the messages. A graph could come later if themes need linking."], ["Who approved the change that this outage depended on?", 1, "It runs from outage to change to approver, across three systems."]], ["Start with search", "A graph helps"], "Look at ten real questions from your own work. If fewer than two or three need a chain, search is the better first step.");

Labs.wave = el => {
  el.innerHTML = `<svg class="plot" role="img" aria-label="A tone, with dots where it is sampled"></svg><p class="say" role="status"></p><div class="ctl">${range("wf", "Pitch of the tone", 500, 7500, 250, 1000)}${range("wr", "Samples each second", 8000, 24000, 8000, 8000)}</div><div class="row"><button type="button" class="pri" data-p="0">Play the real tone</button><button type="button" data-p="1">Play what was recorded</button></div><p class="note">High tones can be piercing, so turn your volume down first.</p>`;
  let ac = null; const alias = () => { const f = num(el, "wf"), r = num(el, "wr"); return Math.abs(f - Math.round(f / r) * r); };
  const paint = plot(el.querySelector("svg"), 190, (W, H) => {
    const f = num(el, "wf"), r = num(el, "wr"), T = .002, m = H / 2, A = 70, curve = (hz, sg) => { let d = ""; for (let x = 0; x <= W; x += 1.5) d += (d ? "L" : "M") + x.toFixed(1) + " " + (m - sg * A * Math.sin(2 * Math.PI * hz * x / W * T)).toFixed(1); return d; }, a = alias(), bad = f * 2 > r; let dots = "";
    for (let i = 0; i <= T * r + 1e-9; i++) { const t = i / r; dots += `<circle cx="${Math.max(6, Math.min(W - 6, t / T * W))}" cy="${m - A * Math.sin(2 * Math.PI * f * t)}" r="6" fill="var(--yellow)" stroke="#000" stroke-width="2"/>`; }
    return `<line x1="0" x2="${W}" y1="${m}" y2="${m}" stroke="var(--line)"/><path d="${curve(f, 1)}" fill="none" stroke="var(--link)" stroke-width="${bad ? 1.5 : 4}"/>${bad && a ? `<path d="${curve(a, -1)}" fill="none" stroke="var(--red)" stroke-width="4"/>` : ""}${dots}`;
  });
  const show = () => { const f = num(el, "wf"), r = num(el, "wr"), a = alias(), s = el.querySelector(".say"); out(el, "wf", f.toLocaleString("en-GB") + " Hz"); out(el, "wr", r.toLocaleString("en-GB"));
    s.className = "say " + (f * 2 > r ? "bad" : f * 2 === r ? "bad" : "ok"); s.textContent = f * 2 < r ? `${(r / f).toFixed(1)} samples in each cycle, which is enough to rebuild the tone.` : f * 2 === r ? "Exactly two samples in each cycle. They can all land where the wave crosses zero, and record silence." : `Too few samples. The dots fit a tone of ${a.toLocaleString("en-GB")} Hz, so that is what you'd hear.`; paint(); };
  el.oninput = show;
  el.onclick = e => { const b = e.target.closest("[data-p]"); if (!b) return; try { ac = ac || new (window.AudioContext || window.webkitAudioContext)(); ac.resume(); const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.frequency.value = +b.dataset.p ? alias() : num(el, "wf"); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.06, t + .03); g.gain.setValueAtTime(.06, t + .7); g.gain.linearRampToValueAtTime(0, t + .8); o.connect(g).connect(ac.destination); o.start(t); o.stop(t + .82); } catch (x) { el.querySelector(".say").textContent = "This browser won't play sound here."; } };
  show();
};

Labs.latency = el => {
  const F = [["ye", "Silence before replying", 200, 1200, 50, 700], ["ys", "Speech to text", 50, 1000, 50, 300], ["yl", "Model's first words", 100, 2000, 50, 600], ["yt", "First sound of the voice", 50, 800, 50, 250], ["yn", "Network and phone line", 20, 400, 20, 160]], C = ["y", "b", "r", "g", "k"];
  el.innerHTML = `<div class="bar one"><div class="t tall" role="img" aria-label="Delay from each stage"></div></div><ul class="set key"></ul><p class="say" role="status"></p><div class="ctl">${F.map(f => range(...f)).join("")}<div>${check("yw", "Wait for the whole reply before speaking")}</div></div><p class="note">Starting values are examples, not measurements. A full reply is assumed to take 1.5 seconds longer to write than its first words.</p>`;
  const show = () => {
    const v = F.map(f => num(el, f[0])); F.forEach((f, i) => out(el, f[0], v[i].toLocaleString("en-GB") + " ms")); if (on(el, "yw")) v[2] += 1500;
    const t = v.reduce((a, b) => a + b, 0), s = el.querySelector(".say");
    el.querySelector(".t").innerHTML = v.map((x, i) => `<i class="${C[i]}" style="width:${x / Math.max(t, 2500) * 100}%"></i>`).join("");
    el.querySelector(".key").innerHTML = F.map((f, i) => `<li><span><i class="sw ${C[i]}"></i>${f[1]}</span><b>${v[i].toLocaleString("en-GB")} ms</b></li>`).join("");
    s.className = "say " + (t < 1000 ? "ok" : t > 1800 ? "bad" : ""); s.textContent = `${(t / 1000).toFixed(2)} seconds before the caller hears anything. ` + (t < 1000 ? "That feels responsive." : t <= 1800 ? "Usable, with a noticeable gap." : "Callers will start to say “hello?”") + ` The biggest part is ${F[v.indexOf(Math.max(...v))][1].toLowerCase()}.`;
  };
  el.oninput = show; show();
};

Labs.turns = el => {
  const S = [["My account number is", 900], [null, 800], ["four four", 500], [null, 350], ["one seven", 600], [null, 1600]];
  el.innerHTML = `<svg class="plot" role="img" aria-label="A caller's speech with pauses, and the moment the agent replies"></svg><p class="say" role="status"></p>${range("vs", "Reply after a silence of", 200, 1500, 50, 500)}<div>${check("vw", "Also judge whether the sentence sounds finished")}</div><p class="note">An invented caller. The sentence check here is assumed to be right every time, which real ones aren't.</p>`;
  const calc = () => { const lim = num(el, "vs"), sem = on(el, "vw"); let t = 0; for (let i = 0; i < S.length; i++) { if (!S[i][0]) { const last = i === S.length - 1, need = sem ? (last ? Math.min(lim, 250) : Infinity) : lim; if (S[i][1] >= need) return { at: t + need, last, wait: need, i }; } t += S[i][1]; } return { at: t, last: true, wait: 1600, i: 5 }; };
  const paint = plot(el.querySelector("svg"), 150, W => { const T = S.reduce((a, s) => a + s[1], 0), X = t => t / T * W, r = calc(); let t = 0, o = ""; S.forEach(s => { if (s[0]) { const x = X(t), w = X(s[1]); o += `<rect x="${x}" y="52" width="${w}" height="44" fill="var(--link)"/>`; const words = W < 500 ? s[0].split(" ") : [s[0]]; o += words.length > 1 ? `<text x="${x}" y="24" font-size="14">${words.slice(0, words.length / 2).join(" ")}</text><text x="${x}" y="42" font-size="14">${words.slice(words.length / 2).join(" ")}</text>` : `<text x="${x}" y="42" font-size="14">${s[0]}</text>`; } t += s[1]; });
    const x = X(r.at); return o + `<line x1="0" x2="${W}" y1="96" y2="96" stroke="currentColor"/><line x1="${x}" x2="${x}" y1="46" y2="116" stroke="${r.last ? "var(--green)" : "var(--red)"}" stroke-width="5"/><text x="${Math.max(50, Math.min(W - 50, x))}" y="136" font-size="15" font-weight="800" text-anchor="middle">agent speaks</text>`; });
  const show = () => { out(el, "vs", num(el, "vs").toLocaleString("en-GB") + " ms"); const r = calc(), s = el.querySelector(".say"); s.className = "say " + (r.last && r.wait < 600 ? "ok" : r.last ? "" : "bad"); s.textContent = !r.last ? `It interrupted ${r.i === 1 ? "before the caller gave a single digit" : "halfway through the number"}.` : `No interruption, and the caller waits ${(r.wait / 1000).toFixed(2)} seconds.` + (r.wait >= 600 ? " Every reply in the call pays that delay." : ""); paint(); };
  el.oninput = show; show();
};

// Word-level edit distance. Returns the steps as [type, said, heard], where type is ok, swap, miss or add.
function wordErrors(a, b) {
  const w = t => t.toLowerCase().match(/[\p{L}\p{N}']+/gu) || [], A = w(a), B = w(b), d = [...Array(A.length + 1)].map((_, i) => [...Array(B.length + 1)].map((_, j) => i && j ? 0 : i + j));
  for (let i = 1; i <= A.length; i++) for (let j = 1; j <= B.length; j++) d[i][j] = Math.min(d[i - 1][j - 1] + (A[i - 1] !== B[j - 1]), d[i - 1][j] + 1, d[i][j - 1] + 1);
  const o = []; let i = A.length, j = B.length;
  while (i || j) if (i && j && d[i][j] === d[i - 1][j - 1] + (A[i - 1] !== B[j - 1])) { o.unshift([A[i - 1] === B[j - 1] ? "ok" : "swap", A[--i], B[--j]]); } else if (i && d[i][j] === d[i - 1][j] + 1) o.unshift(["miss", A[--i], ""]); else o.unshift(["add", "", B[--j]]);
  return { steps: o, n: A.length, errors: d[A.length][B.length] };
}
Labs.wer = el => {
  el.innerHTML = `${textBox("ra1", "What was said", "Please do not send fifty pounds to Mr Lee until Friday", 2)}${textBox("rb1", "What was transcribed", "Please do send fifteen pounds to Mr Lee until Friday", 2)}<div class="big"></div><p class="case" id="rd"></p><p class="note">Struck out: missed. Highlighted: swapped or added.</p>`;
  const show = () => { const r = wordErrors(el.querySelector("#ra1").value.slice(0, 600), el.querySelector("#rb1").value.slice(0, 600)), c = k => r.steps.filter(s => s[0] === k).length;
    el.querySelector(".big").innerHTML = `<div><b>${r.n ? Math.round(r.errors / r.n * 100) + "%" : "none"}</b>word error rate</div><div><b>${c("swap")}</b>swapped</div><div><b>${c("miss")}</b>missed</div><div><b>${c("add")}</b>added</div>`;
    el.querySelector("#rd").innerHTML = r.steps.map(s => s[0] === "ok" ? esc(s[1]) : s[0] === "miss" ? `<s class="bad">${esc(s[1])}</s>` : `<mark>${esc(s[2])}</mark>`).join(" "); };
  el.oninput = show; show();
};

Labs.chain = el => {
  el.innerHTML = `<svg class="plot" role="img" aria-label="Chance that the whole task succeeds, as steps are added"></svg><p class="say" role="status"></p><div class="ctl">${range("xp", "Each step works", 80, 99.5, .5, 95)}${range("xn", "Steps in the task", 1, 30, 1, 10)}${range("xc", "Failures a check would catch", 0, 100, 5, 0)}</div><p class="note">Assumes that steps fail independently, and that a caught failure is tried once more.</p>`;
  const rate = n => { const p = num(el, "xp") / 100, c = num(el, "xc") / 100; return (p + (1 - p) * c * p) ** n; };
  const paint = plot(el.querySelector("svg"), 210, (W, H) => { const X = i => (i - 1) / 30 * W, bw = W / 30, n = num(el, "xn"); return [...Array(30)].map((_, k) => { const v = rate(k + 1), h = v * (H - 50); return `<rect x="${X(k + 1) + 1}" y="${H - 26 - h}" width="${bw - 2}" height="${h}" fill="${k + 1 === n ? "var(--yellow)" : k + 1 < n ? "var(--link)" : "var(--line)"}"/>`; }).join("") + `<text x="${Math.max(24, Math.min(W - 24, X(n) + bw / 2))}" y="${H - 34 - rate(n) * (H - 50)}" font-size="18" font-weight="800" text-anchor="middle">${Math.round(rate(n) * 100)}%</text><text x="0" y="${H - 6}" font-size="14">1 step</text><text x="${W}" y="${H - 6}" font-size="14" text-anchor="end">30 steps</text>`; });
  const show = () => { const n = num(el, "xn"), r = rate(n), s = el.querySelector(".say"); out(el, "xp", num(el, "xp") + "%"); out(el, "xn", n); out(el, "xc", num(el, "xc") + "%"); s.className = "say " + (r >= .9 ? "ok" : r < .6 ? "bad" : ""); const f = Math.round((1 - r) * 100); s.textContent = f < 1 ? "Fewer than 1 task in 100 fails." : `Out of 100 tasks, about ${f} fail.`; paint(); };
  el.oninput = show; show();
};

Labs.pattern = el => sorter(el, [["Sort incoming emails into five folders", 0, "One question with one answer. Nothing to plan."], ["Turn each weekly report into a summary, then translate it, then post it", 1, "The order never changes, so write it down in code."], ["Find out why a test fails in an unfamiliar code base", 2, "Each finding decides the next step, and nobody can list them in advance."], ["Check an expense claim against the policy, and send large ones to a person", 1, "Fixed steps with one model judgement and one rule."], ["Rewrite a paragraph in plain English", 0, "A single request. Anything more is overhead."], ["Research a company nobody on the team has heard of, using several sources", 2, "What to look for next depends on what turns up. Give it limits on time and spending."]], ["One model call", "A workflow", "An agent"], "Notice how few of them needed an agent. When you're unsure, start one level simpler and move up when it fails.");

Labs.cost = el => {
  el.innerHTML = `<div class="big"></div><div class="bars"></div><p class="say" role="status"></p><div class="ctl">${range("qt", "Tasks each day", 100, 5000, 100, 1000)}${range("qs", "Steps in each task", 1, 30, 1, 14)}${range("qf", "Fixed prompt, in tokens", 1000, 30000, 1000, 12000)}${range("qa", "Tokens added by each step", 200, 4000, 200, 1600)}${range("qe", "Tasks sent to a small model", 0, 90, 5, 0)}<div>${check("qc", "Cache the fixed prompt")}</div></div>
    <p class="note">Example prices for a million tokens: $3 in and $15 out for the large model, a sixth of that for the small one, and a tenth of the input price for cached text. Each step writes 400 tokens. Check current prices before you budget.</p>`;
  let first = 0;
  const show = () => {
    const t = num(el, "qt"), s = num(el, "qs"), f = num(el, "qf"), a = num(el, "qa"), e = num(el, "qe") / 100, mix = (1 - e) + e / 6;
    out(el, "qt", t.toLocaleString("en-GB")); out(el, "qs", s); out(el, "qf", f.toLocaleString("en-GB")); out(el, "qa", a.toLocaleString("en-GB")); out(el, "qe", Math.round(e * 100) + "%");
    const fixed = (on(el, "qc") ? f + f * (s - 1) * .1 : f * s) * 3e-6 * mix, hist = a * s * (s - 1) / 2 * 3e-6 * mix, wr = 400 * s * 15e-6 * mix, c = fixed + hist + wr, m = c * t * 30, x = v => "$" + (v < 10 ? v.toFixed(2) : Math.round(v).toLocaleString("en-GB")); first = first || m;
    el.querySelector(".big").innerHTML = `<div><b>${x(c)}</b>each task</div><div><b>${x(m)}</b>each 30 days</div>`;
    el.querySelector(".bars").innerHTML = bar("Fixed prompt, resent", fixed / c * 100, x(fixed)) + bar("Growing history", hist / c * 100, x(hist)) + bar("Text it writes", wr / c * 100, x(wr));
    const p = el.querySelector(".say"), d = 1 - m / first; p.className = "say " + (d >= .5 ? "ok" : ""); p.textContent = d >= .5 ? `Cut by ${Math.round(d * 100)}%. Now ask what it did to quality, and measure that too.` : d > .005 ? `Down ${Math.round(d * 100)}% so far.` : d < -.005 ? "That costs more than where you started." : "This is your starting point.";
  };
  el.oninput = show; show();
};

Labs.design = el => {
  const P = ["Search over documents", "A knowledge graph", "Speech in and out", "Tools that change things", "A confirmation step", "Access limited in code", "A filter for injected instructions", "An evaluation set", "A log of every step", "A sandbox"];
  // For each brief: why a part is needed, or why it isn't. Parts left out are a matter of choice.
  const B = [["A phone line that lets patients move a clinic appointment", { 2: "It's a phone line.", 3: "It has to change the booking.", 4: "Read the new time back before saving it.", 5: "One caller must never see another's booking.", 7: "Include accents, noise and people who change their mind.", 8: "You'll need to settle “I never cancelled that”." }, { 1: "Nothing here follows a chain of links.", 9: "It runs no code of its own." }],
    ["An assistant that answers staff questions from 5,000 pages of policy", { 0: "The answers are in the pages.", 5: "People should only get answers from pages they may read.", 6: "Anyone who can edit a page can try to instruct the assistant.", 7: "Include questions the policies don't answer.", 8: "You'll want to see which page each answer came from." }, { 2: "Nobody asked for voice.", 3: "It only needs to read. Leaving this out removes a whole class of risk.", 9: "It runs no code." }],
    ["An agent that fixes small bugs in a shared code base", { 3: "It must edit files and run tests.", 4: "A person reviews before the change is merged.", 5: "It shouldn't reach live systems or passwords.", 7: "Use past bugs with known fixes.", 8: "You'll need to see how it reached a bad fix.", 9: "It runs code it has just written." }, { 1: "Searching the code is a better first step.", 2: "Nobody asked for voice." }]];
  let b = 0;
  el.innerHTML = `<div class="opts">${B.map((x, i) => `<button type="button" data-b="${i}">${x[0]}</button>`).join("")}</div><div class="parts">${P.map((p, i) => check("dp" + i, p)).join("")}</div><div class="row"><button type="button" class="pri" id="dg">Review my design</button></div><div id="dr" role="status"></div>`;
  const mark = () => el.querySelectorAll("[data-b]").forEach((x, i) => x.setAttribute("aria-pressed", i === b)); mark();
  el.oninput = () => { el.querySelector("#dr").innerHTML = ""; };
  el.querySelector(".opts").onclick = e => { const x = e.target.closest("[data-b]"); if (!x) return; b = +x.dataset.b; P.forEach((_, i) => { el.querySelector("#dp" + i).checked = false; }); el.querySelector("#dr").innerHTML = ""; mark(); };
  el.querySelector("#dg").onclick = () => {
    const need = B[b][1], no = B[b][2], has = i => on(el, "dp" + i), miss = Object.keys(need).filter(i => !has(i)), extra = Object.keys(no).filter(has), rest = P.map((_, i) => i).filter(i => has(i) && !need[i] && !no[i]);
    el.querySelector("#dr").innerHTML = `<p class="say ${miss.length || extra.length ? "" : "ok"}">${miss.length || extra.length ? `${miss.length} missing and ${extra.length} you could drop.` : "A lean design that covers the risks. Now defend it out loud."}</p><ul class="set">${miss.map(i => `<li><span>${P[i]}. ${need[i]}</span><b class="bad">missing</b></li>`).join("")}${extra.map(i => `<li><span>${P[i]}. ${no[i]}</span><b class="bad">not needed</b></li>`).join("")}${rest.map(i => `<li><span>${P[i]}. Defensible either way, so be ready to say why.</span><b>your call</b></li>`).join("")}${Object.keys(need).filter(has).map(i => `<li><span>${P[i]}. ${need[i]}</span><b class="ok">good</b></li>`).join("")}</ul>`;
  };
};

Labs.mixed = el => {
  let set, i, right, missed;
  const start = () => { set = COURSE.map(m => [m, m.quiz[Math.floor(Math.random() * m.quiz.length)]]).sort(() => Math.random() - .5); i = right = 0; missed = []; show(); };
  const show = () => {
    if (i === set.length) { el.innerHTML = `<p class="case">${right} of 12 right first time.</p>${missed.length ? `<p>Go back to:</p><ul class="set">${missed.map(m => `<li><span><a href="#${m.id}">${m.title}</a></span><b>${m.month}</b></li>`).join("")}</ul>` : "<p>Every month held up. Try another draw in a few weeks.</p>"}<div class="row"><button type="button" class="pri" data-re>Draw twelve more</button></div>`; el.querySelector("[data-re]").onclick = start; return; }
    const [m, q] = set[i]; let first = true;
    el.innerHTML = `<p class="note">${i + 1} of 12</p><p class="case">${q.q}</p><div id="mxq"></div><div class="row"><button type="button" class="pri" data-nx hidden>${i === 11 ? "See how you did" : "Next question"}</button></div>`;
    choice(el.querySelector("#mxq"), q.a, ok => { if (first) { ok ? right++ : missed.push(m); first = false; } if (ok) el.querySelector("[data-nx]").hidden = false; });
    el.querySelector("[data-nx]").onclick = () => { i++; show(); };
  };
  start();
};
