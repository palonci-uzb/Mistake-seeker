/* Bilim kartalari: kalit so'z, sinonim, grammatika, lug'at. Sessiya bosqichlari ichida ishlaydi. */
(function () {
  var T = { key: ['⭐', "Kalit so'z", '#F2A71B'], syn: ['🔁', 'Sinonim', '#8B6CF0'], gram: ['🏛', 'Grammatika', '#12A594'], dict: ['📖', "Lug'at", '#3B82F6'] };
  var FORM = { key: ["So'z", "Ma'nosi / tarjimasi", 'Misol gap'], syn: ["Asosiy so'z", 'Sinonimlar (vergul bilan)', "Farqi / misol"], gram: ['Struktura', "Ma'nosi, qachon ishlatiladi", 'Misol gap'], dict: ["So'z", 'Tarjimasi', 'Misol gap'] };
  var BASE = [
    ['key', 'significant', "muhim, sezilarli", 'There was a significant increase in sales.'],
    ['key', 'fluctuate', "o'zgarib turmoq", 'Prices fluctuated between 2010 and 2015.'],
    ['syn', 'increase', 'rise, grow, climb, surge', "surge — keskin va tez o'sish; rise, grow, climb — umumiy."],
    ['syn', 'important', 'crucial, essential, vital', "crucial — hal qiluvchi; essential va vital — usiz bo'lmaydigan."],
    ['gram', 'In spite of / Despite', "...ga qaramay. Keyin ot yoki V-ing keladi.", 'Despite the difficulties, he continued working.'],
    ['gram', 'There was a + adj + noun + in', "Task 1 da o'zgarishni ot bilan ifodalash", 'There was a sharp fall in prices.'],
    ['dict', 'sustainable', 'barqaror, tabiatga zarar yetkazmaydigan', 'We need sustainable energy.']
  ].map(function (a, i) { return { id: 'b' + i, type: a[0], w: a[1], m: a[2], ex: a[3] }; });
  var open = {};
  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function btn(p, text, cls, fn) { var b = el('button', text, cls); b.type = 'button'; b.onclick = fn; p.appendChild(b); return b; }
  function all(S) { return BASE.concat(S.cards || []); }
  function shelfKey(s) { return s.kind + '|' + (s.tpl || ''); }

  function card(S, c, save) {
    var t = T[c.type], d = el('div', '', 'kc'); d.style.setProperty('--c', t[2]);
    S.learned = S.learned || {};
    d.appendChild(el('small', t[0] + ' ' + t[1]));
    d.appendChild(el('h4', c.w));
    var back = el('div', '', 'kc-back'); back.hidden = true;
    if (c.type === 'syn') {
      var orbit = el('div', '', 'kc-orbit');
      c.m.split(',').forEach(function (x) { if (x.trim()) orbit.appendChild(el('span', x.trim())); });
      d.appendChild(orbit);
      back.appendChild(el('p', c.ex));
    } else { back.appendChild(el('p', c.m)); back.appendChild(el('p', c.ex, 'ex')); }
    var show = btn(d, c.type === 'syn' ? "👁 Farqini ko'rish" : "👁 Avval eslang, keyin oching", 'kc-show', function () { back.hidden = !back.hidden; });
    d.appendChild(back);
    var ok = btn(d, '', 'kc-ok', function () { S.learned[c.id] = !S.learned[c.id]; paint(); save(); });
    function paint() { ok.textContent = S.learned[c.id] ? "✓ O'rgandim" : "O'rgandim deb belgilash"; d.classList.toggle('done', !!S.learned[c.id]); }
    paint();
    return d;
  }

  function picker(S, s, save, render, openSheet, type) {
    S.cards = S.cards || []; S.shelf = S.shelf || {};
    var k = shelfKey(s);
    openSheet('Kartalar qo\'shish', '<div id="kp"></div>', '<button class="btn primary" data-act="closesheet">Tayyor</button>');
    var host = document.getElementById('kp');
    function draw() {
      var shelf = S.shelf[k] || [];
      host.innerHTML = '';
      var tabs = el('div', '', 'kp-tabs');
      Object.keys(T).forEach(function (id) { btn(tabs, T[id][0] + ' ' + T[id][1], id === type ? 'on' : '', function () { type = id; draw(); }); });
      host.appendChild(tabs);
      all(S).filter(function (c) { return c.type === type; }).forEach(function (c) {
        var on = shelf.indexOf(c.id) >= 0, row = el('div', '', 'kp-row');
        btn(row, (on ? '✅ ' : '➕ ') + c.w + ' — ' + c.m, on ? 'on' : '', function () {
          S.shelf[k] = on ? shelf.filter(function (x) { return x !== c.id; }) : shelf.concat(c.id);
          open[k] = true; save(); render(); draw();
        });
        if (c.id[0] === 'u') btn(row, '🗑', 'del', function () {
          if (this.textContent === '🗑') { this.textContent = "O'chirilsinmi?"; return; }
          S.cards = S.cards.filter(function (x) { return x.id !== c.id; }); save(); render(); draw();
        });
        host.appendChild(row);
      });
      host.appendChild(el('h4', 'Yangi ' + T[type][1].toLowerCase() + " qo'shish"));
      var inputs = FORM[type].map(function (ph) { var i = el('textarea', '', 'input'); i.rows = 1; i.placeholder = ph; host.appendChild(i); return i; });
      btn(host, "＋ Qo'shish", 'btn primary', function () {
        var v = inputs.map(function (i) { return i.value.trim(); });
        if (!v[0]) { inputs[0].focus(); return; }
        var id = 'u' + Date.now().toString(36);
        S.cards.push({ id: id, type: type, w: v[0], m: v[1], ex: v[2] });
        S.shelf[k] = (S.shelf[k] || []).concat(id); open[k] = true; save(); render(); draw();
      });
    }
    draw();
  }

  function mount(view, S, s, save, render, openSheet) {
    var at = view.querySelector('.coach') || view.querySelector('.card, .warn');
    if (!at) return;
    var k = shelfKey(s), ids = (S.shelf || {})[k] || [];
    var mine = all(S).filter(function (c) { return ids.indexOf(c.id) >= 0; });
    var box = el('div', '', 'shelf'), head = el('div', '', 'shelf-head');
    btn(head, '🎒 Kartalarim (' + mine.length + ') ' + (open[k] ? '▲' : '▼'), 'grow', function () { open[k] = !open[k]; render(); });
    btn(head, "＋ Qo'shish", 'add', function () { picker(S, s, save, render, openSheet, 'key'); });
    box.appendChild(head);
    if (open[k]) {
      if (!mine.length) box.appendChild(el('p', "Hali karta yo'q. «＋ Qo'shish» orqali kalit so'z, sinonim, struktura yoki lug'at tanlang.", 'small muted'));
      mine.forEach(function (c) { box.appendChild(card(S, c, save)); });
    }
    at.parentNode.insertBefore(box, at);
  }
  window.Cards = { mount: mount };
})();
