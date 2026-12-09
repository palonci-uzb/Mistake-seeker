const assert = require('assert');
const MS = require('../www/logic.js');

let n = 0;
function t(name, fn) { fn(); n += 1; console.log('ok -', name); }

const D0 = '2026-12-09';

t('yangi xato ertaga sinaladi', () => {
  const m = MS.newMistake({ question: 'q', correct: 'a' }, D0);
  assert.strictEqual(m.due, '2026-12-10');
  assert.strictEqual(m.stage, 0);
  assert.strictEqual(m.mastered, false);
});

t('esladim: 1 → 3 → 7 → 14 → 30 kun, so‘ng o‘zlashtirildi', () => {
  let m = MS.newMistake({ question: 'q', correct: 'a' }, D0);
  let day = D0;
  const gaps = [3, 7, 14, 30];
  gaps.forEach((g) => {
    m = MS.applyReview(m, 'got', day);
    assert.strictEqual(m.due, MS.addDays(day, g));
    day = m.due;
  });
  m = MS.applyReview(m, 'got', day);
  assert.strictEqual(m.mastered, true);
  assert.strictEqual(m.due, null);
});

t('yana xato: boshidan, takror hisoblanadi', () => {
  let m = MS.newMistake({ question: 'q', correct: 'a' }, D0);
  m = MS.applyReview(m, 'got', D0);
  m = MS.applyReview(m, 'miss', '2026-12-12');
  assert.strictEqual(m.stage, 0);
  assert.strictEqual(m.repeats, 1);
  assert.strictEqual(m.due, '2026-12-13');
});

t('qisman: bosqich o‘zgarmaydi, tezroq qaytadi', () => {
  let m = MS.newMistake({ question: 'q', correct: 'a' }, D0);
  m = MS.applyReview(m, 'got', D0); // stage 1, 3 kun
  const before = m.stage;
  m = MS.applyReview(m, 'part', '2026-12-12');
  assert.strictEqual(m.stage, before);
  assert.strictEqual(m.due, '2026-12-14');
});

t('applyReview asl obyektni o‘zgartirmaydi', () => {
  const m = MS.newMistake({ question: 'q', correct: 'a' }, D0);
  const copy = JSON.stringify(m);
  MS.applyReview(m, 'got', D0);
  assert.strictEqual(JSON.stringify(m), copy);
});

t('dueList va dueMap: kechikkanlar bugunga yig‘iladi', () => {
  const a = MS.newMistake({ question: 'a', correct: 'x' }, '2026-12-01'); // due 12-02
  const b = MS.newMistake({ question: 'b', correct: 'x' }, D0);          // due 12-10
  const list = MS.dueList([a, b], D0);
  assert.strictEqual(list.length, 1);
  const map = MS.dueMap([a, b], D0);
  assert.strictEqual(map[D0], 1);
  assert.strictEqual(map['2026-12-10'], 1);
});

t('streak: bugun hali faol bo‘lmasa kechagidan hisoblanadi', () => {
  const act = { '2026-12-07': 2, '2026-12-08': 1 };
  assert.strictEqual(MS.streak(act, D0), 2);
  act[D0] = 1;
  assert.strictEqual(MS.streak(act, D0), 3);
  assert.strictEqual(MS.streak({}, D0), 0);
});

t('ishonch 4–5 bo‘lsa yuqori ishonch xatosi', () => {
  assert.strictEqual(MS.isHyper(MS.newMistake({ question: 'q', correct: 'a', confidence: 5 }, D0)), true);
  assert.strictEqual(MS.isHyper(MS.newMistake({ question: 'q', correct: 'a', confidence: 2 }, D0)), false);
});

t('stats: sabablar va ushlab qolish foizi', () => {
  let a = MS.newMistake({ question: 'a', correct: 'x', reason: 'rush' }, D0);
  const b = MS.newMistake({ question: 'b', correct: 'x', reason: 'rush' }, D0);
  a = MS.applyReview(a, 'got', D0);
  const s = MS.stats([a, b], D0);
  assert.strictEqual(s.total, 2);
  assert.strictEqual(s.topReason, 'rush');
  assert.strictEqual(s.retention, 100);
});

console.log('\n' + n + ' ta test o‘tdi');
