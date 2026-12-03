// Partagé par les deux écrans.

// Hors Electron (ouvert dans un navigateur), on simule l'API avec le stockage
// local du navigateur : pratique pour tester sans rien installer.
if (!window.bingo) {
  const S = window.BingoState;
  // control.html?max=75 pour tester la version 75 dans le navigateur.
  const MAX = S.configure(Number(new URLSearchParams(location.search).get('max')) || 90);
  const KEY = MAX === 90 ? 'jmm-bingo' : 'jmm-bingo-' + MAX;
  const chan = 'BroadcastChannel' in window ? new BroadcastChannel(KEY) : null;
  const listeners = [];
  const read = () => {
    try { return S.normalize(JSON.parse(localStorage.getItem(KEY))); } catch { return S.create(); }
  };
  const emit = (p) => listeners.forEach((cb) => cb(p));
  const act = (fn) => {
    const r = fn(read());
    localStorage.setItem(KEY, JSON.stringify(r.state));
    const p = { state: r.state, max: MAX, event: r.event, screens: 1 };
    emit(p);
    if (chan) chan.postMessage(p);
    return Promise.resolve(p);
  };
  if (chan) chan.onmessage = (e) => emit(e.data);
  window.bingo = {
    get: () => Promise.resolve({ state: read(), max: MAX, event: null, screens: 1, displayOpen: true }),
    toggle: (n) => act((s) => S.toggle(s, Number(n))),
    undo: () => act(S.undo),
    newGame: () => act(S.newGame),
    setSide: (side) => act((s) => ({ state: S.setSide(s, side), event: null })),
    setSound: (on) => act((s) => ({ state: S.setSound(s, on), event: null })),
    nextScreen: () => Promise.resolve(),
    openDisplay: () => { window.open('display.html' + location.search, 'jmm-display'); return Promise.resolve(); },
    onState: (cb) => listeners.push(cb)
  };
}

// La maquette est dessinée à taille fixe ; on la met à l'échelle de la fenêtre.
function fitStage(stage, w, h) {
  const fit = () => {
    const s = Math.min(window.innerWidth / w, window.innerHeight / h);
    stage.style.transform = 'translate(-50%, -50%) scale(' + s + ')';
  };
  window.addEventListener('resize', fit);
  fit();
}

// Petite inclinaison « dessinée à la main », toujours la même pour un numéro.
function wobble(n) {
  return 'rotate(' + (((n * 37) % 9) - 4) + 'deg)';
}

// Grelots synthétisés (pas de fichier son à fournir).
let audioCtx = null;
function jingle() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    const t0 = audioCtx.currentTime;
    const out = audioCtx.createGain();
    out.gain.value = 0.25;
    out.connect(audioCtx.destination);
    for (let shake = 0; shake < 5; shake++) {
      const t = t0 + shake * 0.09 + Math.random() * 0.02;
      for (const f of [2637, 3136, 3951, 4699]) {
        const o = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        o.type = 'sine';
        o.frequency.value = f * (0.98 + Math.random() * 0.04);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(0.3, t + 0.005);
        g.gain.exponentialRampToValueAtTime(0.0001, t + 0.35);
        o.connect(g).connect(out);
        o.start(t);
        o.stop(t + 0.4);
      }
    }
  } catch (err) {
    console.warn('Son indisponible', err);
  }
}
