// Labs for the rules and governance month.
Labs.system = el => {
  const P = ["The model alone", "The prompts", "Retrieval", "The safety filter", "Human review", "The whole system"];
  const E = [
    ["Your vendor releases a new model version. It scores higher on every benchmark.", [5], "The new model formats tool calls differently, so your filter no longer recognises them and waves them through. Model and filter each pass their own tests. Only the assembled system shows it."],
    ["Someone adds 2,000 documents to the knowledge base.", [2, 5], "Superseded policies came in with the current ones, and the agent quotes both. A retrieval test with known questions finds it quickly, and a full run finds it too."],
    ["A second team joins, and reviewers now handle twice as many approvals.", [4], "Approvals have dropped to a few seconds each, and seeded bad cases are getting through. No code changed, so every automated test still passes. Only a test of the reviewers shows it."],
    ["A one-line prompt edit makes replies friendlier.", [1, 5], "The friendlier agent now agrees to refunds it should refuse. A prompt regression set catches it in minutes."]];
  let i = 0;
  const show = () => {
    const last = i === E.length - 1;
    el.innerHTML = `<p class="note">Change ${i + 1} of ${E.length}</p><p class="case">${E[i][0]}</p><div class="parts">${P.map((p, k) => check("sy" + k, p)).join("")}</div>
      <div class="row"><button type="button" class="pri" id="rt">Run the selected tests</button><button type="button" id="sx" hidden>${last ? "Start again" : "Next change"}</button></div><div id="sr" role="status"></div>`;
    el.querySelector("#rt").onclick = () => {
      const s = P.map((_, k) => k).filter(k => on(el, "sy" + k)), r = el.querySelector("#sr");
      if (!s.length) { r.innerHTML = `<p class="say">Select at least one test.</p>`; return; }
      const hit = s.filter(k => E[i][1].includes(k));
      r.innerHTML = `<ul class="set">${s.map(k => `<li><span>${P[k]}</span><b class="${E[i][1].includes(k) ? "bad" : "ok"}">${E[i][1].includes(k) ? "failed" : "passed"}</b></li>`).join("")}</ul><p class="say ${hit.length ? "ok" : "bad"}" style="margin-top:12px">${hit.length ? "You caught it before your customers did." : "Everything passed, and the problem shipped. Change your selection and run again."}</p>${hit.length ? `<p style="margin-top:8px">${E[i][2]}</p>` : ""}`;
      if (hit.length) el.querySelector("#sx").hidden = false;
    };
    el.querySelector("#sx").onclick = () => { i = (i + 1) % E.length; show(); };
  };
  show();
};

Labs.fca = el => {
  const C = [["Staff are invited to try to break the tool before launch.", 1, "The paper describes this kind of challenge as good practice."], ["Reviews of live outcomes happen, but with long gaps between them.", 0, "Harm can build up unseen in the gaps."],
    ["A central register lists every live agent, its owner and what it can reach.", 1, "You can't control what you can't list."], ["The team relies on the vendor's assurance that the model is safe.", 0, "Assurances should be challenged and tested."],
    ["Dashboards report uptime and response time, and nothing about customers.", 0, "Technical measures alone don't show whether customers are treated well."], ["Escalation routes and controls are designed before the agent gets more autonomy.", 1, "Controls first, autonomy second."],
    ["A person signs off every output, usually without reading it.", 0, "Human review can become a box-ticking exercise."], ["Outcomes are tested for customers with different characteristics.", 1, "An average can hide a group that is being badly served."]];
  let i = 0, r = 0;
  const show = () => {
    if (i === C.length) { el.innerHTML = `<p class="case">${r} of 8 right.</p><p>Pick the one from the improvement list that sounds most like a team you know. What would you change first?</p><div class="row"><button type="button" id="re">Sort them again</button></div>`; el.querySelector("#re").onclick = () => { i = r = 0; show(); }; return; }
    el.innerHTML = `<p class="note">Practice ${i + 1} of 8</p><p class="case">${C[i][0]}</p><div class="opts"><button type="button" data-v="1">Good practice</button><button type="button" data-v="0">Room for improvement</button></div><p class="say" role="status"></p><div class="row"><button type="button" class="pri" id="nx" hidden>${i === 7 ? "Finish" : "Next practice"}</button></div>`;
    el.querySelector(".opts").onclick = e => { const b = e.target.closest("button"); if (!b) return; const ok = +b.dataset.v === C[i][1]; if (ok) r++;
      el.querySelectorAll(".opts button").forEach(x => { x.disabled = true; if (+x.dataset.v === C[i][1]) x.classList.add("right"); }); if (!ok) b.classList.add("wrong");
      el.querySelector(".say").textContent = C[i][2]; el.querySelector("#nx").hidden = false; };
    el.querySelector("#nx").onclick = () => { i++; show(); };
  };
  show();
};

Labs.register = el => {
  const F = [["name", "Agent name and purpose"], ["owner", "Named owner"], ["reach", "Systems it can reach"], ["data", "Data it can see"], ["alone", "What it may do without asking"], ["watch", "Outcome you monitor, and how often"], ["stop", "How to stop it, and when that was last tried"]];
  const v = Store.get("register", {});
  el.innerHTML = `<div class="ctl">${F.map(f => `<div class="fl"><label for="rg-${f[0]}">${f[1]}</label><textarea id="rg-${f[0]}" rows="2">${esc(v[f[0]] || "")}</textarea></div>`).join("")}</div><ul class="set" role="status"></ul><div class="row"><button type="button" class="pri" id="rc">Copy the entry</button></div><p class="note">Leave out anything confidential.</p>`;
  const read = () => Object.fromEntries(F.map(f => [f[0], el.querySelector("#rg-" + f[0]).value.trim()]));
  const show = () => {
    const x = read(), done = F.filter(f => x[f[0]]).length;
    const c = [["All seven lines are filled in", done === 7, `${done} of 7`],
      ["The owner is one person, not a team", x.owner && !/\b(team|group|squad|dept|department|everyone|we)\b/i.test(x.owner), x.owner ? "name a person" : "missing"],
      ["Monitoring has a frequency", /\b(daily|weekly|monthly|hourly|quarterly|every|each|per|continuous\w*|live)\b/i.test(x.watch), x.watch ? "add how often" : "missing"],
      ["The stop has been tried", /\d|tested|tried|yesterday|last|january|february|march|april|may|june|july|august|september|october|november|december/i.test(x.stop), x.stop ? "add a date" : "missing"]];
    el.querySelector(".set").innerHTML = c.map(k => `<li><span>${k[0]}</span><b class="${k[1] ? "ok" : "bad"}">${k[1] ? "yes" : k[2]}</b></li>`).join("");
  };
  el.oninput = () => { Store.put("register", read()); show(); };
  el.querySelector("#rc").onclick = e => { const x = read(); copy(F.map(f => f[1] + ": " + (x[f[0]] || "not stated")).join("\n"), e.currentTarget); };
  show();
};

