// Learner state: a flat map of key -> {v: value, t: time saved}. Newest save wins when two devices meet.
// Everything stays in this browser. A backup is the same map as text, and restoring merges it back in.
// RULES says what each key may hold. Anything else, from a backup or from damaged storage, is left out.
const Store = (() => {
  const KEY = "guardrails-course-v1", BIG = 5e6;
  const has = (o, k) => Object.prototype.hasOwnProperty.call(o, k), object = v => !!v && typeof v === "object" && !Array.isArray(v);
  const yes = v => typeof v === "boolean", whole = (v, a, b) => Number.isInteger(v) && v >= a && v <= b, text = (v, n = 50000) => typeof v === "string" && v.length <= n;
  const date = v => text(v, 10) && /^\d{4}-\d\d-\d\d$/.test(v) && !isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);
  const month = k => { const id = k.split("_")[1]; return typeof COURSE === "undefined" || COURSE.some(m => m.id === id); };
  const RULES = [
    [/^(q|x|it|a|pj)_[a-z]+(_\d\d?)?$/, (v, k) => yes(v) && month(k)],
    [/^c_[a-z]+_\d\d?$/, (v, k) => Array.isArray(v) && v.length === 2 && whole(v[0], 0, 4) && whole(v[1], 0, 8.64e15) && month(k)],
    [/^(ex|jw|pn)_[a-z]+$/, (v, k) => text(v) && month(k)],
    [/^j_[a-z]+$/, (v, k) => object(v) && whole(v.o, 0, 3) && Array.isArray(v.e) && v.e.length === 3 && new Set(v.e).size === 3 && v.e.every(i => whole(i, 0, 5)) && month(k)],
    [/^log_\d{1,16}$/, v => v === null || (object(v) && date(v.d) && typeof v.h === "number" && v.h > 0 && v.h <= 24 && text(v.w, 40) && (v.n === undefined || text(v.n, 1000)))],
    [/^goal$/, v => whole(v, 1, 15)],
    [/^register$/, v => object(v) && Object.keys(v).length <= 20 && Object.values(v).every(x => text(x))],
    [/^last$/, v => object(v) && text(v.m, 40) && text(v.s, 40)],
    [/^level$/, v => ["ideas", "technical", "expert"].includes(v)],
    [/^theme$/, v => ["", "light", "dark"].includes(v)]
  ];
  const good = (k, x) => object(x) && has(x, "v") && Number.isFinite(x.t) && x.t >= 0 && RULES.some(r => r[0].test(k) && r[1](x.v, k));

  let s = {}, raw = null, failed = false;
  const listeners = [], tell = f => { if (f !== failed) { failed = f; listeners.forEach(fn => fn(f)); } };
  try {
    raw = localStorage.getItem(KEY);
    const all = raw ? JSON.parse(raw) : {}; if (!object(all)) throw new Error("not a map");
    for (const k of Object.keys(all)) if (good(k, all[k])) s[k] = all[k];
    if (Object.keys(s).length < Object.keys(all).length) throw new Error("some items unreadable");
  } catch (e) { // Keep the damaged copy before the next save replaces it.
    if (raw) try { localStorage.setItem(KEY + "-damaged", raw); } catch (e2) { /* nowhere to keep it */ }
  }
  // Saves everything, and reports whether it worked. Private browsing, blocked storage or a full disk can stop it.
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); tell(false); return true; } catch (e) { tell(true); return false; } };

  return {
    get: (k, d) => (has(s, k) ? s[k].v : d),
    when: k => (has(s, k) ? s[k].t : 0),
    put(k, v) { s[k] = { v, t: Date.now() }; return keep(); },
    keys: p => Object.keys(s).filter(k => k.startsWith(p)),
    // Calls fn(true) when saving stops working and fn(false) when it recovers.
    onFail(fn) { listeners.push(fn); if (failed) fn(true); },
    check: keep,
    backup: () => "AICOURSE1:" + btoa(unescape(encodeURIComponent(JSON.stringify(s)))),
    // Returns {changed, skipped, saved}, or null if the text isn't a backup. Nothing changes unless the whole text can be read.
    restore(textIn) {
      let other;
      try { if (textIn.length > BIG) return null; const m = textIn.trim().match(/^AICOURSE1:([A-Za-z0-9+/=\s]+)$/); other = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/\s/g, ""))))); } catch (e) { return null; }
      if (!object(other)) return null;
      let changed = 0, skipped = 0; const now = Date.now();
      for (const k of Object.keys(other)) {
        if (!good(k, other[k])) { skipped++; continue; }
        const t = Math.min(other[k].t, now); // a clock set to the future mustn't block later saves
        if (!has(s, k) || t > s[k].t) { s[k] = { v: other[k].v, t }; changed++; }
      }
      return { changed, skipped, saved: changed ? keep() : !failed };
    }
  };
})();
