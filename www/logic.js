/* Xato Ovchisi — sof mantiq (UI'dan mustaqil).
   Grow Up ilovasiga ko'chirishda aynan shu fayl o'zgarishsiz ishlaydi. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.MS = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Qayta sinash oraliqlari (kun): 1 → 3 → 7 → 14 → 30
  var INTERVALS = [1, 3, 7, 14, 30];

  var SKILLS = [
    { id: 'listening', name: 'Listening', color: '#5AA9FF' },
    { id: 'reading',   name: 'Reading',   color: '#3FC7A0' },
    { id: 'writing',   name: 'Writing',   color: '#A58BFF' },
    { id: 'speaking',  name: 'Speaking',  color: '#FF7A6B' },
    { id: 'other',     name: 'Boshqa',    color: '#FFC24B' }
  ];

  var REASONS = [
    { id: 'gap',      name: 'Bilmas edim',        tip: "Bu — bilim bo'shlig'i. Qoidani o'z so'zlaringiz bilan yozing va 3 ta yangi misol tuzing." },
    { id: 'rush',     name: 'Shoshildim',         tip: "Javob berishdan oldin savolni ikki marta o'qing. 5 soniyalik pauza — eng arzon yaxshilanish." },
    { id: 'misread',  name: "Noto'g'ri tushundim", tip: "Savolning kalit so'zlarini (NOT, ONLY, TRUE/FALSE) belgilab o'qing." },
    { id: 'trap',     name: "Tuzoqqa tushdim",    tip: "Distractor turini nomlang (sinonim, raqam almashishi). Shu turdagi 5 ta savolni alohida ishlang." },
    { id: 'time',     name: 'Vaqt yetmadi',       tip: "Har bo'lim uchun vaqt chegarasini qo'ying va taymer bilan mashq qiling." }
  ];

  function pad(n) { return String(n).padStart(2, '0'); }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function today() { return ymd(new Date()); }
  function parse(s) { var p = s.split('-').map(Number); return new Date(p[0], p[1] - 1, p[2]); }
  function addDays(s, n) { var d = parse(s); d.setDate(d.getDate() + n); return ymd(d); }
  function diffDays(a, b) { return Math.round((parse(a) - parse(b)) / 86400000); }

  function uid() { return Date.now().toString(36) + Math.random().toString(36).slice(2, 7); }

  function skillOf(id) { return SKILLS.filter(function (s) { return s.id === id; })[0] || SKILLS[4]; }
  function reasonOf(id) { return REASONS.filter(function (r) { return r.id === id; })[0] || REASONS[0]; }

  /** Yangi xato yozuvini yaratadi. Birinchi qayta sinash — ertaga. */
  function newMistake(input, now) {
    var t = now || today();
    return {
      id: uid(),
      created: t,
      skill: input.skill || 'other',
      reason: input.reason || 'gap',
      question: (input.question || '').trim(),
      mine: (input.mine || '').trim(),
      correct: (input.correct || '').trim(),
      why: (input.why || '').trim(),
      rule: (input.rule || '').trim(),
      next: (input.next || '').trim(),
      confidence: Math.min(5, Math.max(1, Number(input.confidence) || 3)),
      stage: 0,
      due: addDays(t, INTERVALS[0]),
      repeats: 0,
      mastered: false,
      history: []
    };
  }

  /** Yuqori ishonch bilan qilingan xato — eng kuchli o'rganish nuqtasi (hypercorrection). */
  function isHyper(m) { return m.confidence >= 4; }

  /**
   * Qayta sinash natijasini qo'llaydi.
   * result: 'got' (esladim) | 'part' (qisman) | 'miss' (yana xato)
   */
  function applyReview(m, result, now) {
    var t = now || today();
    var next = JSON.parse(JSON.stringify(m));
    next.history.push({ date: t, result: result });
    if (result === 'got') {
      next.stage += 1;
      if (next.stage >= INTERVALS.length) {
        next.mastered = true;
        next.due = null;
      } else {
        next.due = addDays(t, INTERVALS[next.stage]);
      }
    } else if (result === 'part') {
      next.due = addDays(t, Math.max(1, Math.ceil(INTERVALS[next.stage] / 2)));
    } else {
      next.stage = 0;
      next.repeats += 1;
      next.mastered = false;
      next.due = addDays(t, 1);
    }
    return next;
  }

  function dueList(mistakes, now) {
    var t = now || today();
    return mistakes
      .filter(function (m) { return !m.mastered && m.due && m.due <= t; })
      .sort(function (a, b) { return a.due < b.due ? -1 : a.due > b.due ? 1 : 0; });
  }

  /** Kalendar uchun: sana → shu kuni sinaladigan xatolar soni (kechikkanlari bugunga yig'iladi). */
  function dueMap(mistakes, now) {
    var t = now || today();
    var map = {};
    mistakes.forEach(function (m) {
      if (m.mastered || !m.due) return;
      var d = m.due < t ? t : m.due;
      map[d] = (map[d] || 0) + 1;
    });
    return map;
  }

  function loggedMap(mistakes) {
    var map = {};
    mistakes.forEach(function (m) { map[m.created] = (map[m.created] || 0) + 1; });
    return map;
  }

  /** Ketma-ket faol kunlar. Bugun hali faol bo'lmasa, kechagidan hisoblanadi (streak uzilmaydi). */
  function streak(activity, now) {
    var t = now || today();
    var d = activity[t] ? t : addDays(t, -1);
    var n = 0;
    while (activity[d]) { n += 1; d = addDays(d, -1); }
    return n;
  }

  function stats(mistakes, now) {
    var t = now || today();
    var total = mistakes.length;
    var mastered = mistakes.filter(function (m) { return m.mastered; }).length;
    var repeated = mistakes.filter(function (m) { return m.repeats > 0; }).length;
    var byReason = {}, bySkill = {};
    REASONS.forEach(function (r) { byReason[r.id] = 0; });
    SKILLS.forEach(function (s) { bySkill[s.id] = 0; });
    var got = 0, tried = 0;
    mistakes.forEach(function (m) {
      byReason[m.reason] = (byReason[m.reason] || 0) + 1;
      bySkill[m.skill] = (bySkill[m.skill] || 0) + 1;
      m.history.forEach(function (h) {
        if (diffDays(t, h.date) <= 30) {
          tried += 1;
          if (h.result === 'got') got += 1;
        }
      });
    });
    var topReason = null, max = 0;
    Object.keys(byReason).forEach(function (k) { if (byReason[k] > max) { max = byReason[k]; topReason = k; } });
    return {
      total: total, mastered: mastered, repeated: repeated,
      byReason: byReason, bySkill: bySkill,
      retention: tried ? Math.round((got / tried) * 100) : null,
      masteredPct: total ? Math.round((mastered / total) * 100) : 0,
      topReason: topReason
    };
  }

  /* ======== Mashq sessiyalari: reja daraxti, band, kalibratsiya ======== */
  var T1 = ["Savol va grafikni tahlil qilish", "Intro (parafraz)", "Overview (2 ta asosiy trend)", "Body 1", "Body 2",
    "Sample o'qish", "Tekshirish (grammatika, 150+ so'z)", "Qayta yozish"];
  var T2 = ["Savolni tahlil qilish va reja", "Intro", "Body 1", "Body 2", "Conclusion",
    "Sample o'qish", "Tekshirish (grammatika, 250+ so'z)", "Qayta yozish"];

  function passage(i) { return { t: "Passage " + i, c: ["Skim qilish (2 daq)", "Savollarni ishlash", "Kalit so'zlarni belgilash"] }; }
  function section(i) { return { t: "Section " + i, c: ["Savollarni oldindan o'qish", "Tinglash va yozish"] }; }

  var TEMPLATES = {
    writing: [
      { name: "Task 1 + Task 2", min: 60, items: [{ t: "Writing Task 1", c: T1 }, { t: "Writing Task 2", c: T2 }] },
      { name: "Faqat Task 1", min: 20, items: [{ t: "Writing Task 1", c: T1 }] },
      { name: "Faqat Task 2", min: 40, items: [{ t: "Writing Task 2", c: T2 }] }
    ],
    reading: [
      { name: "3 ta passage", min: 60, items: [passage(1), passage(2), passage(3), "Javoblarni ko'chirish", "Tekshirish"] },
      { name: "1 ta passage", min: 20, items: [passage(1), "Tekshirish"] }
    ],
    listening: [
      { name: "4 ta section", min: 40, items: [section(1), section(2), section(3), section(4), "Javoblarni ko'chirish", "Tekshirish"] },
      { name: "1 ta section", min: 10, items: [section(1), "Tekshirish"] }
    ],
    speaking: [
      { name: "Part 1–3", min: 15, items: [
        { t: "Part 1", c: ["Savollarga javob berish", "O'zimni yozib olish"] },
        { t: "Part 2", c: ["1 daqiqa tayyorlanish (reja)", "2 daqiqa gapirish"] },
        { t: "Part 3", c: ["Savollarga javob berish"] },
        "Yozuvni eshitish", "Xatolarni topish"
      ] }
    ],
    other: [
      { name: "Bo'sh reja", min: 0, items: [] }
    ]
  };

  var BANDS = [];
  for (var bnd = 4; bnd <= 9; bnd += 0.5) BANDS.push(bnd);

  function isGridKind(k) { return k === 'listening' || k === 'reading'; }

  function buildNodes(list) {
    return (list || []).map(function (x) {
      var o = typeof x === 'object';
      return { id: uid(), text: o ? x.t : x, done: false, children: o ? buildNodes(x.c) : [] };
    });
  }
  function leaves(tree) {
    var out = [];
    (function walk(list) { list.forEach(function (n) { if (n.children.length) walk(n.children); else out.push(n); }); })(tree);
    return out;
  }
  function progress(tree) {
    var l = leaves(tree);
    return { done: l.filter(function (n) { return n.done; }).length, total: l.length };
  }
  /** Belgilanmagan oxirgi qadamlar, yo'li bilan: "Writing Task 1 › Body 2" */
  function unticked(tree) {
    var out = [];
    (function walk(list, prefix) {
      list.forEach(function (n) {
        var p = prefix.concat(n.text);
        if (n.children.length) walk(n.children, p);
        else if (!n.done) out.push(p.join(' › '));
      });
    })(tree, []);
    return out;
  }
  function normalize(tree) {
    (function walk(list) {
      list.forEach(function (n) {
        if (n.children.length) { walk(n.children); n.done = n.children.every(function (c) { return c.done; }); }
      });
    })(tree);
    return tree;
  }
  function findNode(tree, id) {
    var hit = null;
    (function walk(list) { list.forEach(function (n) { if (n.id === id) hit = n; else walk(n.children); }); })(tree);
    return hit;
  }
  function setAll(n, v) { n.done = v; n.children.forEach(function (c) { setAll(c, v); }); }
  function toggleNode(tree, id) {
    var n = findNode(tree, id);
    if (!n) return tree;
    setAll(n, !n.done);
    return normalize(tree);
  }
  function addNode(tree, parentId, text) {
    var node = { id: uid(), text: text || '', done: false, children: [] };
    if (!parentId) tree.push(node);
    else {
      var p = findNode(tree, parentId);
      if (!p) return null;
      p.children.push(node);
    }
    normalize(tree);
    return node;
  }
  function removeNode(tree, id) {
    (function walk(list) {
      for (var i = list.length - 1; i >= 0; i--) {
        if (list[i].id === id) list.splice(i, 1); else walk(list[i].children);
      }
    })(tree);
    return normalize(tree);
  }
  /** Nomi yozilmagan bo'sh bo'laklarni olib tashlaydi. */
  function pruneEmpty(tree) {
    (function walk(list) {
      for (var i = list.length - 1; i >= 0; i--) {
        walk(list[i].children);
        if (!String(list[i].text).trim() && !list[i].children.length) list.splice(i, 1);
      }
    })(tree);
    return normalize(tree);
  }

  // Taxminiy band (Academic jadvali, 40 ta savol). Rasmiy natija emas.
  var BAND_L = [[39, 9], [37, 8.5], [35, 8], [32, 7.5], [30, 7], [26, 6.5], [23, 6], [18, 5.5], [16, 5], [13, 4.5], [10, 4]];
  var BAND_R = [[39, 9], [37, 8.5], [35, 8], [33, 7.5], [30, 7], [27, 6.5], [23, 6], [19, 5.5], [15, 5], [13, 4.5], [10, 4]];
  function bandFromRaw(kind, raw, n) {
    if (n !== 40) return null;
    var t = kind === 'listening' ? BAND_L : kind === 'reading' ? BAND_R : null;
    if (!t) return null;
    for (var i = 0; i < t.length; i++) if (raw >= t[i][0]) return t[i][1];
    return 3.5;
  }

  var CONF_LEVEL = { 25: 1, 50: 3, 75: 4, 100: 5 };
  function confToLevel(pct) { return CONF_LEVEL[pct] || 3; }

  /** Ishonch foizi va haqiqiy natijani solishtiradi (o'zini baholash aniqligi). */
  function calibration(sessions) {
    var buckets = { 25: { n: 0, wrong: 0 }, 50: { n: 0, wrong: 0 }, 75: { n: 0, wrong: 0 }, 100: { n: 0, wrong: 0 } };
    var rated = 0, expected = 0, actual = 0, diffs = [];
    sessions.forEach(function (s) {
      if (!s.checked) return;
      var wrong = s.wrong || [];
      Object.keys(s.conf || {}).forEach(function (q) {
        var pct = s.conf[q], b = buckets[pct];
        if (!b) return;
        var isWrong = wrong.indexOf(Number(q)) > -1;
        b.n += 1; if (isWrong) b.wrong += 1;
        rated += 1; expected += pct / 100; if (!isWrong) actual += 1;
      });
      if (s.estBand != null && s.realBand != null && !isGridKind(s.kind)) diffs.push(s.estBand - s.realBand);
    });
    return {
      buckets: buckets, rated: rated, expected: expected, actual: actual,
      bandPairs: diffs.length,
      avgBandDiff: diffs.length ? diffs.reduce(function (a, c) { return a + c; }, 0) / diffs.length : null
    };
  }

  return {
    INTERVALS: INTERVALS, SKILLS: SKILLS, REASONS: REASONS,
    ymd: ymd, today: today, parse: parse, addDays: addDays, diffDays: diffDays, uid: uid,
    skillOf: skillOf, reasonOf: reasonOf,
    newMistake: newMistake, isHyper: isHyper, applyReview: applyReview,
    dueList: dueList, dueMap: dueMap, loggedMap: loggedMap, streak: streak, stats: stats,
    TEMPLATES: TEMPLATES, BANDS: BANDS, isGridKind: isGridKind, buildNodes: buildNodes, leaves: leaves, progress: progress,
    unticked: unticked, normalize: normalize, findNode: findNode, toggleNode: toggleNode, addNode: addNode,
    removeNode: removeNode, pruneEmpty: pruneEmpty, bandFromRaw: bandFromRaw, confToLevel: confToLevel, calibration: calibration
  };
});
