const assert = require('assert');
const MS = require('../www/logic.js');

let n = 0;
function t(name, fn) { fn(); n += 1; console.log('ok -', name); }

function writingTree() { return MS.buildNodes(MS.TEMPLATES.writing[0].items); }

t('Writing shabloni: Task 1 ichida Intro, Overview, Body, Sample, Tekshirish, Qayta yozish', () => {
  const tree = writingTree();
  assert.strictEqual(tree.length, 2);
  const names = tree[0].children.map((c) => c.text).join('|');
  ['Intro', 'Overview', 'Body 1', 'Body 2', 'Sample', 'Tekshirish', 'Qayta yozish'].forEach((k) => assert.ok(names.indexOf(k) > -1, k));
  // sample o'qish tekshirishdan oldin
  const i = tree[0].children.findIndex((c) => /Sample/.test(c.text));
  const j = tree[0].children.findIndex((c) => /Tekshirish/.test(c.text));
  assert.ok(i < j);
});

t('progress faqat oxirgi qadamlarni sanaydi', () => {
  const tree = writingTree();
  const p = MS.progress(tree);
  assert.strictEqual(p.total, 16);
  assert.strictEqual(p.done, 0);
});

t('ota qadam belgilansa bolalari ham belgilanadi, bola belgilansa ota yangilanadi', () => {
  const tree = writingTree();
  MS.toggleNode(tree, tree[0].id);
  assert.strictEqual(MS.progress(tree).done, 8);
  assert.strictEqual(tree[0].done, true);
  MS.toggleNode(tree, tree[0].children[3].id); // Body 2 ni olib tashlash
  assert.strictEqual(tree[0].done, false);
  assert.strictEqual(MS.progress(tree).done, 7);
});

t('belgilanmaganlar yo‘li bilan chiqadi', () => {
  const tree = writingTree();
  MS.toggleNode(tree, tree[0].id);
  const left = MS.unticked(tree);
  assert.strictEqual(left.length, 8);
  assert.ok(left[0].indexOf('Writing Task 2 › ') === 0);
  tree[1].children.forEach((c) => MS.toggleNode(tree, c.id));
  assert.deepStrictEqual(MS.unticked(tree), []);
});

t('bo‘lak qo‘shish: lahzada ota qadam yana belgilanmagan bo‘ladi', () => {
  const tree = writingTree();
  MS.toggleNode(tree, tree[0].children[1].id);
  MS.toggleNode(tree, tree[0].id);
  assert.strictEqual(tree[0].done, true);
  const body1 = tree[0].children[3];
  const node = MS.addNode(tree, body1.id, 'Birinchi gap');
  assert.strictEqual(body1.children.length, 1);
  assert.strictEqual(tree[0].done, false);
  assert.ok(MS.unticked(tree).some((x) => /Body 2 › Birinchi gap/.test(x) || /Body 1/.test(x) || /Birinchi gap/.test(x)));
  MS.removeNode(tree, node.id);
  assert.strictEqual(MS.findNode(tree, node.id), null);
});

t('bo‘sh bo‘laklar olib tashlanadi', () => {
  const tree = MS.buildNodes(['A', 'B']);
  MS.addNode(tree, null, '');
  MS.addNode(tree, tree[0].id, '  ');
  MS.pruneEmpty(tree);
  assert.strictEqual(tree.length, 2);
  assert.strictEqual(tree[0].children.length, 0);
});

t('bandFromRaw: Listening va Reading jadvallari', () => {
  assert.strictEqual(MS.bandFromRaw('listening', 30, 40), 7);
  assert.strictEqual(MS.bandFromRaw('reading', 30, 40), 7);
  assert.strictEqual(MS.bandFromRaw('listening', 32, 40), 7.5);
  assert.strictEqual(MS.bandFromRaw('reading', 32, 40), 7);
  assert.strictEqual(MS.bandFromRaw('reading', 33, 40), 7.5);
  assert.strictEqual(MS.bandFromRaw('listening', 40, 40), 9);
  assert.strictEqual(MS.bandFromRaw('reading', 5, 40), 3.5);
  assert.strictEqual(MS.bandFromRaw('reading', 20, 30), null);
  assert.strictEqual(MS.bandFromRaw('writing', 30, 40), null);
});

t('ishonch foizi xato darajasiga aylanadi', () => {
  assert.strictEqual(MS.confToLevel(25), 1);
  assert.strictEqual(MS.confToLevel(50), 3);
  assert.strictEqual(MS.confToLevel(75), 4);
  assert.strictEqual(MS.confToLevel(100), 5);
  assert.strictEqual(MS.confToLevel(0), 3);
  assert.strictEqual(MS.isHyper(MS.newMistake({ question: 'q', correct: 'a', confidence: MS.confToLevel(100) }, '2026-12-09')), true);
});

t('kalibratsiya: kutilgan va haqiqiy to‘g‘ri javoblar', () => {
  const s = { checked: true, kind: 'listening', conf: { 1: 100, 2: 100, 3: 50, 4: 25 }, wrong: [2, 4] };
  const c = MS.calibration([s]);
  assert.strictEqual(c.rated, 4);
  assert.strictEqual(c.actual, 2);
  assert.ok(Math.abs(c.expected - 2.75) < 1e-9);
  assert.deepStrictEqual(c.buckets[100], { n: 2, wrong: 1 });
  assert.deepStrictEqual(c.buckets[25], { n: 1, wrong: 1 });
});

t('kalibratsiya: tekshirilmagan sessiya hisobga olinmaydi, band farqi o‘rtachasi', () => {
  const a = { checked: false, kind: 'writing', conf: {}, wrong: [], estBand: 7, realBand: 6 };
  const b = { checked: true, kind: 'writing', conf: {}, wrong: [], estBand: 7, realBand: 6 };
  const c = { checked: true, kind: 'speaking', conf: {}, wrong: [], estBand: 6, realBand: 6.5 };
  const r = MS.calibration([a, b, c]);
  assert.strictEqual(r.bandPairs, 2);
  assert.ok(Math.abs(r.avgBandDiff - 0.25) < 1e-9);
});

console.log('\n' + n + ' ta sessiya testi o‘tdi');
