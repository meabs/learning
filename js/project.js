// The project page. Its text is in content-project.js.
function projectPage(main) {
  const $ = id => document.getElementById(id);
  main.innerHTML = `<section class="jh"><div class="wrap"><h1 tabindex="-1">Build one system across the year</h1><p>An assistant for a small tool-hire company. It starts in January as a bare model and ends in December as something you could defend. It's optional, and if time is short, do it instead of that month's weekly tasks.</p><div class="big"><div><b id="pc"></b>milestones done</div></div></div></section>
    <section class="wrap check"><h2>Your starter pack</h2><p style="max-width:66ch">Penrose Tool Hire is invented. You get ten handbook pages, 36 test questions with answers, a pretend booking system and a simple search to beat. You'll need Python 3, and any model you like. The pages contain an outdated rule, some gaps and a trap, just as real ones do.</p>
      <ul class="src"><li><a href="https://github.com/meabs/learning/tree/HEAD/project">The whole pack, with instructions</a></li><li><a href="project/cases.json">The test questions</a></li><li><a href="project/tools.py">The booking system</a></li><li><a href="project/baseline.py">The search to beat</a></li><li><a href="project/decision-record.md">A one-page decision record to fill in</a></li></ul></section>
    ${QUARTERS.map((q, k) => `<section class="${k % 2 ? "wrap check" : "band"}"><div class="${k % 2 ? "" : "wrap check"}"><h2>${q[0]}: ${q[1].toLowerCase()}</h2><p style="margin-top:8px">${q[2]}</p>${COURSE.slice(k * 3, k * 3 + 3).map(m => `<article class="mile" id="pj-${m.id}"><div><h3><span class="patch${Store.get("pj_" + m.id) ? " done" : ""}" data-mo="${m.id}">${m.n}</span>${m.project[0]}</h3><p>${m.project[1]}</p><p class="note"><a href="#${m.id}">${m.month}: ${m.title}</a> covers what you need.</p></div><div><h4>Done when you have</h4><ul>${m.project[2].map(x => `<li>${x}</li>`).join("")}</ul><div class="fl"><label for="pn_${m.id}">Your evidence</label><textarea id="pn_${m.id}" rows="3" placeholder="Results, links and what surprised you"></textarea></div>${check("pj_" + m.id, `${m.month}'s milestone is done`, Store.get("pj_" + m.id, false))}</div></article>`).join("")}</div></section>`).join("")}
    <section class="wrap check"><h2>Keep the result</h2><p style="max-width:66ch">Your notes stay in this browser. Download them as one document to use as a portfolio, or to argue about with a colleague.</p><div class="row"><button type="button" class="pri" id="pd">Download my portfolio</button></div></section>`;
  const tally = () => { $("pc").textContent = `${COURSE.filter(m => Store.get("pj_" + m.id)).length} of 12`; };
  COURSE.forEach(m => {
    const t = $("pn_" + m.id), c = $("pj_" + m.id); t.value = Store.get("pn_" + m.id, "");
    t.oninput = () => Store.put("pn_" + m.id, t.value);
    c.onchange = () => { Store.put("pj_" + m.id, c.checked); main.querySelector(`#pj-${m.id} .patch`).classList.toggle("done", c.checked); tally(); };
  });
  $("pd").onclick = () => save("ai-project-portfolio.md", `# One AI system, built across a year\n\n${COURSE.map(m => `## ${m.month}: ${m.project[0]}\n\n${Store.get("pj_" + m.id) ? "Done." : "Not finished yet."}\n\n${m.project[1]}\n\nEvidence expected:\n\n${m.project[2].map(x => "- " + x).join("\n")}\n\n${Store.get("pn_" + m.id, "").trim() || "No notes yet."}\n`).join("\n")}`);
  tally();
}
