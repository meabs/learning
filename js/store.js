// Learner state: a flat map of key -> {v: value, t: time saved}. Newest save wins when two devices meet.
// Everything stays in this browser. A backup is the same map as text, and restoring merges it back in.
const Store = (() => {
  const KEY = "guardrails-course-v1";
  let s = {};
  try { s = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { s = {}; }
  const keep = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* private browsing */ } };

  return {
    get: (k, d) => (k in s ? s[k].v : d),
    put(k, v) { s[k] = { v, t: Date.now() }; keep(); },
    keys: p => Object.keys(s).filter(k => k.startsWith(p)),
    backup: () => "AICOURSE1:" + btoa(unescape(encodeURIComponent(JSON.stringify(s)))),
    // Returns how many items changed, or -1 if the text isn't a backup.
    restore(text) {
      let other;
      try { const m = text.trim().match(/^AICOURSE1:([A-Za-z0-9+/=\s]+)$/); other = JSON.parse(decodeURIComponent(escape(atob(m[1].replace(/\s/g, ""))))); } catch (e) { return -1; }
      let n = 0;
      for (const k in other) if (/^[a-z]+(_\w+)?$/.test(k) && other[k] && typeof other[k].t === "number" && (!s[k] || other[k].t > s[k].t)) { s[k] = { v: other[k].v, t: other[k].t }; n++; }
      keep(); return n;
    }
  };
})();
