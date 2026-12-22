// Study times, study notes to download, and the light or dark setting.
const plain = h => h.replace(/<(style|script)[\s\S]*?<\/\1>/g, " ").replace(/<[^>]+>/g, " ");
const words = h => plain(h).split(/\s+/).filter(Boolean).length;
const five = n => Math.max(5, Math.round(n / 5) * 5);
// Reading speed falls as the text gets denser. Labs, programs and problems have fixed allowances.
const Times = {
  "p-walk": m => five(words(m.walk.steps.map(s => s[1]).join(" ")) / 180 + m.walk.steps.length * .5),
  "p-ideas": m => five(words(m.sections.map(s => s.p).join(" ")) / 180 + m.sections.length * 8),
  "p-focus": m => five(m.focus.reduce((a, f) => a + words(f.p + (f.after || "") + (f.t || []).flat().join(" ")) / 150 + (f.lab ? 8 : 3), 0)),
  "p-depth": m => five(words(m.more.flat().join(" ")) / 180 + 2),
  "p-tech": m => five(words(m.maths.flat().join(" ")) / 90 + 25),
  "p-adv": m => five(words(m.adv.topics.flat().join(" ")) / 70 + 30 + m.adv.probs.length * 12 + 20),
  "p-check": () => 10, "p-judge": () => 15, "p-explain": () => 10
};
const long = n => n < 60 ? `${n} minutes` : `${Math.floor(n / 60)} h${n % 60 ? ` ${n % 60} min` : ""}`;

// Turns the course's own HTML into Markdown.
function md(html) {
  const go = n => {
    if (n.nodeType === 3) return n.textContent.replace(/\s+/g, " ");
    const t = n.nodeName, inner = () => [...n.childNodes].map(go).join("");
    if (t === "PRE") return "\n\n```\n" + n.textContent + "\n```\n\n";
    if (t === "A") return `[${inner()}](${n.href})`;
    if (t === "B") return `**${inner()}**`; if (t === "I") return `*${inner()}*`; if (t === "CODE") return "`" + n.textContent + "`";
    if (t === "SUP") return `^${n.textContent}`; if (t === "SUB") return `_${n.textContent}`; if (t === "BR") return "\n";
    if (t === "LI") return `\n- ${inner().trim()}`; if (/^(P|UL|OL|DIV)$/.test(t)) return `\n\n${inner().trim()}\n\n`;
    return inner();
  };
  const d = document.createElement("template"); d.innerHTML = html;
  return [...d.content.childNodes].map(go).join("").replace(/\n{3,}/g, "\n\n").trim();
}
// Everything else a month rests on, without repeating what is already under Watch or Read.
const sources = m => { const seen = new Set([...m.watch, ...m.read].map(s => s[1])); return [...m.src, ...m.focus.flatMap(f => f.src || []), ...m.papers].filter(s => !seen.has(s[1])); };
function notes(m) {
  const lib = a => a.map(s => `- [${s[0]}](${s[1]}). ${s[2]}. ${s[3]}.`).join("\n");
  const list = a => a.map(x => "- " + md(x)).join("\n"), src = a => a.map(s => `- [${s[0]}](${s[1]})${s[2] ? ". " + s[2] + "." : ""}`).join("\n"), mine = [];
  const ex = Store.get("ex_" + m.id, "").trim(), j = Store.get("j_" + m.id), jw = Store.get("jw_" + m.id, "").trim(), pn = Store.get("pn_" + m.id, "").trim();
  if (ex) mine.push(`### ${m.explain.ask}\n\n${ex}`);
  if (j) mine.push(`### ${m.judge.q}\n\nI chose: ${m.judge.o[j.o][0]}.\n\n${jw}`);
  if (pn) mine.push(`### Project: ${m.project[0]}\n\n${pn}`);
  const table = t => "\n\n" + [t[0], t[0].map(() => "---"), ...t.slice(1)].map(r => `| ${r.map(md).join(" | ")} |`).join("\n") + "\n\n";
  return `# ${m.month}: ${m.title}\n\n${m.lead}\n\n## By the end you can\n\n${list(m.can)}\n\n${mine.length ? `## My own words\n\n${mine.join("\n\n")}\n\n` : ""}## Step by step\n\n${m.walk.intro}\n\n${m.walk.steps.map((s, i) => `### ${i + 1}. ${s[0]}\n\n${md("<p>" + s[1] + "</p>")}`).join("\n\n")}\n\n${m.sections.map(s => `## ${s.h}\n\n${md(s.p)}`).join("\n\n")}\n\n${m.focus.map(f => `## ${f.h}\n\n${md(f.p)}${f.t ? table(f.t) : "\n\n"}${md(f.after || "")}`).join("\n\n")}\n\n## More depth\n\n${m.more.map(d => `### ${d[0]}\n\n${md(d[1])}`).join("\n\n")}\n\n## The technical layer\n\n${m.maths.map(d => `### ${d[0]}\n\n${md(d[1])}`).join("\n\n")}\n\n## Key points to explain\n\n${m.explain.ask}\n\n${list(m.explain.points)}\n\n## Recall questions\n\n${m.cards.map(c => `- **${c[0]}** ${c[1]}`).join("\n")}\n\n## Words to know\n\n${GLOSSARY.filter(g => g[2] === m.id).map(g => `- **${g[0]}**: ${g[1]}`).join("\n")}\n\n## Watch\n\n${lib(m.watch)}\n\n## Read\n\n${lib(m.read)}\n\n## Sources\n\n${src(sources(m))}\n`.replace(/\n{3,}/g, "\n\n");
}
function save(name, text) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type: "text/markdown;charset=utf-8" })); a.download = name;
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

// "" follows the device. A small script in the page's head applies it before anything is drawn.
{
  const box = document.getElementById("theme"), btn = document.getElementById("dark"), sys = matchMedia("(prefers-color-scheme: dark)");
  const isDark = () => { const t = Store.get("theme", ""); return t ? t === "dark" : sys.matches; };
  const set = () => { const t = Store.get("theme", ""); if (t) document.documentElement.dataset.theme = t; else delete document.documentElement.dataset.theme; box.value = t; btn.setAttribute("aria-label", isDark() ? "Switch to light mode" : "Switch to dark mode"); btn.title = btn.getAttribute("aria-label"); };
  box.onchange = () => { Store.put("theme", box.value); set(); }; btn.onclick = () => { Store.put("theme", isDark() ? "light" : "dark"); set(); };
  sys.addEventListener("change", set); set();
}
