/* Har bir bo'lim rejasini alohida eslab qolish. Kalit: skill|bo'lim, shuning uchun Reading va Listening aralashmaydi. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.PlanMemory = factory();
})(this, function () {
  function snap(list) {
    return list.filter(function (n) { return n.text; }).map(function (n) { return { t: n.text, c: snap(n.children) }; });
  }
  function parts(s) {
    var out = {}, extra = [];
    s.items.forEach(function (n) {
      if (n.key) out[s.kind + '|' + n.key] = snap(n.children);
      else extra.push(n);
    });
    out['extra|' + s.kind + '|' + (s.tpl || '')] = snap(extra);
    return out;
  }
  /* Faqat o'zgargan bo'lim yoziladi, qolganlarining xotirasi tegmaydi */
  function remember(S, s) {
    if (!s || !s.sigs) return;
    var p = parts(s);
    Object.keys(p).forEach(function (k) {
      var sig = JSON.stringify(p[k]);
      if (sig !== (s.sigs[k] || '[]')) { S.plans[k] = p[k]; s.sigs[k] = sig; }
    });
  }
  function track(s) {
    var p = parts(s); s.sigs = {};
    Object.keys(p).forEach(function (k) { s.sigs[k] = JSON.stringify(p[k]); });
  }
  /* Yangilanishdan oldingi sessiyalardan xotirani tiklash */
  function init(S) {
    if (S.plans) return;
    S.plans = {};
    S.sessions.slice().sort(function (a, b) { return a.created < b.created ? -1 : 1; }).forEach(function (s) {
      s.items.forEach(function (n) { n.key = n.key || n.text; if (n.children.length) S.plans[s.kind + '|' + n.key] = snap(n.children); });
      track(s);
    });
  }
  return { remember: remember, track: track, init: init };
});
