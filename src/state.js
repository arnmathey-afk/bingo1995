// Logique pure de la partie (aucune dépendance) : utilisée par le processus
// principal d'Electron, par le mode navigateur et par les tests.
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.BingoState = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  let MAX = 90; // 90 par défaut, 75 pour la version courte (voir configure)
  const SIDES = ['left', 'right', 'full'];

  function configure(max) {
    if (Number.isInteger(max) && max >= 10 && max <= 99) MAX = max;
    return MAX;
  }

  function max() {
    return MAX;
  }

  function create() {
    return { drawn: [], game: 1, side: 'right', sound: true, displayId: null };
  }

  function isValid(n) {
    return Number.isInteger(n) && n >= 1 && n <= MAX;
  }

  // Remet d'aplomb un état lu sur disque (fichier abîmé, ancienne version…).
  function normalize(raw) {
    const s = create();
    if (!raw || typeof raw !== 'object') return s;
    if (Array.isArray(raw.drawn)) {
      const seen = new Set();
      for (const n of raw.drawn) {
        if (isValid(n) && !seen.has(n)) { seen.add(n); s.drawn.push(n); }
      }
    }
    if (Number.isInteger(raw.game) && raw.game >= 1) s.game = raw.game;
    if (SIDES.includes(raw.side)) s.side = raw.side;
    if (typeof raw.sound === 'boolean') s.sound = raw.sound;
    if (raw.displayId !== undefined) s.displayId = raw.displayId;
    return s;
  }

  // Coche le numéro, ou le décoche s'il était déjà tiré (correction d'erreur).
  function toggle(s, n) {
    if (!isValid(n)) return { state: s, event: null };
    if (s.drawn.includes(n)) {
      return { state: { ...s, drawn: s.drawn.filter((x) => x !== n) }, event: { type: 'remove', n } };
    }
    return { state: { ...s, drawn: s.drawn.concat([n]) }, event: { type: 'draw', n } };
  }

  function undo(s) {
    if (!s.drawn.length) return { state: s, event: null };
    const n = s.drawn[s.drawn.length - 1];
    return { state: { ...s, drawn: s.drawn.slice(0, -1) }, event: { type: 'remove', n } };
  }

  function newGame(s) {
    return { state: { ...s, drawn: [], game: s.game + 1 }, event: { type: 'new-game' } };
  }

  function setSide(s, side) {
    return SIDES.includes(side) ? { ...s, side } : s;
  }

  function setSound(s, on) {
    return { ...s, sound: !!on };
  }

  function last(s) {
    return s.drawn.length ? s.drawn[s.drawn.length - 1] : null;
  }

  return { SIDES, configure, max, create, normalize, isValid, toggle, undo, newGame, setSide, setSound, last };
});
