const test = require('node:test');
const assert = require('node:assert');
const S = require('../src/state');

test('un nouvel état est vide', () => {
  const s = S.create();
  assert.deepStrictEqual(s.drawn, []);
  assert.strictEqual(S.last(s), null);
  assert.strictEqual(s.game, 1);
});

test('cocher puis décocher un numéro', () => {
  let r = S.toggle(S.create(), 42);
  assert.deepStrictEqual(r.state.drawn, [42]);
  assert.deepStrictEqual(r.event, { type: 'draw', n: 42 });
  r = S.toggle(r.state, 42);
  assert.deepStrictEqual(r.state.drawn, []);
  assert.deepStrictEqual(r.event, { type: 'remove', n: 42 });
});

test('les numéros hors 1–90 sont ignorés', () => {
  for (const n of [0, 91, -3, 4.5, NaN, '12']) {
    const r = S.toggle(S.create(), n);
    assert.deepStrictEqual(r.state.drawn, []);
    assert.strictEqual(r.event, null);
  }
});

test('le dernier numéro suit l’ordre des tirages', () => {
  let s = S.create();
  for (const n of [5, 77, 13]) s = S.toggle(s, n).state;
  assert.strictEqual(S.last(s), 13);
  s = S.toggle(s, 77).state;
  assert.strictEqual(S.last(s), 13);
  s = S.undo(s).state;
  assert.strictEqual(S.last(s), 5);
});

test('annuler sur une grille vide ne fait rien', () => {
  const r = S.undo(S.create());
  assert.strictEqual(r.event, null);
  assert.deepStrictEqual(r.state.drawn, []);
});

test('nouvelle partie vide la grille et incrémente le numéro de partie', () => {
  let s = S.toggle(S.create(), 9).state;
  s = S.newGame(s).state;
  assert.deepStrictEqual(s.drawn, []);
  assert.strictEqual(s.game, 2);
});

test('normalize répare un fichier abîmé', () => {
  const s = S.normalize({ drawn: [3, 3, 200, 'x', 8], game: -1, side: 'haut', sound: 'oui' });
  assert.deepStrictEqual(s.drawn, [3, 8]);
  assert.strictEqual(s.game, 1);
  assert.strictEqual(s.side, 'right');
  assert.strictEqual(s.sound, true);
  assert.deepStrictEqual(S.normalize(null), S.create());
});

test('réglages côté et son', () => {
  let s = S.setSide(S.create(), 'left');
  assert.strictEqual(s.side, 'left');
  assert.strictEqual(S.setSide(s, 'nimporte').side, 'left');
  assert.strictEqual(S.setSound(s, false).sound, false);
});
