// The picture for each month, and the tile that carries it. Colours for each month are in css/course.css, under data-mo.
// Shapes use the tile's ink. Class w is white, class h is half-strength ink.
const ART = {
  // Four guesses at the next word, the likeliest longest.
  models: `<rect x="10" y="16" width="100" height="19" rx="9.5"/><rect class="w" x="10" y="43" width="62" height="19" rx="9.5"/><rect class="w" x="10" y="70" width="38" height="19" rx="9.5"/><rect class="w" x="10" y="97" width="19" height="13" rx="6.5"/>`,
  // Words looking back at earlier words.
  transformer: `<path class="l" d="M104 88C104 6 16 6 16 88"/><path class="l wl" d="M104 88C104 38 60 38 60 88"/><circle class="w" cx="16" cy="94" r="12"/><circle class="w" cx="60" cy="94" r="12"/><circle cx="104" cy="94" r="12"/>`,
  // A page of context with the one line that matters.
  context: `<rect class="w" x="16" y="8" width="88" height="104" rx="14"/><rect class="h" x="30" y="26" width="60" height="9" rx="4.5"/><rect x="30" y="46" width="60" height="22" rx="6"/><rect class="h" x="30" y="79" width="60" height="9" rx="4.5"/><rect class="h" x="30" y="95" width="34" height="6" rx="3"/>`,
  // A loop around the model.
  harness: `<path class="l" d="M60 14A46 46 0 1 1 20 37"/><path d="M4 46L25 12L42 44z"/><rect class="w" x="40" y="40" width="40" height="40" rx="10"/>`,
  // Results with their error bars, against a line to beat.
  evals: `<path class="l h2" d="M6 60H114"/><path class="l" d="M26 46V104M60 26V82M94 10V50"/><circle class="w" cx="26" cy="76" r="13"/><circle class="w" cx="60" cy="54" r="13"/><circle cx="94" cy="30" r="13"/>`,
  // Things and the links between them.
  graphs: `<path class="l" d="M26 28L62 62L98 24M62 62L30 98M62 62L100 90"/><circle class="w" cx="26" cy="26" r="15"/><circle class="w" cx="98" cy="24" r="11"/><circle class="w" cx="28" cy="98" r="12"/><circle class="w" cx="100" cy="92" r="16"/><circle cx="62" cy="62" r="18"/>`,
  // A voice, and the pause after it.
  voice: `<rect x="4" y="46" width="13" height="28" rx="6.5"/><rect x="24" y="26" width="13" height="68" rx="6.5"/><rect x="44" y="8" width="13" height="104" rx="6.5"/><rect x="64" y="32" width="13" height="56" rx="6.5"/><rect class="w" x="84" y="53.5" width="13" height="13" rx="6.5"/><rect class="w" x="104" y="53.5" width="13" height="13" rx="6.5"/>`,
  // Something sharp inside an ordinary message.
  attacks: `<path class="w" d="M22 12H98A14 14 0 0 1 112 26V76A14 14 0 0 1 98 90H52L28 112V90H22A14 14 0 0 1 8 76V26A14 14 0 0 1 22 12z"/><path d="M66 22L38 58H56L50 82L82 44H63z"/>`,
  // A threshold: what it stops on one side, what it lets through on the other.
  guardrails: `<rect x="54" y="4" width="12" height="112" rx="6"/><circle cx="26" cy="26" r="13"/><circle cx="26" cy="60" r="13"/><circle class="w" cx="26" cy="94" r="13"/><circle class="w" cx="94" cy="26" r="13"/><circle class="w" cx="94" cy="60" r="13"/><circle class="w" cx="94" cy="94" r="13"/>`,
  // Evidence, signed off.
  rules: `<rect class="h" x="32" y="6" width="74" height="92" rx="12"/><rect class="w" x="14" y="20" width="74" height="92" rx="12"/><path class="l" d="M32 68L46 82L72 50"/>`,
  // The same job, over and over, with one that needs a look.
  production: `<rect class="w" x="6" y="6" width="30" height="30" rx="8"/><rect class="w" x="45" y="6" width="30" height="30" rx="8"/><rect class="w" x="84" y="6" width="30" height="30" rx="8"/><rect class="w" x="6" y="45" width="30" height="30" rx="8"/><circle cx="60" cy="60" r="18"/><rect class="w" x="84" y="45" width="30" height="30" rx="8"/><rect class="w" x="6" y="84" width="30" height="30" rx="8"/><rect class="w" x="45" y="84" width="30" height="30" rx="8"/><rect class="w" x="84" y="84" width="30" height="30" rx="8"/>`,
  // Pieces from the other months, fitted into one.
  together: `<path fill="#a9d4f5" d="M8 58V30A22 22 0 0 1 30 8H58V58z"/><circle fill="#ffe07a" cx="87" cy="33" r="25"/><rect fill="#ffa79b" x="8" y="62" width="50" height="50" rx="8"/><path fill="#b4e3b0" d="M62 62H112V90A22 22 0 0 1 90 112H62z"/>`
};
const art = id => `<svg class="art" viewBox="0 0 120 120" aria-hidden="true">${ART[id]}</svg>`;
const tile = (m, href, passed, here) => `<li><a class="tile${passed ? " done" : ""}${here ? " here" : ""}" href="${href}" data-mo="${m.id}">${art(m.id)}<span class="tx"><b>${m.month}</b><span>${m.title}</span></span>${passed ? '<span class="vh">, passed</span>' : here ? '<span class="vh">, where you are</span>' : ""}</a></li>`;
