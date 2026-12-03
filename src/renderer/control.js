(function () {
  const api = window.bingo;
  fitStage(document.getElementById('stage'), 1280, 800);

  const pad = document.getElementById('pad');
  const keys = [];
  let max = 0;

  // Le pad se construit selon le nombre de boules (90 ou 75).
  function build(m) {
    if (m === max) return;
    max = m;
    pad.innerHTML = '';
    keys.length = 0;
    pad.setAttribute('aria-label', 'Numéros 1 à ' + m);
    if (m !== 90) document.querySelector('.title').textContent = 'Le bingo de Jean Mich Mich · pupitre ' + m;
    document.querySelectorAll('.max').forEach((el) => { el.textContent = m; });
    for (let n = 1; n <= m; n++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'key';
      b.textContent = n;
      b.setAttribute('aria-pressed', 'false');
      // blur : sinon la touche Entrée re-cliquerait le dernier bouton touché.
      b.addEventListener('click', () => { b.blur(); api.toggle(n).then(render); });
      pad.appendChild(b);
      keys.push(b);
    }
  }

  const $ = (id) => document.getElementById(id);
  let current = null;

  function render(p) {
    if (!p) return;
    build(p.max || 90);
    current = p.state;
    const s = p.state;
    const set = new Set(s.drawn);
    const last = s.drawn.length ? s.drawn[s.drawn.length - 1] : null;
    keys.forEach((b, i) => {
      const n = i + 1;
      b.className = 'key' + (n === last ? ' last' : set.has(n) ? ' on' : '');
      b.setAttribute('aria-pressed', set.has(n) ? 'true' : 'false');
    });
    $('last').textContent = last === null ? '–' : last;
    $('count').textContent = s.drawn.length;
    $('game').textContent = s.game;
    $('bar').style.width = (s.drawn.length / max * 100) + '%';
    $('undo').disabled = !s.drawn.length;
    $('sound').checked = s.sound;
    document.querySelectorAll('[data-side]').forEach((b) => {
      b.classList.toggle('sel', b.dataset.side === s.side);
    });
    $('screen').style.display = p.screens > 1 ? '' : 'none';
    if (typeof p.displayOpen === 'boolean') setDisplayOpen(p.displayOpen);

    if (p.event && (p.event.type === 'draw' || p.event.type === 'remove')) {
      const k = keys[p.event.n - 1];
      k.classList.remove('flash');
      void k.offsetWidth;
      k.classList.add('flash');
    }
    if (p.event && p.event.type === 'draw') {
      const big = $('big');
      big.classList.remove('pop');
      void big.offsetWidth;
      big.classList.add('pop');
    }
  }

  function setDisplayOpen(open) {
    $('dot').classList.toggle('off', !open);
    $('status').textContent = open ? 'Écran public branché' : 'Écran public fermé';
    $('open').disabled = open;
  }

  $('undo').addEventListener('click', () => api.undo().then(render));
  $('new').addEventListener('click', () => $('confirm').showModal());
  $('no').addEventListener('click', () => $('confirm').close());
  $('yes').addEventListener('click', () => {
    $('confirm').close();
    api.newGame().then(render);
  });
  document.querySelectorAll('[data-side]').forEach((b) => {
    b.addEventListener('click', () => api.setSide(b.dataset.side).then(render));
  });
  $('screen').addEventListener('click', () => api.nextScreen().then(render));
  $('open').addEventListener('click', () => api.openDisplay().then(() => setDisplayOpen(true)));
  $('sound').addEventListener('change', (e) => api.setSound(e.target.checked).then(render));

  // Saisie au clavier : 1 ou 2 chiffres. Deux chiffres valident tout seuls,
  // un seul chiffre se valide avec Entrée.
  let buffer = '';
  let timer = null;
  const showEntry = (txt) => { $('entry').textContent = txt; };
  function submit() {
    const n = Number(buffer);
    buffer = '';
    clearTimeout(timer);
    if (S_isValid(n)) {
      const removing = current && current.drawn.includes(n);
      showEntry(removing ? n + ' retiré' : n + ' !');
      api.toggle(n).then(render);
    } else if (n) {
      showEntry(n + ' ? (1 à ' + max + ')');
    } else {
      showEntry('');
    }
    timer = setTimeout(() => showEntry(''), 2000);
  }
  function S_isValid(n) { return Number.isInteger(n) && n >= 1 && n <= max; }

  document.addEventListener('keydown', (e) => {
    if ($('confirm').open) return;
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); api.undo().then(render); return; }
    if (/^[0-9]$/.test(e.key)) {
      e.preventDefault();
      buffer += e.key;
      clearTimeout(timer);
      showEntry('Saisie : ' + buffer);
      if (buffer.length >= 2) submit();
      return;
    }
    if (e.key === 'Enter' && buffer) { e.preventDefault(); submit(); return; }
    if (e.key === 'Backspace' && buffer) { buffer = buffer.slice(0, -1); showEntry(buffer ? 'Saisie : ' + buffer : ''); return; }
    if (e.key === 'Escape') { buffer = ''; showEntry(''); }
  });

  api.onState(render);
  api.get().then(render);
})();
