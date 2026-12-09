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

  return {
    INTERVALS: INTERVALS, SKILLS: SKILLS, REASONS: REASONS,
    ymd: ymd, today: today, parse: parse, addDays: addDays, diffDays: diffDays, uid: uid,
    skillOf: skillOf, reasonOf: reasonOf,
    newMistake: newMistake, isHyper: isHyper, applyReview: applyReview,
    dueList: dueList, dueMap: dueMap, loggedMap: loggedMap, streak: streak, stats: stats
  };
});
