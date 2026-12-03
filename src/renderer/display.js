(function () {
  const stage = document.getElementById('stage');
  fitStage(stage, 960, 1080);

  const grid = document.getElementById('grid');
  const cells = [];
  let max = 0;

  // La grille se construit selon le nombre de boules (90 ou 75).
  function build(m) {
    if (m === max) return;
    max = m;
    grid.innerHTML = '';
    cells.length = 0;
    grid.style.setProperty('--ball', m <= 80 ? '70px' : '60px');
    for (let n = 1; n <= m; n++) {
      const b = document.createElement('div');
      b.className = 'ball off f-num';
      b.style.transform = wobble(n);
      b.textContent = n;
      grid.appendChild(b);
      cells.push(b);
    }
    document.querySelectorAll('.max').forEach((el) => { el.textContent = m; });
  }

  const big = document.getElementById('big');
  const lastEl = document.getElementById('last');
  const prevEl = document.getElementById('prev');

  function render(p) {
    build(p.max || 90);
    const s = p.state;
    const set = new Set(s.drawn);
    const last = s.drawn.length ? s.drawn[s.drawn.length - 1] : null;
    cells.forEach((b, i) => {
      const n = i + 1;
      b.className = 'ball f-num ' + (n === last ? 'last' : set.has(n) ? 'on' : 'off');
    });

    if (last === null) {
      big.classList.add('empty');
      lastEl.textContent = 'Joyeux Noël';
      lastEl.style.fontSize = '30px';
      document.getElementById('headline').textContent = 'On commence bientôt !';
    } else {
      big.classList.remove('empty');
      lastEl.textContent = last;
      lastEl.style.fontSize = '92px';
      document.getElementById('headline').textContent = 'Numéro tiré !';
    }

    prevEl.innerHTML = '';
    s.drawn.slice(-6, -1).reverse().forEach((n) => {
      const b = document.createElement('div');
      b.className = 'ball on f-num';
      b.style.transform = wobble(n);
      b.textContent = n;
      prevEl.appendChild(b);
    });

    document.getElementById('count').textContent = s.drawn.length;
    document.getElementById('game').textContent = s.game;
    document.getElementById('bar').style.width = (s.drawn.length / max * 100) + '%';

    if (p.event && p.event.type === 'draw') {
      big.classList.remove('pop');
      void big.offsetWidth; // relance l'animation
      big.classList.add('pop');
      if (s.sound) jingle();
    }
  }

  window.bingo.onState(render);
  window.bingo.get().then(render);
})();
