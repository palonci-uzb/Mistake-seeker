(function () {
  'use strict';
  var L = window.MS;

  /* ============ Holat va saqlash (localStorage, offline) ============ */
  var KEY = 'xatoOvchisi.v1';
  var EVENT_COLORS = ['#FF7A6B', '#3FC7A0', '#5AA9FF', '#FFC24B', '#A58BFF', '#FF8DB4'];
  var MONTHS = ['Yanvar', 'Fevral', 'Mart', 'Aprel', 'May', 'Iyun', 'Iyul', 'Avgust', 'Sentabr', 'Oktabr', 'Noyabr', 'Dekabr'];
  var DOW = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];
  var DOW_LONG = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];
  var PROTOCOL = [
    { t: 'Mashq', s: 'IELTS topshiriqlarini bajaring', m: '20 daq' },
    { t: 'Xato ovi', s: 'Xatolarni toping va jurnalga yozing', m: '10 daq' },
    { t: "Chuqur o'rganish", s: "Sababini tushuning, yangi misollar tuzing", m: '10 daq' },
    { t: 'Eslab topish', s: "Javobni yopib, o'zingiz eslang (Sinash)", m: '5 daq' },
    { t: 'Fikr', s: "Bugun nimani o'rgandim?", m: '2 daq' }
  ];

  function blank() {
    return { mistakes: [], events: [], activity: {}, daily: {}, reframes: [], settings: { examDate: '', goal: 3 } };
  }
  var S;
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      S = raw ? Object.assign(blank(), JSON.parse(raw)) : blank();
    } catch (e) { S = blank(); }
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* xotira to'la bo'lishi mumkin */ } }
  function bump() { var t = L.today(); S.activity[t] = (S.activity[t] || 0) + 1; }
  load();

  /* ============ Yordamchilar ============ */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function dayName(s) { return DOW_LONG[L.parse(s).getDay()]; }
  function fmtLong(s) { var d = L.parse(s); return d.getDate() + ' ' + MONTHS[d.getMonth()].toLowerCase() + ', ' + dayName(s).toLowerCase(); }
  function mondayIndex(d) { return (d.getDay() + 6) % 7; }

  var toastTimer;
  function toast(msg) {
    var el = $('#toast');
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2600);
  }

  var IC = {
    home: '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>',
    book: '<path d="M5 4.5h11a3 3 0 0 1 3 3V20H8a3 3 0 0 1-3-3z"/><path d="M5 17a3 3 0 0 1 3-3h11"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 5v6h-6"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15.5" rx="3.5"/><path d="M8 3v4M16 3v4M3.5 10h17"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.9-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.9.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.9 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.9.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.9-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.9V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    left: '<path d="m15 5-7 7 7 7"/>',
    right: '<path d="m9 5 7 7-7 7"/>',
    wind: '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h16a3 3 0 1 1-3 3M3 16h8"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>'
  };
  function svg(name) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[name] + '</svg>'; }

  /* ============ Navigatsiya ============ */
  var tab = 'home';
  var ui = {
    filter: 'all', query: '',
    calMode: 'month', calCursor: L.today().slice(0, 7), calSel: L.today(),
    review: null
  };

  var TABS = [
    { id: 'home', name: 'Bugun', icon: 'home' },
    { id: 'journal', name: 'Jurnal', icon: 'book' },
    { id: 'review', name: 'Sinash', icon: 'refresh' },
    { id: 'calendar', name: 'Kalendar', icon: 'cal' },
    { id: 'stats', name: 'Natija', icon: 'chart' }
  ];

  function renderNav() {
    var due = L.dueList(S.mistakes).length;
    $('#nav').innerHTML = TABS.map(function (t) {
      return '<button class="nav-item' + (t.id === tab ? ' active' : '') + '" data-act="tab" data-id="' + t.id + '">' +
        svg(t.icon) + '<span>' + t.name + '</span>' +
        (t.id === 'review' && due ? '<b class="nav-badge">' + due + '</b>' : '') + '</button>';
    }).join('');
  }

  function render() {
    var v = $('#view');
    var keep = v.scrollTop;
    var views = { home: vHome, journal: vJournal, review: vReview, calendar: vCalendar, stats: vStats };
    v.innerHTML = views[tab]();
    renderNav();
    if (tab !== 'review') v.scrollTop = keep;
  }
  function go(t) { tab = t; $('#view').scrollTop = 0; render(); }

  /* ============ BUGUN ============ */
  function greeting() {
    var h = new Date().getHours();
    return h < 5 ? 'Xayrli tun' : h < 12 ? 'Xayrli tong' : h < 18 ? 'Xayrli kun' : 'Xayrli kech';
  }

  function vHome() {
    var t = L.today();
    var due = L.dueList(S.mistakes).length;
    var st = L.streak(S.activity);
    var daily = S.daily[t] || { steps: [false, false, false, false, false], reflection: '' };
    var done = daily.steps.filter(Boolean).length;
    var loggedToday = S.mistakes.filter(function (m) { return m.created === t; }).length;
    var exam = S.settings.examDate;
    var examLeft = exam ? L.diffDays(exam, t) : null;

    var pills = '<span class="pill">🔥 ' + st + ' kun ketma-ket</span>' +
      '<span class="pill">🎯 Bugun ' + loggedToday + '/' + S.settings.goal + ' xato</span>';
    if (examLeft !== null && examLeft >= 0) pills += '<span class="pill">🗓 IELTS: ' + examLeft + ' kun</span>';

    var weekHtml = miniWeek(t);

    return '' +
      '<div class="head"><div><h1>' + greeting() + '</h1><div class="sub">' + fmtLong(t) + '</div></div>' +
      '<button class="icon-btn" data-act="settings" aria-label="Sozlamalar">' + svg('gear') + '</button></div>' +

      '<div class="hero"><div class="kicker">XATO OVCHISI</div>' +
      '<h2>Xato — bu baho emas, ma\'lumot.</h2><div class="pills">' + pills + '</div></div>' +

      (due
        ? '<div class="card"><div class="row between"><div class="grow"><h2>Qayta sinash vaqti</h2>' +
          '<div class="hint">' + due + ' ta xato sizni kutyapti. Eslab topish — eng kuchli o\'rganish.</div></div>' +
          '<button class="btn primary" data-act="tab" data-id="review">Boshlash</button></div></div>'
        : '') +

      '<div class="grid2" style="margin-bottom:14px">' +
      '<button class="tile" data-act="add"><div class="ico" style="background:var(--coral)">' + svg('plus') + '</div><b>Xato qo\'shish</b><span>Topdingizmi? Yozib qo\'ying — bu g\'alaba.</span></button>' +
      '<button class="tile" data-act="reset"><div class="ico" style="background:var(--sky)">' + svg('wind') + '</div><b>3 daqiqalik Reset</b><span>Xafa bo\'ldingizmi? Avval nafas.</span></button>' +
      '<button class="tile" data-act="reframe"><div class="ico" style="background:var(--lav)">' + svg('bulb') + '</div><b>Fikrni almashtirish</b><span>"Men yomonman" → "Men hali..."</span></button>' +
      '<button class="tile" data-act="tab" data-id="stats"><div class="ico" style="background:var(--mint)">' + svg('target') + '</div><b>Yutuqlarim</b><span>' + S.mistakes.filter(function (m) { return m.mastered; }).length + ' ta xato o\'zlashtirildi</span></button>' +
      '</div>' +

      '<div class="card"><div class="row between"><h2>Bugungi reja</h2><span class="time-chip">' + done + '/5</span></div>' +
      '<div style="margin-top:8px">' + PROTOCOL.map(function (p, i) {
        return '<div class="step' + (daily.steps[i] ? ' done' : '') + '" data-act="step" data-i="' + i + '">' +
          '<div class="check">' + svg('check') + '</div><div class="grow"><div class="step-t">' + p.t + '</div><div class="step-s">' + p.s + '</div></div>' +
          '<span class="time-chip">' + p.m + '</span></div>';
      }).join('') + '</div>' +
      '<div class="field" style="margin:12px 0 0"><label>Bugun nimani o\'rgandim?</label>' +
      '<textarea class="textarea" id="reflection" placeholder="Bitta jumla ham yetadi...">' + esc(daily.reflection) + '</textarea></div></div>' +

      '<div class="card"><div class="row between" style="margin-bottom:12px"><h2>Bu hafta</h2>' +
      '<button class="time-chip" data-act="tab" data-id="calendar">Kalendar →</button></div>' + weekHtml + '</div>' +

      '<div class="quote"><b>Men performer emas, o\'rganuvchiman.</b>Har bir xato keyingi nimani o\'rganishimni ko\'rsatadi.</div>' +
      '<div class="spacer"></div>';
  }

  function miniWeek(t) {
    var d = L.parse(t);
    var start = L.addDays(t, -mondayIndex(d));
    var dm = L.dueMap(S.mistakes), lm = L.loggedMap(S.mistakes);
    var cells = '';
    for (var i = 0; i < 7; i++) {
      var day = L.addDays(start, i);
      cells += '<button class="cell' + (day === t ? ' today' : '') + '" data-act="calday" data-d="' + day + '">' +
        '<span class="dow-s">' + DOW[i] + '</span><span class="n">' + L.parse(day).getDate() + '</span>' +
        '<span class="ds">' + dots(day, dm, lm) + '</span></button>';
    }
    return '<div class="mini-week">' + cells + '</div>';
  }

  function dots(day, dm, lm) {
    var h = '';
    if (dm[day]) h += '<i style="--c:var(--coral)"></i>';
    if (lm[day]) h += '<i style="--c:var(--mint)"></i>';
    S.events.filter(function (e) { return e.date === day; }).slice(0, 2).forEach(function (e) { h += '<i style="--c:' + e.color + '"></i>'; });
    return h;
  }

  /* ============ JURNAL ============ */
  function vJournal() {
    var list = S.mistakes.slice().sort(function (a, b) { return a.created < b.created ? 1 : a.created > b.created ? -1 : 0; });
    if (ui.filter !== 'all') list = list.filter(function (m) { return m.skill === ui.filter; });
    if (ui.query) {
      var q = ui.query.toLowerCase();
      list = list.filter(function (m) { return (m.question + ' ' + m.correct + ' ' + m.rule + ' ' + m.why).toLowerCase().indexOf(q) > -1; });
    }

    var chips = '<button class="chip' + (ui.filter === 'all' ? ' on' : '') + '" data-act="filter" data-id="all">Hammasi</button>' +
      L.SKILLS.map(function (s) {
        return '<button class="chip' + (ui.filter === s.id ? ' on' : '') + '" style="--c:' + s.color + '" data-act="filter" data-id="' + s.id + '">' + s.name + '</button>';
      }).join('');

    var body = list.length ? list.map(mCard).join('') :
      '<div class="empty"><div class="big">🎯</div><b>' + (S.mistakes.length ? 'Hech narsa topilmadi' : 'Birinchi xatoni ovlang') + '</b>' +
      '<p>' + (S.mistakes.length ? 'Filtrni o\'zgartirib ko\'ring.' : 'Xato topganingizda uni shu yerga yozing. Ilova o\'zi qachon qayta sinashni eslatadi.') + '</p></div>';

    return '<div class="head"><div><h1>Xato jurnali</h1><div class="sub">' + S.mistakes.length + ' ta xato ovlandi</div></div></div>' +
      '<div class="search">' + svg('search') + '<input class="input" id="q" placeholder="Qidirish..." value="' + esc(ui.query) + '"></div>' +
      '<div class="filters">' + chips + '</div>' + body + '<div style="height:80px"></div>' +
      '<button class="fab" data-act="add" aria-label="Xato qo\'shish">' + svg('plus') + '</button>';
  }

  function mCard(m) {
    var sk = L.skillOf(m.skill), rs = L.reasonOf(m.reason);
    var dots5 = '';
    for (var i = 0; i < L.INTERVALS.length; i++) dots5 += '<i class="' + (m.mastered || i < m.stage ? 'on' : '') + '"></i>';
    var status = m.mastered ? '✅ O\'zlashtirildi' : (m.due <= L.today() ? '⏰ Sinash vaqti' : 'Sinash: ' + L.parse(m.due).getDate() + ' ' + MONTHS[L.parse(m.due).getMonth()].slice(0, 3).toLowerCase());
    return '<button class="m-card" style="--c:' + sk.color + '" data-act="detail" data-id="' + m.id + '"><div class="m-bar"></div><div class="m-body">' +
      '<div class="m-q">' + esc(m.question) + '</div><div class="m-meta">' +
      '<span class="tag" style="--c:' + sk.color + '">' + sk.name + '</span><span class="tag">' + rs.name + '</span>' +
      (L.isHyper(m) ? '<span class="star" title="Yuqori ishonch xatosi">★</span>' : '') +
      '<div class="dots">' + dots5 + '</div></div><div class="small muted" style="margin-top:6px;font-weight:650">' + status + '</div></div></button>';
  }

  /* ============ SINASH ============ */
  function vReview() {
    var due = L.dueList(S.mistakes);
    var r = ui.review;
    if (!r || r.done) {
      if (r && r.done) return reviewSummary(r);
      if (!due.length) return reviewEmpty();
      ui.review = r = { queue: due.map(function (m) { return m.id; }), i: 0, shown: false, results: { got: 0, part: 0, miss: 0 }, done: false };
    }
    var m = S.mistakes.filter(function (x) { return x.id === r.queue[r.i]; })[0];
    if (!m) { r.done = true; return reviewSummary(r); }
    var sk = L.skillOf(m.skill);
    var pct = Math.round((r.i / r.queue.length) * 100);

    var reveal = r.shown
      ? '<div class="reveal"><div class="lbl">To\'g\'ri javob</div><div class="val">' + esc(m.correct) + '</div></div>' +
        (m.rule ? '<div class="reveal"><div class="lbl">Qoida (o\'z so\'zlaringiz bilan)</div><div class="val">' + esc(m.rule) + '</div></div>' : '') +
        '<div class="rate"><button class="got" data-act="rate" data-r="got"><span class="e">😄</span>Esladim</button>' +
        '<button class="part" data-act="rate" data-r="part"><span class="e">🤔</span>Qisman</button>' +
        '<button class="miss" data-act="rate" data-r="miss"><span class="e">🌱</span>Yana xato</button></div>' +
        '<div class="support">"Yana xato" ham yaxshi: bu xotira hali mustahkamlanayotganini bildiradi.</div>'
      : '<div class="field" style="margin-top:14px"><label>Avval o\'zingiz javob bering (eslab topish)</label>' +
        '<textarea class="textarea" id="recall" placeholder="Javobni yozing yoki ichingizda ayting..."></textarea></div>' +
        '<button class="btn primary block" data-act="show">Javobni ko\'rsatish</button>';

    return '<div class="head"><div><h1>Qayta sinash</h1><div class="sub">' + (r.i + 1) + ' / ' + r.queue.length + '</div></div>' +
      '<button class="icon-btn" data-act="endreview" aria-label="Yopish">✕</button></div>' +
      '<div class="progress"><i style="width:' + pct + '%"></i></div>' +
      '<div class="q-card" style="--c:' + sk.color + '"><span class="tag" style="--c:' + sk.color + '">' + sk.name + '</span>' +
      '<div class="q">' + esc(m.question) + '</div>' + reveal + '</div>';
  }

  function reviewEmpty() {
    var next = S.mistakes.filter(function (m) { return !m.mastered && m.due; }).map(function (m) { return m.due; }).sort()[0];
    return '<div class="head"><div><h1>Qayta sinash</h1></div></div>' +
      '<div class="empty"><div class="big">🌿</div><b>Hozircha sinaladigan xato yo\'q</b><p>' +
      (S.mistakes.length ? (next ? 'Keyingi sinash: <b style="display:inline">' + fmtLong(next) + '</b>.' : 'Barcha xatolar o\'zlashtirilgan. Zo\'r!') : 'Avval jurnalga xato qo\'shing.') +
      '</p><div style="margin-top:18px"><button class="btn primary" data-act="add">' + svg('plus') + ' Xato qo\'shish</button></div></div>';
  }

  function reviewSummary(r) {
    var total = r.results.got + r.results.part + r.results.miss;
    return '<div class="head"><div><h1>Zo\'r ish!</h1><div class="sub">Sinash tugadi</div></div></div>' +
      '<div class="hero" style="background:linear-gradient(135deg,#3FC7A0,#5AA9FF)"><div class="kicker">NATIJA</div>' +
      '<h2>' + total + ' ta xato qayta ishlandi</h2><div class="pills"><span class="pill">😄 ' + r.results.got + '</span><span class="pill">🤔 ' + r.results.part + '</span><span class="pill">🌱 ' + r.results.miss + '</span></div></div>' +
      '<div class="card"><p class="hint" style="margin:0">Natijadan qat\'i nazar, siz eslab topishni mashq qildingiz — bu o\'rganishning eng samarali usuli. Yana xato qilganlar tez orada qaytadi.</p></div>' +
      '<button class="btn primary block" data-act="finishreview">Tayyor</button>';
  }

  /* ============ KALENDAR (Skylight uslubi) ============ */
  function vCalendar() {
    var t = L.today();
    var dm = L.dueMap(S.mistakes), lm = L.loggedMap(S.mistakes);
    var y = Number(ui.calCursor.slice(0, 4)), mo = Number(ui.calCursor.slice(5, 7)) - 1;

    var title, body;
    if (ui.calMode === 'month') {
      title = MONTHS[mo] + '<small>' + y + '</small>';
      body = monthGrid(y, mo, t, dm, lm);
    } else {
      var sel = L.parse(ui.calSel);
      var start = L.addDays(ui.calSel, -mondayIndex(sel));
      var end = L.addDays(start, 6);
      title = L.parse(start).getDate() + '–' + L.parse(end).getDate() + '<small>' + MONTHS[L.parse(end).getMonth()] + '</small>';
      body = weekList(start, t, dm, lm);
    }

    return '<div class="head"><div><h1>Kalendar</h1><div class="sub">Sinashlar, xatolar va rejalar</div></div>' +
      '<button class="icon-btn" data-act="addevent" aria-label="Reja qo\'shish">' + svg('plus') + '</button></div>' +
      '<div class="seg"><button class="' + (ui.calMode === 'month' ? 'on' : '') + '" data-act="calmode" data-m="month">Oy</button>' +
      '<button class="' + (ui.calMode === 'week' ? 'on' : '') + '" data-act="calmode" data-m="week">Hafta</button></div>' +
      '<div class="cal-head"><div class="cal-title">' + title + '</div><div class="cal-nav">' +
      '<button class="today-btn" data-act="caltoday">Bugun</button>' +
      '<button class="icon-btn" data-act="calprev" aria-label="Oldingi">' + svg('left') + '</button>' +
      '<button class="icon-btn" data-act="calnext" aria-label="Keyingi">' + svg('right') + '</button></div></div>' +
      body +
      '<div class="legend"><span><i style="background:var(--coral)"></i>Qayta sinash</span><span><i style="background:var(--mint)"></i>Xato yozildi</span><span><i style="background:var(--sky)"></i>Reja</span><span>⭐ IELTS</span></div>' +
      agenda(ui.calSel, dm) + '<div class="spacer"></div>';
  }

  function monthGrid(y, mo, t, dm, lm) {
    var first = new Date(y, mo, 1);
    var offset = mondayIndex(first);
    var daysIn = new Date(y, mo + 1, 0).getDate();
    var out = '<div class="dow">' + DOW.map(function (d) { return '<div>' + d + '</div>'; }).join('') + '</div><div class="cal-grid">';
    var total = Math.ceil((offset + daysIn) / 7) * 7;
    for (var i = 0; i < total; i++) {
      var d = new Date(y, mo, 1 - offset + i);
      var day = L.ymd(d);
      var out_ = d.getMonth() !== mo;
      out += '<button class="cell' + (out_ ? ' out' : '') + (day === t ? ' today' : '') + (day === ui.calSel ? ' sel' : '') + '" data-act="calday" data-d="' + day + '">' +
        (S.settings.examDate === day ? '<span class="ex">⭐</span>' : '') +
        '<span class="n">' + d.getDate() + '</span><span class="ds">' + dots(day, dm, lm) + '</span></button>';
    }
    return out + '</div>';
  }

  function weekList(start, t, dm, lm) {
    var out = '';
    for (var i = 0; i < 7; i++) {
      var day = L.addDays(start, i);
      var chips = '';
      if (S.settings.examDate === day) chips += '<span class="wchip" style="--c:#FFC24B">⭐ IELTS imtihoni</span>';
      if (dm[day]) chips += '<span class="wchip" style="--c:#FF7A6B">🔁 ' + dm[day] + ' ta sinash</span>';
      if (lm[day]) chips += '<span class="wchip" style="--c:#3FC7A0">🎯 ' + lm[day] + ' ta xato</span>';
      S.events.filter(function (e) { return e.date === day; }).forEach(function (e) {
        chips += '<span class="wchip" style="--c:' + e.color + '">' + (e.time ? esc(e.time) + ' · ' : '') + esc(e.title) + '</span>';
      });
      out += '<button class="week-day' + (day === t ? ' today' : '') + '" data-act="calday" data-d="' + day + '"><div class="wd">' +
        '<div class="num"><div><small>' + DOW[i] + '</small>' + L.parse(day).getDate() + '</div></div>' +
        '<div class="grow"><b>' + dayName(day) + '</b><div class="small muted">' + (chips ? '' : 'Bo\'sh kun') + '</div></div></div>' +
        (chips ? '<div class="week-chips">' + chips + '</div>' : '') + '</button>';
    }
    return out;
  }

  function agenda(day, dm) {
    var t = L.today();
    var items = '';
    if (S.settings.examDate === day) {
      items += '<div class="ag" style="--c:#FFC24B"><div class="ai">⭐</div><div><b>IELTS imtihoni</b><span>Omad! Siz tayyorsiz.</span></div></div>';
    }
    if (dm[day]) {
      var can = day <= t;
      items += '<button class="ag" style="--c:#FF7A6B" ' + (can ? 'data-act="tab" data-id="review"' : '') + '><div class="ai">🔁</div><div><b>' + dm[day] + ' ta xatoni qayta sinash</b><span>' + (can ? 'Boshlash uchun bosing' : 'Rejalashtirilgan') + '</span></div></button>';
    }
    S.mistakes.filter(function (m) { return m.created === day; }).forEach(function (m) {
      var sk = L.skillOf(m.skill);
      items += '<button class="ag" style="--c:' + sk.color + '" data-act="detail" data-id="' + m.id + '"><div class="ai">🎯</div><div class="grow"><b>' + esc(m.question.slice(0, 60)) + (m.question.length > 60 ? '…' : '') + '</b><span>' + sk.name + ' · ' + L.reasonOf(m.reason).name + '</span></div></button>';
    });
    S.events.filter(function (e) { return e.date === day; }).sort(function (a, b) { return (a.time || '') < (b.time || '') ? -1 : 1; }).forEach(function (e) {
      items += '<div class="ag" style="--c:' + e.color + '"><div class="ai">📌</div><div class="grow"><b>' + esc(e.title) + '</b><span>' + (e.time || 'Kun bo\'yi') + '</span></div>' +
        '<button class="x" data-act="delevent" data-id="' + e.id + '" aria-label="O\'chirish">✕</button></div>';
    });
    return '<div class="agenda-t">' + fmtLong(day) + '</div>' +
      (items || '<div class="card muted small" style="text-align:center">Bu kunda hech narsa yo\'q. <b style="color:var(--primary)" data-act="addevent">Reja qo\'shish</b></div>');
  }

  /* ============ NATIJA ============ */
  function vStats() {
    var s = L.stats(S.mistakes);
    var st = L.streak(S.activity);
    var t = L.today();
    var days = [], max = 1;
    for (var i = 13; i >= 0; i--) { var d = L.addDays(t, -i); var v = S.activity[d] || 0; max = Math.max(max, v); days.push({ d: d, v: v }); }

    var bars = '<div class="bars">' + days.map(function (x) {
      return '<div class="bar-col"><div class="b' + (x.v ? '' : ' zero') + '" style="height:' + (x.v ? Math.max(8, Math.round((x.v / max) * 100)) : 4) + '%"></div><small>' + L.parse(x.d).getDate() + '</small></div>';
    }).join('') + '</div>';

    var maxR = Math.max.apply(null, L.REASONS.map(function (r) { return s.byReason[r.id]; }).concat([1]));
    var reasons = L.REASONS.map(function (r) {
      return '<div class="hbar"><div class="top"><span>' + r.name + '</span><span>' + s.byReason[r.id] + '</span></div><div class="track"><div class="fill" style="--c:var(--coral);width:' + Math.round((s.byReason[r.id] / maxR) * 100) + '%"></div></div></div>';
    }).join('');
    var maxS = Math.max.apply(null, L.SKILLS.map(function (k) { return s.bySkill[k.id]; }).concat([1]));
    var skills = L.SKILLS.map(function (k) {
      return '<div class="hbar"><div class="top"><span>' + k.name + '</span><span>' + s.bySkill[k.id] + '</span></div><div class="track"><div class="fill" style="--c:' + k.color + ';width:' + Math.round((s.bySkill[k.id] / maxS) * 100) + '%"></div></div></div>';
    }).join('');

    var insight = '';
    var topCount = s.topReason ? s.byReason[s.topReason] : 0;
    var tied = L.REASONS.filter(function (x) { return s.byReason[x.id] === topCount; }).length > 1;
    if (s.total >= 3 && s.topReason && tied) {
      insight = '<div class="insight"><div class="em">💡</div><div><b>Sabablar aralash</b><p>Hozircha bitta aniq naqsh yo\'q. Ko\'proq xato yozilgach, eng ko\'p takrorlanadigan sabab va aniq maslahat shu yerda chiqadi.</p></div></div>';
    } else if (s.total >= 3 && s.topReason) {
      var r = L.reasonOf(s.topReason);
      insight = '<div class="insight"><div class="em">💡</div><div><b>Eng ko\'p sabab: ' + r.name + '</b><p>' + r.tip + '</p></div></div>';
    } else {
      insight = '<div class="insight"><div class="em">💡</div><div><b>Tahlil tez orada</b><p>3 ta xato yozilgach, ilova eng ko\'p takrorlanadigan sababni topib, aniq maslahat beradi.</p></div></div>';
    }

    return '<div class="head"><div><h1>Natija</h1><div class="sub">Siz o\'sishingiz xatolar sonida emas — o\'zlashtirganlaringizda</div></div></div>' +
      '<div class="kpis">' +
      '<div class="kpi" style="background:linear-gradient(135deg,#3FC7A0,#2FA88A)"><div class="v">' + s.mastered + '</div><div class="l">O\'zlashtirilgan xato</div></div>' +
      '<div class="kpi" style="background:linear-gradient(135deg,#FF7A6B,#FF9D6B)"><div class="v">' + st + '</div><div class="l">Kun ketma-ket</div></div>' +
      '<div class="kpi" style="background:linear-gradient(135deg,#5AA9FF,#4A8EE0)"><div class="v">' + s.total + '</div><div class="l">Jami ovlangan xato</div></div>' +
      '<div class="kpi" style="background:linear-gradient(135deg,#A58BFF,#8A6EF0)"><div class="v">' + (s.retention === null ? '—' : s.retention + '%') + '</div><div class="l">Eslab qolish (30 kun)</div></div></div>' +
      insight +
      '<div class="card"><h2>So\'nggi 14 kun faolligi</h2><div class="hint">Xato yozish va qayta sinash</div>' + bars + '</div>' +
      '<div class="card"><h2>Nega xato qilaman?</h2>' + reasons + '</div>' +
      '<div class="card"><h2>Qaysi bo\'limda?</h2>' + skills + '</div><div class="spacer"></div>';
  }

  /* ============ Sheet (pastdan chiquvchi oyna) ============ */
  /* Android "orqaga" tugmasi: oyna ochilganda history'ga yozuv qo'shamiz,
     tizim "orqaga"si faqat oynani yopadi (ilovadan chiqarib yubormaydi). */
  var ovPushed = false;
  function pushOv() { if (!ovPushed) { history.pushState({ ov: 1 }, ''); ovPushed = true; } }
  function clearOverlaysRaw() {
    $('#sheet-root').innerHTML = '';
    if (resetTimer) { clearInterval(resetTimer); resetTimer = null; }
    var rs = $('#reset'); if (rs) rs.remove();
  }
  function dismiss() {
    clearOverlaysRaw();
    if (ovPushed) { ovPushed = false; history.back(); }
  }
  window.addEventListener('popstate', function () {
    if (ovPushed) { ovPushed = false; clearOverlaysRaw(); }
  });

  function openSheet(title, body, foot) {
    clearOverlaysRaw();
    var root = $('#sheet-root');
    root.innerHTML ='<div class="backdrop" data-act="closesheet"></div><div class="sheet" role="dialog" aria-label="' + esc(title) + '">' +
      '<div class="sheet-grab"></div><div class="sheet-head"><h2>' + esc(title) + '</h2><button class="icon-btn" data-act="closesheet" aria-label="Yopish">✕</button></div>' +
      '<div class="sheet-body">' + body + '</div>' + (foot ? '<div class="sheet-foot">' + foot + '</div>' : '') + '</div>';
    pushOv();
  }
  function closeSheet() { dismiss(); }

  /* --- Xato qo'shish --- */
  var draft = null;
  function openAdd() {
    draft = { skill: 'reading', reason: 'gap', confidence: 3 };
    var skills = L.SKILLS.map(function (s) { return '<button class="chip' + (s.id === draft.skill ? ' on' : '') + '" style="--c:' + s.color + '" data-act="pickskill" data-id="' + s.id + '">' + s.name + '</button>'; }).join('');
    var reasons = L.REASONS.map(function (r) { return '<button class="chip' + (r.id === draft.reason ? ' on' : '') + '" data-act="pickreason" data-id="' + r.id + '">' + r.name + '</button>'; }).join('');
    var body =
      '<div class="field"><label>Qaysi bo\'lim?</label><div class="chips" id="skillchips">' + skills + '</div></div>' +
      '<div class="field"><label>Savol / nima bo\'ldi? *</label><textarea class="textarea" id="f-question" placeholder="Masalan: Reading, 7-savol (True/False/Not Given)"></textarea></div>' +
      '<div class="field"><label>Mening javobim</label><input class="input" id="f-mine" placeholder="Men nima deb javob berdim?"></div>' +
      '<div class="field"><label>To\'g\'ri javob *</label><input class="input" id="f-correct" placeholder="To\'g\'risi nima edi?"></div>' +
      '<div class="field"><label>Javobimga qanchalik ishongan edim? <b id="conf-v">3</b>/5</label>' +
      '<input class="range" type="range" min="1" max="5" value="3" id="f-conf"><div class="range-labels"><span>Taxmin</span><span>Juda ishonchli</span></div></div>' +
      '<div class="field"><label>Nega xato qildim?</label><div class="chips" id="reasonchips">' + reasons + '</div></div>' +
      '<div class="field"><textarea class="textarea" id="f-why" placeholder="Qisqacha: aynan nimada adashdim?"></textarea></div>' +
      '<div class="field"><label>Yangi qoida (o\'z so\'zlarim bilan)</label><textarea class="textarea" id="f-rule" placeholder="Keyingi safar nimani eslayman?"></textarea></div>' +
      '<div class="field"><label>Keyingi mashq</label><input class="input" id="f-next" placeholder="Masalan: shu turdagi 5 ta savol"></div>';
    openSheet('Xato ovlandi 🎯', body,
      '<button class="btn ghost" data-act="closesheet">Bekor</button><button class="btn primary" data-act="savemistake">Saqlash</button>');
  }

  function saveMistake() {
    var q = $('#f-question').value.trim(), c = $('#f-correct').value.trim();
    if (!q || !c) { toast('Savol va to\'g\'ri javobni yozing'); return; }
    var m = L.newMistake({
      skill: draft.skill, reason: draft.reason, question: q, mine: $('#f-mine').value, correct: c,
      why: $('#f-why').value, rule: $('#f-rule').value, next: $('#f-next').value, confidence: $('#f-conf').value
    });
    S.mistakes.push(m); bump();
    var daily = S.daily[L.today()] || { steps: [false, false, false, false, false], reflection: '' };
    daily.steps[1] = true; S.daily[L.today()] = daily;
    save(); closeSheet(); render();
    toast(L.isHyper(m) ? '★ Yuqori ishonchli xato — eng yaxshi o\'rganish nuqtasi! Ertaga sinaymiz.' : 'Xato ovlandi! Ertaga qayta sinaymiz 🎯');
  }

  /* --- Xato tafsilotlari --- */
  function openDetail(id) {
    var m = S.mistakes.filter(function (x) { return x.id === id; })[0];
    if (!m) return;
    var sk = L.skillOf(m.skill), rs = L.reasonOf(m.reason);
    function blk(l, v, cls) { return v ? '<div class="detail-block ' + (cls || '') + '"><div class="lbl">' + l + '</div><div class="val">' + esc(v) + '</div></div>' : ''; }
    var body = '<div class="row" style="margin-bottom:12px;flex-wrap:wrap"><span class="tag" style="--c:' + sk.color + '">' + sk.name + '</span><span class="tag">' + rs.name + '</span>' +
      (L.isHyper(m) ? '<span class="tag" style="--c:#C98A00">★ Yuqori ishonch</span>' : '') +
      '<span class="small muted">' + fmtLong(m.created) + '</span></div>' +
      blk('Savol', m.question) + blk('Mening javobim', m.mine, 'bad') + blk('To\'g\'ri javob', m.correct, 'ok') +
      blk('Nega xato qildim', m.why) + blk('Yangi qoida', m.rule, 'ok') + blk('Keyingi mashq', m.next) +
      '<div class="detail-block"><div class="lbl">Jarayon</div><div class="val">' +
      (m.mastered ? '✅ O\'zlashtirildi' : 'Bosqich ' + m.stage + '/' + L.INTERVALS.length + ' · keyingi sinash: ' + fmtLong(m.due)) +
      (m.repeats ? '\nQayta adashgan: ' + m.repeats + ' marta' : '') + '</div></div>';
    openSheet('Xato tafsiloti', body,
      '<button class="btn danger" data-act="delmistake" data-id="' + m.id + '">O\'chirish</button><button class="btn ghost" data-act="closesheet">Yopish</button>');
  }

  /* --- Reja qo'shish --- */
  var evColor = EVENT_COLORS[2];
  function openEvent() {
    evColor = EVENT_COLORS[2];
    var cols = EVENT_COLORS.map(function (c) { return '<button class="chip' + (c === evColor ? ' on' : '') + '" style="--c:' + c + ';width:40px;height:40px;padding:0" data-act="pickcolor" data-c="' + c + '" aria-label="Rang"></button>'; }).join('');
    openSheet('Yangi reja',
      '<div class="field"><label>Nomi *</label><input class="input" id="e-title" placeholder="Masalan: Listening mock test"></div>' +
      '<div class="grid2"><div class="field"><label>Sana</label><input class="input" type="date" id="e-date" value="' + ui.calSel + '"></div>' +
      '<div class="field"><label>Vaqt</label><input class="input" type="time" id="e-time"></div></div>' +
      '<div class="field"><label>Rang</label><div class="chips" id="colorchips">' + cols + '</div></div>',
      '<button class="btn ghost" data-act="closesheet">Bekor</button><button class="btn primary" data-act="saveevent">Saqlash</button>');
  }

  /* --- Fikrni almashtirish --- */
  function openReframe() {
    openSheet('Fikrni almashtirish',
      '<p class="hint" style="margin-bottom:14px">Xato haqida "men yomonman" degan fikr kelsa, uni aniq va harakatga yo\'naltirilgan fikrga aylantiring.</p>' +
      '<div class="field"><label>Eski fikr</label><textarea class="textarea" id="r-old" placeholder="Masalan: Men Listeningda juda yomonman"></textarea></div>' +
      '<div class="field"><label>Men hali ... ni bilmayman</label><input class="input" id="r-gap" placeholder="Masalan: distractorlarni ajratishni"></div>' +
      '<div class="field"><label>Keyingi kichik qadamim</label><input class="input" id="r-step" placeholder="Masalan: 5 ta Section 3 savoli ishlayman"></div>',
      '<button class="btn ghost" data-act="closesheet">Bekor</button><button class="btn mint" data-act="savereframe">Almashtirish</button>');
  }

  /* --- Sozlamalar --- */
  function openSettings() {
    openSheet('Sozlamalar',
      '<div class="field"><label>IELTS imtihoni sanasi</label><input class="input" type="date" id="s-exam" value="' + esc(S.settings.examDate) + '"></div>' +
      '<div class="field"><label>Kunlik maqsad: xato ovlash (<b id="goal-v">' + S.settings.goal + '</b>)</label><input class="range" type="range" min="1" max="10" id="s-goal" value="' + S.settings.goal + '"></div>' +
      '<div class="card" style="box-shadow:none;background:var(--surface-2)"><h2>Zaxira nusxa</h2><div class="hint">Ma\'lumotlar faqat shu qurilmada saqlanadi.</div>' +
      '<div class="grid2" style="margin-top:12px"><button class="btn ghost" data-act="export">Nusxa olish</button><button class="btn ghost" data-act="import">Tiklash</button></div>' +
      '<textarea class="textarea" id="s-data" style="margin-top:10px;display:none" placeholder="Zaxira matnini shu yerga qo\'ying"></textarea></div>' +
      '<button class="btn danger block" data-act="wipe">Barcha ma\'lumotni o\'chirish</button>',
      '<button class="btn primary" data-act="savesettings">Saqlash</button>');
  }

  /* ============ 3 daqiqalik Reset ============ */
  var resetTimer = null;
  var PHASES = [
    { name: "1 · To'xta", h: 'Nafas oling', p: "O'zingizni ayblashni to'xtating. Sekin nafas oling. Hozir natijaga emas, jarayonga e'tibor bering." },
    { name: "2 · So'rang", h: "Savol bering", p: "“Men aynan nimani bilmayapman?” va “Keyingi safar qanday oldini olaman?”" },
    { name: '3 · Kichik qadam', h: 'Bitta narsa', p: "Bitta xatoni tuzating yoki bitta yangi misol ishlang. Katta vazifaga hozir qaytish shart emas." }
  ];
  function openReset() {
    clearOverlaysRaw();
    pushOv();
    var secs = 180;
    var el = document.createElement('div');
    el.className = 'reset'; el.id = 'reset';
    document.body.appendChild(el);
    function draw() {
      var idx = Math.min(2, Math.floor((180 - secs) / 60));
      var ph = PHASES[idx];
      var mm = Math.floor(secs / 60), ss = secs % 60;
      el.innerHTML = '<button class="close" data-act="closereset" aria-label="Yopish">✕</button>' +
        '<div class="ph">' + ph.name + '</div><h2>' + ph.h + '</h2><p>' + ph.p + '</p>' +
        '<div class="orb-wrap"><div class="orb"></div></div>' +
        '<div class="timer">' + mm + ':' + String(ss).padStart(2, '0') + '</div>' +
        '<div class="dots-p">' + [0, 1, 2].map(function (i) { return '<i class="' + (i <= idx ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
        (secs <= 0 ? '<button class="btn" data-act="resetdone">Tayyorman — davom etaman</button>' : '');
    }
    draw();
    resetTimer = setInterval(function () {
      secs -= 1;
      if (secs <= 0) { secs = 0; clearInterval(resetTimer); resetTimer = null; bump(); save(); }
      draw();
    }, 1000);
  }

  /* ============ Hodisalar (delegatsiya) ============ */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var a = el.getAttribute('data-act');
    var id = el.getAttribute('data-id');

    switch (a) {
      case 'tab': closeSheet(); go(id); break;
      case 'add': openAdd(); break;
      case 'detail': openDetail(id); break;
      case 'closesheet': closeSheet(); break;
      case 'settings': openSettings(); break;
      case 'reframe': openReframe(); break;
      case 'reset': openReset(); break;
      case 'closereset': dismiss(); break;
      case 'resetdone': clearOverlaysRaw(); openAdd(); break;
      case 'filter': ui.filter = id; render(); break;
      case 'pickskill':
        draft.skill = id;
        $$('#skillchips .chip').forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-id') === id); });
        break;
      case 'pickreason':
        draft.reason = id;
        $$('#reasonchips .chip').forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-id') === id); });
        break;
      case 'pickcolor':
        evColor = el.getAttribute('data-c');
        $$('#colorchips .chip').forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-c') === evColor); });
        break;
      case 'savemistake': saveMistake(); break;
      case 'delmistake':
        S.mistakes = S.mistakes.filter(function (m) { return m.id !== id; });
        save(); closeSheet(); render(); toast("Xato o'chirildi");
        break;
      case 'step':
        var t = L.today();
        var d = S.daily[t] || { steps: [false, false, false, false, false], reflection: '' };
        var i = Number(el.getAttribute('data-i'));
        d.steps[i] = !d.steps[i]; S.daily[t] = d;
        if (d.steps[i]) bump();
        save(); render();
        if (d.steps.every(Boolean)) toast('Bugungi reja bajarildi! 🎉');
        break;
      /* sinash */
      case 'show':
        ui.review.shown = true;
        render();
        break;
      case 'rate':
        var r = ui.review;
        var m = S.mistakes.filter(function (x) { return x.id === r.queue[r.i]; })[0];
        var res = el.getAttribute('data-r');
        var idx = S.mistakes.indexOf(m);
        S.mistakes[idx] = L.applyReview(m, res);
        r.results[res] += 1;
        bump();
        var dd = S.daily[L.today()] || { steps: [false, false, false, false, false], reflection: '' };
        dd.steps[3] = true; S.daily[L.today()] = dd;
        r.i += 1; r.shown = false;
        if (r.i >= r.queue.length) r.done = true;
        save(); render();
        break;
      case 'endreview': ui.review = null; go('home'); break;
      case 'finishreview': ui.review = null; go('home'); break;
      /* kalendar */
      case 'calmode': ui.calMode = el.getAttribute('data-m'); render(); break;
      case 'caltoday': ui.calSel = L.today(); ui.calCursor = L.today().slice(0, 7); render(); break;
      case 'calprev': case 'calnext':
        var dir = a === 'calprev' ? -1 : 1;
        if (ui.calMode === 'month') {
          var cy = Number(ui.calCursor.slice(0, 4)), cm = Number(ui.calCursor.slice(5, 7)) - 1 + dir;
          var nd = new Date(cy, cm, 1);
          ui.calCursor = nd.getFullYear() + '-' + String(nd.getMonth() + 1).padStart(2, '0');
        } else {
          ui.calSel = L.addDays(ui.calSel, 7 * dir);
          ui.calCursor = ui.calSel.slice(0, 7);
        }
        render();
        break;
      case 'calday':
        ui.calSel = el.getAttribute('data-d');
        ui.calCursor = ui.calSel.slice(0, 7);
        if (tab !== 'calendar') { tab = 'calendar'; $('#view').scrollTop = 0; }
        render();
        break;
      case 'addevent': openEvent(); break;
      case 'saveevent':
        var title = $('#e-title').value.trim();
        if (!title) { toast('Reja nomini yozing'); break; }
        S.events.push({ id: L.uid(), title: title, date: $('#e-date').value || ui.calSel, time: $('#e-time').value, color: evColor });
        save(); closeSheet(); render(); toast("Reja qo'shildi");
        break;
      case 'delevent':
        S.events = S.events.filter(function (x) { return x.id !== id; });
        save(); render();
        break;
      /* fikr almashtirish */
      case 'savereframe':
        var gap = $('#r-gap').value.trim(), step = $('#r-step').value.trim();
        if (!gap) { toast('"Men hali..." qismini to\'ldiring'); break; }
        S.reframes.push({ date: L.today(), old: $('#r-old').value.trim(), gap: gap, step: step });
        bump(); save(); closeSheet(); render();
        toast('Yangi fikr: "Men hali ' + gap + ' bilmayman." — va bu o\'zgaradi 🌱');
        break;
      /* sozlamalar */
      case 'savesettings':
        S.settings.examDate = $('#s-exam').value;
        S.settings.goal = Number($('#s-goal').value) || 3;
        save(); closeSheet(); render(); toast('Saqlandi');
        break;
      case 'export':
        var box = $('#s-data'); box.style.display = 'block'; box.value = JSON.stringify(S); box.select();
        try { document.execCommand('copy'); toast('Nusxa olindi — xavfsiz joyga saqlang'); } catch (er) { toast('Matnni qo\'lda nusxalang'); }
        break;
      case 'import':
        var b2 = $('#s-data');
        if (b2.style.display === 'none') { b2.style.display = 'block'; b2.value = ''; toast('Zaxira matnini qo\'ying va yana "Tiklash"ni bosing'); break; }
        try {
          var obj = JSON.parse(b2.value);
          if (!obj || !Array.isArray(obj.mistakes)) throw new Error('bad');
          S = Object.assign(blank(), obj); save(); closeSheet(); render(); toast('Tiklandi ✓');
        } catch (er2) { toast("Matn noto'g'ri"); }
        break;
      case 'wipe':
        if (confirm("Barcha xatolar, rejalar va statistika o'chadi. Davom etasizmi?")) {
          S = blank(); save(); closeSheet(); ui.review = null; render(); toast("Hammasi o'chirildi");
        }
        break;
    }
  });

  document.addEventListener('input', function (e) {
    var id = e.target.id;
    if (id === 'q') {
      ui.query = e.target.value;
      var pos = e.target.selectionStart;
      render();
      var q = $('#q'); if (q) { q.focus(); q.setSelectionRange(pos, pos); }
    } else if (id === 'reflection') {
      var t = L.today();
      var d = S.daily[t] || { steps: [false, false, false, false, false], reflection: '' };
      d.reflection = e.target.value;
      if (d.reflection.trim() && !d.steps[4]) { d.steps[4] = true; bump(); }
      S.daily[t] = d; save();
    } else if (id === 'f-conf') { $('#conf-v').textContent = e.target.value; }
    else if (id === 's-goal') { $('#goal-v').textContent = e.target.value; }
  });

  /* Kun almashganda yangilash */
  document.addEventListener('visibilitychange', function () { if (!document.hidden) render(); });

  render();
})();
