/* Reja daraxti: tarmoqli, rangli, suriladigan va kattalashadigan xarita */
(function () {
  var COL = ['#FF7A6B', '#5AA9FF', '#3FC7A0', '#A58BFF', '#F2A71B', '#FF6FA3', '#22B8CF', '#8BC34A'];
  var W = 176, H = 56, GX = 46, GY = 14;
  var st = {};
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }

  function mount(host, s, save, render) {
    var v = st.id === s.id ? st : (st = { id: s.id, x: 0, y: 0, k: 1, sel: null, full: false, d3: true, fit: true });
    var nodes = [], links = [], row = 0, maxD = 0;
    var root = { id: null, text: s.title, children: s.items };
    // bitta asosiy bo'lim bo'lsa, ranglar uning ichidagi tarmoqlarga beriladi
    var colorAt = s.items.length === 1 ? 2 : 1;

    (function place(n, d, num, color, parent, list, i) {
      var it = { n: n, d: d, num: num, c: color, x: d * (W + GX), list: list, i: i };
      maxD = Math.max(maxD, d);
      var ys = n.children.map(function (c, j) {
        var cd = d + 1;
        var cc = cd === colorAt ? COL[j % COL.length] : (cd < colorAt ? '#6B6878' : color);
        return place(c, cd, num ? num + '.' + (j + 1) : String(j + 1), cc, it, n.children, j).y;
      });
      it.y = ys.length ? (ys[0] + ys[ys.length - 1]) / 2 : row++ * (H + GY);
      nodes.push(it);
      if (parent) links.push([parent, it]);
      return it;
    })(root, 0, '', '#6B6878', null, null, 0);

    var width = maxD * (W + GX) + W, height = Math.max(1, row) * (H + GY) - GY;
    host.className = 'pt' + (v.full ? ' full' : '');
    host.innerHTML = '';
    var stage = el('div', 'pt-stage'), tilt = el('div', 'pt-tilt' + (v.d3 ? ' d3' : '')), world = el('div', 'pt-world');
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('width', width); svg.setAttribute('height', height);
    links.forEach(function (l) {
      var a = l[0], b = l[1], x1 = a.x + W, y1 = a.y + H / 2, x2 = b.x, y2 = b.y + H / 2, m = (x1 + x2) / 2;
      var p = document.createElementNS(NS, 'path');
      p.setAttribute('d', 'M' + x1 + ' ' + y1 + 'C' + m + ' ' + y1 + ' ' + m + ' ' + y2 + ' ' + x2 + ' ' + y2);
      p.setAttribute('stroke', b.c); p.setAttribute('stroke-width', Math.max(3, 9 - b.d * 2));
      svg.appendChild(p);
    });
    world.appendChild(svg);

    var selected = null;
    nodes.forEach(function (it) {
      var on = it.n.id !== null && it.n.id === v.sel;
      if (on) selected = it;
      var b = el('button', 'pt-node' + (it.d === 0 ? ' root' : '') + (on ? ' sel' : ''));
      b.type = 'button';
      b.style.cssText = 'left:' + it.x + 'px;top:' + it.y + 'px;--c:' + it.c;
      if (it.num) b.appendChild(el('i', '', it.num));
      b.appendChild(el('span', '', it.n.text || 'Yangi qadam'));
      b.setAttribute('data-n', it.n.id || '');
      if (on) selected.label = b.lastChild;
      world.appendChild(b);
    });
    tilt.appendChild(world); stage.appendChild(tilt); host.appendChild(stage);

    function apply() { world.style.transform = 'translate(' + v.x + 'px,' + v.y + 'px) scale(' + v.k + ')'; }
    function zoom(f, cx, cy) {
      var k = Math.min(2.2, Math.max(0.25, v.k * f));
      v.x = cx - (cx - v.x) * k / v.k; v.y = cy - (cy - v.y) * k / v.k; v.k = k; apply();
    }
    function fit(all) {
      var sw = stage.clientWidth, sh = stage.clientHeight;
      v.k = Math.max(all ? 0.25 : 0.68, Math.min(1.1, (sw - 24) / width, (sh - 24) / height));
      v.x = Math.max(12, (sw - width * v.k) / 2); v.y = height * v.k + 24 > sh && !all ? sh / 2 - (nodes[nodes.length - 1].y + H / 2) * v.k : (sh - height * v.k) / 2; apply();
    }
    function redraw() { mount(host, s, save, render); }
    function commit() { save(); render(); }
    function btn(parent, label, title, fn, cls) {
      var b = el('button', cls || '', label); b.type = 'button'; b.title = title; b.setAttribute('aria-label', title);
      b.onclick = fn; parent.appendChild(b); return b;
    }
    function add(parentId) { v.sel = L.addNode(s.items, parentId, '').id; v.focus = true; v.fit = true; commit(); }

    var tools = el('div', 'pt-tools');
    btn(tools, '+', 'Kattalashtirish', function () { zoom(1.25, stage.clientWidth / 2, stage.clientHeight / 2); });
    btn(tools, '−', 'Kichraytirish', function () { zoom(0.8, stage.clientWidth / 2, stage.clientHeight / 2); });
    btn(tools, '◎', 'Hammasini ko\'rsatish', function () { fit(true); });
    btn(tools, v.d3 ? '2D' : '3D', 'Ko\'rinishni almashtirish', function () { v.d3 = !v.d3; redraw(); });
    btn(tools, v.full ? '✕' : '⛶', v.full ? 'Yopish' : 'To\'liq ekran', function () { v.full = !v.full; v.fit = true; redraw(); });
    host.appendChild(tools);

    var bar = el('div', 'pt-bar');
    if (selected) {
      var n = selected.n, list = selected.list, i = selected.i;
      bar.style.setProperty('--c', selected.c);
      var inp = el('input', 'input'); inp.value = n.text; inp.placeholder = 'Qadam nomi';
      inp.oninput = function () { n.text = inp.value; selected.label.textContent = n.text || 'Yangi qadam'; save(); };
      inp.onkeydown = function (e) { if (e.key === 'Enter') inp.blur(); };
      bar.appendChild(inp);
      var acts = el('div', 'pt-acts'); bar.appendChild(acts);
      var move = function (d) { list.splice(i, 1); list.splice(i + d, 0, n); commit(); };
      btn(acts, '＋ Shox', 'Ichiga bo\'lak qo\'shish', function () { add(n.id); }, 'main');
      btn(acts, '↑', 'Oldinga surish', function () { move(-1); }).disabled = i === 0;
      btn(acts, '↓', 'Keyinga surish', function () { move(1); }).disabled = i === list.length - 1;
      btn(acts, '🗑', 'O\'chirish', function () {
        if (n.children.length && v.del !== n.id) { v.del = n.id; this.textContent = 'Shoxlari bilan?'; return; }
        L.removeNode(s.items, n.id); v.sel = null; v.fit = true; commit();
      });
    } else {
      bar.appendChild(el('div', 'small muted', 'Blokni bosing: nomlash, shox qo\'shish, tartiblash. Barmoq bilan suring, ikki barmoq bilan kattalashtiring.'));
    }
    var rootBtn = el('div', 'pt-acts'); bar.appendChild(rootBtn);
    btn(rootBtn, '＋ Yangi asosiy qadam', 'Yangi asosiy qadam', function () { add(null); });
    host.appendChild(bar);

    // surish, ikki barmoq bilan kattalashtirish va bosish
    var pts = {}, moved = 0, down = null;
    function two() {
      var a = Object.keys(pts).map(function (k) { return pts[k]; }), r = stage.getBoundingClientRect();
      return { d: Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) || 1, x: (a[0].x + a[1].x) / 2 - r.left, y: (a[0].y + a[1].y) / 2 - r.top };
    }
    stage.onpointerdown = function (e) {
      pts[e.pointerId] = { x: e.clientX, y: e.clientY };
      if (Object.keys(pts).length === 1) { moved = 0; down = e.target.closest('.pt-node'); } else down = null;
      stage.setPointerCapture(e.pointerId);
    };
    stage.onpointermove = function (e) {
      var p = pts[e.pointerId]; if (!p) return;
      var n = Object.keys(pts).length, before = n === 2 ? two() : null;
      var dx = e.clientX - p.x, dy = e.clientY - p.y;
      p.x = e.clientX; p.y = e.clientY; moved += Math.abs(dx) + Math.abs(dy);
      if (n === 1) { v.x += dx; v.y += dy; apply(); }
      else if (n === 2) { var a = two(); v.x += a.x - before.x; v.y += a.y - before.y; zoom(a.d / before.d, a.x, a.y); }
    };
    stage.onpointerup = stage.onpointercancel = function (e) {
      delete pts[e.pointerId];
      if (e.type === 'pointerup' && down && moved < 10) { v.sel = down.getAttribute('data-n') || null; v.del = null; redraw(); }
      down = null;
    };
    stage.onwheel = function (e) { e.preventDefault(); var r = stage.getBoundingClientRect(); zoom(e.deltaY < 0 ? 1.12 : 0.89, e.clientX - r.left, e.clientY - r.top); };

    if (v.fit) { v.fit = false; fit(false); } else apply();
    if (selected) {
      // tanlangan blok ekrandan chiqib qolmasin
      var sx = v.x + selected.x * v.k, sy = v.y + selected.y * v.k;
      if (sx < 0 || sy < 0 || sx + W * v.k > stage.clientWidth || sy + H * v.k > stage.clientHeight) {
        v.x = stage.clientWidth / 2 - (selected.x + W / 2) * v.k; v.y = stage.clientHeight / 2 - (selected.y + H / 2) * v.k; apply();
      }
      if (v.focus) { v.focus = false; bar.querySelector('input').focus({ preventScroll: true }); }
    }
  }
  var L = window.MS;
  window.PlanTree = { mount: function (h, s, save, render) { L = window.MS; mount(h, s, save, render); } };
})();
