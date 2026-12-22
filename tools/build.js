// Writes the pages that can be read without JavaScript, from the same content as the course: read/, sitemap.xml and part of index.html.
// Run after changing any lesson: node tools/build.js        Add --check to test that the saved pages are current.
const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, ".."), site = "https://meabs.github.io/learning/", LICENCE = "https://creativecommons.org/licenses/by/4.0/", checking = process.argv.includes("--check"); let stale = 0;
const code = ["content", "content-more", "content-technical", "content-advanced", "content-quiz", "content-focus", "content-library", "content-steps", "art"].map(f => fs.readFileSync(`${root}/js/${f}.js`, "utf8")).join("\n");
const { COURSE, GLOSSARY, PROJECT, QUARTERS, art, tile } = vm.runInNewContext(code + "\n" + fs.readFileSync(root + "/js/content-project.js", "utf8") + "\n;({COURSE,GLOSSARY,PROJECT,QUARTERS,art,tile})");
const put = (f, text) => { const p = path.join(root, f); if (checking) { if (!fs.existsSync(p) || fs.readFileSync(p, "utf8") !== text) { stale++; console.log("out of date:", f); } } else { fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, text); } };
// Each release gets its own file addresses, so a browser never mixes old files with new ones.
const own = ["css", "js"].flatMap(d => fs.readdirSync(`${root}/${d}`).sort().map(f => fs.readFileSync(`${root}/${d}/${f}`))), V = require("crypto").createHash("sha256").update(Buffer.concat(own)).digest("hex").slice(0, 10);
const attr = t => t.replace(/<[^>]+>/g, "").replace(/&/g, "&amp;").replace(/"/g, "&quot;"), li = a => `<ul>${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
const src = a => li(a.map(s => `<a href="${/^\d{4}\.\d/.test(s[1]) ? "https://arxiv.org/abs/" + s[1] : s[1]}">${s[0]}</a>${s[2] ? ". " + s[2] + "." : ""}`));
const lib = a => li(a.map(s => `<a href="${attr(s[1])}">${s[0]}</a>. ${s[2]}. ${s[3]}.`));
const table = t => `<table class="tb"><thead><tr>${t[0].map(c => `<th scope="col">${c}</th>`).join("")}</tr></thead><tbody>${t.slice(1).map(r => `<tr>${r.map((c, i) => `<td data-l="${t[0][i]}">${c}</td>`).join("")}</tr>`).join("")}</tbody></table>`;
const icon = fs.readFileSync(root + "/index.html", "utf8").match(/<link rel="icon"[^>]+>/)[0];
const page = (file, title, about, body, data) => put("read/" + file, `<!DOCTYPE html>
<html lang="en-GB"${data ? ` data-mo="${file.replace(".html", "")}"` : ""}>
<head>
<meta charset="utf-8">
<title>${title}</title>
<meta name="description" content="${attr(about)}">
<meta name="viewport" content="width=device-width,initial-scale=1">
<link rel="canonical" href="${site}read/${file === "index.html" ? "" : file}">
<meta property="og:type" content="article"><meta property="og:title" content="${attr(title)}"><meta property="og:description" content="${attr(about)}"><meta property="og:url" content="${site}read/${file === "index.html" ? "" : file}"><meta property="og:image" content="${site}share.png">
<script>try{const t=JSON.parse(localStorage.getItem("guardrails-course-v1")).theme.v;if(t)document.documentElement.dataset.theme=t}catch(e){}</script>
${data ? `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>\n` : ""}${icon}
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Mono:wght@400;600&family=Figtree:wght@400;600;700&family=Gabarito:wght@600;700&display=swap">
<link rel="stylesheet" href="../css/course.css?v=${V}">
</head>
<body>
<header class="top"><a class="home" href="../">A year of AI</a><nav aria-label="Course"><a href="./">All months</a></nav></header>
<main>${body}</main>
<footer class="foot"><p class="wrap">This is a foundations course, and it's my own learning plan. I'm sharing it in case it helps you too. It was checked against its sources in December 2026. Reuse it under <a href="https://creativecommons.org/licenses/by/4.0/" rel="license">CC BY 4.0</a>, with credit to "A year of AI".</p></footer>
</body>
</html>
`);
COURSE.forEach((m, i) => {
  const next = COURSE[i + 1];
  page(m.id + ".html", `${m.title}: ${m.month}, A year of AI`, m.lead, `<section class="jh mh"><div class="wrap"><div><p id="jp">${m.month}</p><h1>${m.title}</h1><p class="lead">${m.lead}</p><div class="go"><a class="btn pri" href="../#${m.id}">Open the interactive lesson</a></div></div>${art(m.id)}</div></section>
<article class="wrap check doc">
<h2>By the end you can</h2>${li(m.can)}
<h2>Step by step</h2><p>${m.walk.intro}</p>
${m.walk.steps.map((s, i) => `<h3>${i + 1}. ${s[0]}</h3><p>${s[1]}</p><div class="pic" role="img" aria-label="${attr(s[3])}">${s[2]}</div>`).join("\n")}
${m.sections.map(s => `<h2>${s.h}</h2>${s.p}<p><a href="../#lab-${s.lab}">Try the lab: ${s.lt.toLowerCase()}</a></p>`).join("\n")}
${m.focus.map(f => `<h2>${f.h}</h2>${f.p}${f.t ? table(f.t) : ""}${f.after || ""}${f.lab ? `<p><a href="../#lab-${f.lab}">Try the lab: ${f.lt.toLowerCase()}</a></p>` : ""}`).join("\n")}
<h2>More depth</h2>${m.more.map(d => `<h3>${d[0]}</h3><p>${d[1]}</p>`).join("\n")}
<h2>The technical layer</h2>${m.maths.map(d => `<h3>${d[0]}</h3>${d[1]}`).join("\n")}
<p><a href="../code/${m.code[0]}.py">The program for this month</a></p>
<h3>Still being argued about</h3>${li(m.open)}
<h2>Level 400, for experts</h2>${m.adv.topics.map(d => `<h3>${d[0]}</h3>${d[1]}`).join("\n")}
<h2>Can you explain it?</h2><p>${m.explain.ask}</p>${li(m.explain.points)}
<h2>Judgement call</h2><p>${m.judge.s}</p><p>${m.judge.q}</p>${li(m.judge.o.map(o => o[0]))}<p><a href="../#${m.id}/p-judge">Make the decision and compare your reasons</a></p>
<h2>Words to know</h2>${li(GLOSSARY.filter(g => g[2] === m.id).map(g => `<b>${g[0]}</b>: ${g[1]}`))}
<h2>Watch</h2>${lib(m.watch)}
<h2>Read</h2>${lib(m.read)}
<h2>Sources</h2>${src([...m.src, ...m.focus.flatMap(f => f.src || []), ...m.papers, ...m.adv.papers].filter(s => ![...m.watch, ...m.read].some(l => l[1] === s[1])))}
<p>${next ? `<a href="${next.id}.html">Next, ${next.month}: ${next.title.toLowerCase()}</a>` : `<a href="./">Back to all months</a>`}</p>
</article>`, { "@context": "https://schema.org", "@type": "LearningResource", name: m.title, description: attr(m.lead), url: `${site}read/${m.id}.html`, inLanguage: "en-GB", isAccessibleForFree: true, license: LICENCE, teaches: m.can.map(attr), isPartOf: { "@type": "Course", name: "A year of AI", url: site } });
});
const about = "The text of a personal learning plan in AI, shared as a free foundations track, one page for each month.";
page("index.html", "All twelve months: A year of AI", about, `<section class="jh"><div class="wrap"><h1>A year of AI, in plain pages</h1><p>${about} The labs, checks and progress tracking are in the interactive version.</p><div class="go"><a class="btn pri" href="../">Open the interactive course</a></div></div></section>
<article class="wrap check doc">${COURSE.map(m => `<h2><a href="${m.id}.html">${m.month}: ${m.title}</a></h2><p>${m.lead}</p>${li(m.can)}`).join("\n")}
<h2>The year-long project</h2>${QUARTERS.map((q, k) => `<h3>${q[0]}: ${q[1].toLowerCase()}</h3>${li(COURSE.slice(k * 3, k * 3 + 3).map(m => `<b>${PROJECT[m.id][0]}</b>. ${PROJECT[m.id][1]}`))}`).join("\n")}<p><a href="../#project">Track the project</a></p></article>`);
put("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${["", "read/", ...COURSE.map(m => `read/${m.id}.html`)].map(u => `  <url><loc>${site}${u}</loc></url>`).join("\n")}\n</urlset>\n`);
const course = { "@context": "https://schema.org", "@type": "Course", name: "A year of AI", description: "A personal learning plan, shared: a free foundations track in AI for people who work in technology.", url: site, inLanguage: "en-GB", isAccessibleForFree: true, license: LICENCE, provider: { "@type": "Organization", name: "A year of AI", url: site }, offers: { "@type": "Offer", price: 0, priceCurrency: "GBP", category: "Free" }, hasCourseInstance: { "@type": "CourseInstance", courseMode: "Online", courseWorkload: "PT3H", courseSchedule: { "@type": "Schedule", repeatFrequency: "Weekly", repeatCount: 48 } }, syllabusSections: COURSE.map(m => ({ "@type": "Syllabus", name: `${m.month}: ${m.title}`, description: attr(m.lead) })) };
const outline = `<section class="hero"><div class="wrap"><div class="say1"><h1>Learn how AI really works, one month at a time</h1><p>This is my own learning plan for the year, and I'm sharing it. It's a foundations track for people who work in technology.</p><noscript><p>The labs and progress tracking need JavaScript. The links here open the full text without it.</p></noscript></div><nav aria-label="The twelve months"><ol class="tiles">${COURSE.map(m => tile(m, `read/${m.id}.html`)).join("")}</ol></nav></div></section><section class="wrap check doc">${COURSE.map(m => `<h2><a href="read/${m.id}.html">${m.month}: ${m.title}</a></h2><p>${m.lead}</p>`).join("")}</section>`;
const swap = (s, tag, x) => s.replace(new RegExp(`<!-- ${tag} -->[\\s\\S]*?<!-- /${tag} -->`), () => `<!-- ${tag} -->${x}<!-- /${tag} -->`);
put("index.html", swap(swap(fs.readFileSync(root + "/index.html", "utf8").replace(/(href|src)="((?:css|js)\/[\w-]+\.(?:css|js))(?:\?v=\w+)?"/g, `$1="$2?v=${V}"`), "course data", `<script type="application/ld+json">${JSON.stringify(course)}</script>`), "outline", outline));
if (checking) { console.log(stale ? `${stale} files need rebuilding. Run node tools/build.js` : "Reading pages are current."); process.exit(stale ? 1 : 0); }
