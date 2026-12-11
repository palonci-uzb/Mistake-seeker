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
    return { mistakes: [], events: [], activity: {}, daily: {}, reframes: [], sessions: [], settings: { examDate: '', goal: 3 } };
  }
  var S;
  function load() {
    try {
      var raw = localStorage.getItem(KEY);
      S = raw ? Object.assign(blank(), JSON.parse(raw)) : blank();
    } catch (e) { S = blank(); }
  }
  function save() { if (S.plans && ui && ui.sid) PlanMemory.remember(S, curSess()); try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { /* xotira to'la bo'lishi mumkin */ } }
  function bump() { var t = L.today(); S.activity[t] = (S.activity[t] || 0) + 1; }
  load();
  PlanMemory.init(S);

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
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.2"/>',
    pencil: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>'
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
    { id: 'practice', name: 'Mashq', icon: 'pencil' },
    { id: 'journal', name: 'Jurnal', icon: 'book' },
    { id: 'review', name: 'Sinash', icon: 'refresh' },
    { id: 'calendar', name: 'Kalendar', icon: 'cal' },
    { id: 'stats', name: 'Natija', icon: 'chart' }
  ];

  function renderNav() {
    var due = L.dueList(S.mistakes).length;
    $('#nav').innerHTML = TABS.map(function (t) {
      return '<button class="nav-item' + ((t.id === tab || (t.id === 'practice' && tab === 'session')) ? ' active' : '') + '" data-act="tab" data-id="' + t.id + '">' +
        svg(t.icon) + '<span>' + t.name + '</span>' +
        (t.id === 'review' && due ? '<b class="nav-badge">' + due + '</b>' : '') + '</button>';
    }).join('');
  }

  function render() {
    var v = $('#view');
    var keep = v.scrollTop;
    var views = { home: vHome, practice: vPractice, session: vSession, journal: vJournal, review: vReview, calendar: vCalendar, stats: vStats };
    v.innerHTML = views[tab]();
    renderNav();
    if (tab === 'session' && curSess()) Coach.mount(v, S, curSess(), L, save);
    var pt = $('#ptree');
    if (pt) PlanTree.mount(pt, curSess(), save, render);
    if (tab === 'session' && curSess() && curSess().stage !== 'done') Cards.mount(v, S, curSess(), save, render, openSheet);
    if (tab !== 'review') v.scrollTo({ top: keep, behavior: 'instant' });
    sessAfterRender();
  }
  function go(t) { if (tab === 'session' && t !== 'session') sesLeaveQuiet(); tab = t; $('#view').scrollTop = 0; render(); }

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

      sessHomeCard() +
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
    if (S.sessions.some(function (x) { return x.created === day; })) h += '<i style="--c:var(--lav)"></i>';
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
      '<div class="legend"><span><i style="background:var(--coral)"></i>Qayta sinash</span><span><i style="background:var(--mint)"></i>Xato yozildi</span><span><i style="background:var(--sky)"></i>Reja</span><span><i style="background:var(--lav)"></i>Mashq</span><span>⭐ IELTS</span></div>' +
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
      S.sessions.filter(function (x) { return x.created === day; }).forEach(function (x) { chips += '<span class="wchip" style="--c:#A58BFF">📝 ' + esc(x.title) + '</span>'; });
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
    S.sessions.filter(function (x) { return x.created === day; }).forEach(function (x) {
      var pr = L.progress(x.items);
      items += '<button class="ag" style="--c:#A58BFF" data-act="s_open" data-id="' + x.id + '"><div class="ai">' + (SKILL_ICON[x.kind] || '📝') + '</div><div class="grow"><b>' + esc(x.title) + '</b><span>' + (x.stage === 'done' ? 'Tugagan · ' + (x.mistakeIds || []).length + ' xato' : STAGE_LABEL[x.stage] + ' · ' + pr.done + '/' + pr.total) + '</span></div></button>';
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
      sessStatsHtml() +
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
  var ovIgnore = 0;
  function dismiss() {
    clearOverlaysRaw();
    if (ovPushed) { ovPushed = false; ovIgnore += 1; history.back(); }
  }
  window.addEventListener('popstate', function () {
    if (ovIgnore > 0) {
      ovIgnore -= 1;
      if (ovIgnore === 0 && sesWant) { sesWant = false; if (tab === 'session') enterSessionNav(); }
      return;
    }
    if (ovPushed) { ovPushed = false; clearOverlaysRaw(); return; }
    sessPop();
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

  /* ============ MASHQ SESSIYALARI ============ */
  var SKILL_ICON = { writing: '✍️', reading: '📖', listening: '🎧', speaking: '🗣️', other: '📝' };
  var STAGE_LABEL = { plan: 'Reja', doing: 'Bajarilmoqda', confirm: 'Bajarilmoqda', estimate: 'Baholash', check: 'Tekshirish', mistakes: 'Xatolarni yozish', done: 'Tugadi' };
  var STEPPER = ['Reja', 'Bajarish', 'Baho', 'Tekshirish'];
  var ns = { skill: 'writing', tpl: 0, title: '' };
  var sessTimer = null, sesPushed = false, sesIgnore = 0, sesWant = false;

  function sessById(id) { return S.sessions.filter(function (s) { return s.id === id; })[0]; }
  function curSess() { return ui.sid ? sessById(ui.sid) : null; }
  function fmtBand(b) { return b == null ? '—' : Number(b).toFixed(1); }
  function sRender(top) { render(); if (top) $('#view').scrollTop = 0; }
  function stageIndex(st) { return st === 'plan' ? 0 : (st === 'doing' || st === 'confirm') ? 1 : st === 'estimate' ? 2 : st === 'done' ? 4 : 3; }
  function byNewest(a, b) { return a.created < b.created ? 1 : a.created > b.created ? -1 : (b.startedAt || 0) - (a.startedAt || 0); }

  function elapsed(s) {
    if (!s.startedAt) return '0:00';
    var sec = Math.floor((Date.now() - s.startedAt) / 1000);
    if (sec > 6 * 3600) return '—';
    var txt = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    return s.min ? txt + ' / ' + s.min + ' daq' : txt;
  }

  /* --- Android "orqaga" tugmasi: sessiyadan ro'yxatga qaytaradi --- */
  function enterSessionNav() {
    if (sesPushed) return;
    if (ovIgnore > 0) { sesWant = true; return; }   // oyna yopilishi hali tugamagan: tugagach qo'shamiz
    try { history.pushState({ ses: 1 }, ''); sesPushed = true; } catch (e) { /* ixtiyoriy */ }
  }
  function sesLeaveQuiet() {
    sesWant = false;
    if (sesPushed) { sesPushed = false; sesIgnore += 1; try { history.back(); } catch (e) { sesIgnore = 0; } }
  }
  function leaveSession() {
    ui.confirmDel = null; sesLeaveQuiet(); tab = 'practice';
    sRender(true);
  }
  function sessPop() {
    if (sesIgnore > 0) { sesIgnore -= 1; return; }
    sesPushed = false;
    if (tab === 'session') { ui.confirmDel = null; tab = 'practice'; sRender(true); }
  }

  /* --- Mashq ro'yxati --- */
  function sessCard(s) {
    var sk = L.skillOf(s.kind), p = L.progress(s.items), sub;
    if (s.stage === 'done') {
      var res = [];
      if (s.raw != null) res.push(s.raw + '/' + s.n);
      if (s.realBand != null) res.push('band ' + fmtBand(s.realBand) + (L.isGridKind(s.kind) ? ' (taxm.)' : ''));
      res.push((s.mistakeIds || []).length + ' xato');
      sub = res.join(' · ');
    } else {
      sub = STAGE_LABEL[s.stage] + ' · ' + p.done + '/' + p.total + ' qadam';
    }
    return `<button class="s-card" style="--c:${sk.color}" data-act="s_open" data-id="${s.id}">
      <div class="s-ico">${SKILL_ICON[s.kind] || '📝'}</div>
      <div class="grow"><b>${esc(s.title)}</b><div class="small muted" style="margin-top:2px">${fmtLong(s.created)}</div>
      <div class="small" style="margin-top:4px;font-weight:650">${sub}</div></div>
      ${s.stage === 'done' ? '<span class="tag" style="--c:var(--mint)">✓</span>' : '<span class="time-chip">Davom</span>'}</button>`;
  }

  function howToCard() {
    var rows = [
      ['Reja', "Sessiyani tanlang (masalan Writing). Qadamlarni yozing, kerak bo'lsa + bilan kichik bo'laklarga bo'ling: Task 1 → Intro, Overview, Body 1…"],
      ['Bajarish', "Har qadamni tugatgach belgilang. Biror qadam belgilanmay qolsa, ilova topshirishdan oldin aytadi."],
      ['Baho (ixtiyoriy)', "Natijani ko'rishdan oldin: Listening va Reading'da har javobga ishonch foizi, Writing va Speaking'da taxminiy band."],
      ['Tekshirish', "Haqiqiy natijani kiriting, so'ng xatolarni birin-ketin yozasiz. Ular o'zi Jurnalga tushadi va Sinash jadvaliga qo'shiladi."]
    ];
    return `<div class="card"><h2>Qanday ishlaydi?</h2><div class="how">${rows.map(function (r, i) {
      return `<div><i>${i + 1}</i><div><b>${r[0]}</b><span>${r[1]}</span></div></div>`;
    }).join('')}</div></div>`;
  }

  function vPractice() {
    var act = S.sessions.filter(function (s) { return s.stage !== 'done'; }).sort(byNewest);
    var done = S.sessions.filter(function (s) { return s.stage === 'done'; }).sort(function (a, b) { return (b.finishedAt || 0) - (a.finishedAt || 0); });
    var html = `<div class="head"><div><h1>Mashq</h1><div class="sub">Reja, bajarish, baholash, tekshirish</div></div></div>
      <button class="btn primary block" data-act="s_new" style="margin-bottom:16px">${svg('plus')} Yangi mashq sessiyasi</button>`;
    if (!S.sessions.length) html += howToCard();
    if (act.length) html += '<div class="agenda-t">Davom etayotgan</div>' + act.map(sessCard).join('');
    if (done.length) html += '<div class="agenda-t">Tugagan</div>' + done.slice(0, 40).map(sessCard).join('');
    if (S.sessions.length) html += howToCard();
    return html + '<div class="spacer"></div>';
  }

  /* --- Yangi sessiya oynasi --- */
  function openNewSession() {
    var tpls = L.TEMPLATES[ns.skill];
    var skills = L.SKILLS.map(function (k) {
      return `<button class="chip${k.id === ns.skill ? ' on' : ''}" style="--c:${k.color}" data-act="s_nsskill" data-id="${k.id}">${k.name}</button>`;
    }).join('');
    var tp = tpls.map(function (t, i) {
      return `<button class="chip${i === ns.tpl ? ' on' : ''}" data-act="s_nstpl" data-i="${i}">${esc(t.name)}${t.min ? ' · ' + t.min + ' daq' : ''}</button>`;
    }).join('');
    var t0 = tpls[ns.tpl] || tpls[0];
    var preview = t0.items.length ? t0.items.map(function (x) { return typeof x === 'object' ? x.t : x; }).join(' · ') : "Bo'sh. Qadamlarni o'zingiz yozasiz.";
    openSheet('Yangi sessiya',
      `<div class="field"><label>Qaysi bo'lim?</label><div class="chips">${skills}</div></div>
       <div class="field"><label>Shablon (keyin o'zgartira olasiz)</label><div class="chips">${tp}</div>
       <div class="small muted" style="margin-top:8px;line-height:1.4">${esc(preview)}</div></div>
       <div class="field"><label>Nomi (ixtiyoriy)</label><input class="input" id="ns-title" value="${esc(ns.title)}" placeholder="${esc(L.skillOf(ns.skill).name + ' · ' + t0.name)}"></div>`,
      '<button class="btn ghost" data-act="closesheet">Bekor</button><button class="btn primary" data-act="s_create">Reja tuzishga</button>');
  }

  function planFor(t) {
    var items = L.buildNodes(t.items);
    items.forEach(function (n) { n.key = n.text; });
    return items;
  }
  function askMemory(t) {
    var found = planFor(t).filter(function (n) { return (S.plans[ns.skill + '|' + n.key] || []).length; }).map(function (n) { return n.key; });
    var ex = S.plans['extra|' + ns.skill + '|' + t.name] || [];
    if (ex.length) found.push('+');
    return found;
  }
  function openMemorySheet(found) {
    openSheet('Qaysi reja bilan boshlaymiz?', found.map(function (k, i) {
      var chip = function (v, name) { return `<button class="chip${(ns.fresh[k] ? 1 : 0) === v ? ' on' : ''}" data-act="s_mem" data-i="${i}" data-v="${v}">${name}</button>`; };
      return `<div class="field"><label>${k === '+' ? "Qo'shimcha qadamlarim" : esc(k)}</label><div class="chips">${chip(0, "Oxirgi o'zgarish bilan")}${chip(1, "0 dan o'zim tuzaman")}</div></div>`;
    }).join(''), '<button class="btn ghost" data-act="closesheet">Bekor</button><button class="btn primary" data-act="s_memgo">Davom etish</button>');
  }

  function createSession(chosen) {
    var t = L.TEMPLATES[ns.skill][ns.tpl] || L.TEMPLATES[ns.skill][0];
    if (!chosen) {
      ns.title = ($('#ns-title') || {}).value || ns.title;
      ns.fresh = {}; ns.found = askMemory(t);
      if (ns.found.length) { openMemorySheet(ns.found); return; }
    }
    var items = planFor(t);
    items.forEach(function (n) {
      var saved = S.plans[ns.skill + '|' + n.key];
      if (ns.fresh[n.key]) n.children = [];
      else if (saved) n.children = L.buildNodes(saved);
    });
    if (!ns.fresh['+']) items = items.concat(L.buildNodes(S.plans['extra|' + ns.skill + '|' + t.name]));
    var title = (ns.title || '').trim() || (L.skillOf(ns.skill).name + ' · ' + t.name);
    var s = {
      id: L.uid(), created: L.today(), title: title, kind: ns.skill, min: t.min || 0,
      tpl: t.name, items: items, note: '', stage: 'plan', startedAt: null, finishedAt: null, skipped: [],
      n: 40, conf: {}, estBand: null, realBand: null, raw: null, wrong: [], checked: false,
      mistakeIds: [], qIndex: 0, draft: {}
    };
    PlanMemory.track(s);
    S.sessions.push(s);
    ns.title = '';
    save(); closeSheet();
    ui.sid = s.id; ui.confirmDel = null; tab = 'session'; enterSessionNav();
    sRender(true);
  }

  /* --- Sessiya ekrani --- */
  function stepperHtml(s) {
    var idx = stageIndex(s.stage);
    return '<div class="stepper">' + STEPPER.map(function (n, i) {
      return `<div class="${i < idx ? 'past' : i === idx ? 'on' : ''}">${n}</div>`;
    }).join('') + '</div>';
  }

  function vSession() {
    var s = curSess();
    if (!s) { tab = 'practice'; return vPractice(); }
    var sk = L.skillOf(s.kind);
    var body = { plan: sPlan, doing: sDoing, confirm: sConfirm, estimate: sEstimate, check: sCheck, mistakes: sMistakes, done: sDone }[s.stage](s);
    return `<div class="head"><div class="row" style="min-width:0"><button class="icon-btn" data-act="s_back" aria-label="Orqaga">${svg('left')}</button>
      <div style="min-width:0"><h1 style="font-size:22px;line-height:1.15">${esc(s.title)}</h1><div class="sub">${sk.name} · ${fmtLong(s.created)}</div></div></div>
      ${s.stage === 'doing' ? `<span class="time-chip" id="s-timer">${elapsed(s)}</span>` : ''}</div>` +
      (s.stage === 'done' ? '' : stepperHtml(s)) + body + '<div class="spacer"></div>';
  }

  function delButton(s) {
    return `<button class="btn danger block" data-act="s_delete" style="margin-top:10px">${ui.confirmDel === s.id ? "Aniq o'chiraymi? Yana bosing" : "Sessiyani o'chirish"}</button>`;
  }

  function sPlan(s) {
    var p = L.progress(s.items);
    return `<div class="card"><h2>Nima qilishim kerak?</h2>
      <div class="hint">Daraxt chapdan o'ngga, yuqoridan pastga o'qiladi: 1 → 2 → 3. Har bir rang alohida tarmoq.</div>
      <div id="ptree"></div></div>
      <div class="field"><label>Sessiya nomi</label><input class="input" id="s-title" value="${esc(s.title)}"></div>
      <button class="btn primary block" data-act="s_start"${p.total ? '' : ' disabled'}>Boshlash · ${p.total} qadam</button>${delButton(s)}`;
  }

  var BJ = ['#FF7A6B', '#5AA9FF', '#3FC7A0', '#A58BFF', '#F2A71B', '#FF6FA3', '#22B8CF', '#8BC34A'];
  /* Bajarish: bosqichma-bosqich "yo'l xaritasi" */
  function tickRows(list, depth, num, color, now, single) {
    return list.map(function (n, i) {
      var no = num ? num + '.' + (i + 1) : String(i + 1);
      var c = depth === (single ? 1 : 0) ? BJ[i % BJ.length] : color;
      var kids = n.children.length, pr = L.progress([n]), isNow = n === now, row;
      if (!n.text) {
        row = `<div class="row"><input class="input grow" data-item="${n.id}" placeholder="Yangi bo'lak nomi, so'ng Enter"><button class="mini-btn" data-act="s_del" data-id="${n.id}" aria-label="O'chirish">✕</button></div>`;
      } else {
        row = `<div class="bj-row"><button class="bj-step${n.done ? ' done' : ''}${isNow ? ' now' : ''}${kids ? ' par' : ''}" data-act="s_toggle" data-id="${n.id}">
          <b class="bj-dot">${n.done ? '✓' : no}</b><span class="grow">${isNow ? '<em>▶ Hozir shu</em>' : ''}${esc(n.text)}</span>${kids ? `<small>${pr.done}/${pr.total}</small>` : ''}</button>
          <button class="mini-btn" data-act="s_addchild" data-id="${n.id}" aria-label="Bo'lish">+</button></div>`;
      }
      return `<div class="bj${depth ? '' : ' bj-top'}" style="--c:${c}">${row}${kids ? `<div class="bj-kids">${tickRows(n.children, depth + 1, no, c, now, single)}</div>` : ''}</div>`;
    }).join('');
  }

  function sDoing(s) {
    var p = L.progress(s.items), pct = p.total ? Math.round(p.done / p.total * 100) : 0;
    return `<div class="card"><div class="row between"><h2>Bajaring va belgilang</h2><span class="time-chip">${p.done}/${p.total}</span></div>
      <div class="progress" style="margin:12px 0 10px"><i style="width:${pct}%"></i></div>${tickRows(s.items, 0, '', BJ[0], L.leaves(s.items).filter(function (n) { return !n.done; })[0], s.items.length === 1)}
      <div class="small muted" style="margin-top:8px">Qadam yonidagi + uni yana bo'laklarga bo'ladi.</div></div>
      <div class="field"><label>Bugungi yozuv (nima qildim, nima qiyin bo'ldi)</label><textarea class="textarea" id="s-note" placeholder="Qisqa yozib qo'ying...">${esc(s.note || '')}</textarea></div>
      <button class="btn primary block" data-act="s_finish">Tugatish</button>${delButton(s)}`;
  }

  function sConfirm(s) {
    var list = L.unticked(s.items);
    return `<div class="warn"><h2>Topshirishga erta ✋</h2><p class="hint" style="margin:6px 0 10px">Mana bu qadamlar belgilanmay qoldi:</p>
      <ul>${list.map(function (x) { return `<li>«${esc(x)}» qolib ketdi</li>`; }).join('')}</ul></div>
      <button class="btn primary block" data-act="s_back2doing">Qaytib bajaraman</button>
      <button class="btn ghost block" data-act="s_force" style="margin-top:10px">Baribir tugataman</button>`;
  }

  function bandChips(action, sel) {
    return L.BANDS.map(function (b) {
      return `<button class="chip${sel === b ? ' on' : ''}" style="--c:var(--sky)" data-act="${action}" data-b="${b}">${fmtBand(b)}</button>`;
    }).join('');
  }

  function qGrid(s, mode) {
    var out = '<div class="qgrid">';
    for (var q = 1; q <= s.n; q++) {
      var c = s.conf[q] || 0, bad = s.wrong.indexOf(q) > -1;
      out += `<button class="qb${mode === 'check' ? (bad ? ' bad' : ' ok') : ''}" data-c="${c}" data-act="${mode === 'check' ? 's_wrong' : 's_conf'}" data-q="${q}">${q}${c ? `<small>${c}</small>` : ''}</button>`;
    }
    return out + '</div>';
  }

  function nInput(s) {
    return `<div class="row" style="margin:12px 0"><label class="small muted" for="s-n">Savollar soni</label><input class="input" type="number" id="s-n" min="1" max="60" value="${s.n}" style="max-width:96px"></div>`;
  }

  function sEstimate(s) {
    var est;
    if (L.isGridKind(s.kind)) {
      var rated = Object.keys(s.conf).length;
      est = `<div class="card"><h2>Har javobga ishonchingiz (ixtiyoriy)</h2>
        <div class="hint">Natijani ko'rishdan oldin: har bir javobingizga necha foiz ishonasiz? Savol raqamini bosing: 25, 50, 75, 100, so'ng o'chadi.</div>
        ${nInput(s)}
        <div class="chips" style="margin-bottom:12px"><span class="small muted" style="align-self:center">Hammasiga:</span>${[25, 50, 75, 100].map(function (p) { return `<button class="chip" data-act="s_fillconf" data-p="${p}">${p}%</button>`; }).join('')}<button class="chip" data-act="s_fillconf" data-p="0">Tozalash</button></div>
        ${qGrid(s, 'est')}<div class="small muted" style="margin-top:10px">Baholangan: ${rated} / ${s.n}</div></div>`;
    } else {
      est = `<div class="card"><h2>Taxminiy bandingiz (ixtiyoriy)</h2>
        <div class="hint">Yozganingizni yoki gapirganingizni o'zingiz baholang: qanday band olaman deb o'ylaysiz? Keyin haqiqiy baho bilan solishtiramiz.</div>
        <div class="chips" style="margin-top:12px">${bandChips('s_est', s.estBand)}</div></div>`;
    }
    return est + `<button class="btn primary block" data-act="s_tocheck">Tekshirishni boshlash</button><div class="support">Bu bosqichni to'ldirmasangiz ham bo'ladi.</div>`;
  }

  function sCheck(s) {
    if (L.isGridKind(s.kind)) {
      var k = s.wrong.length, raw = s.n - k, band = L.bandFromRaw(s.kind, raw, s.n);
      return `<div class="card"><h2>Haqiqiy natija</h2>
        <div class="hint">Javoblarni kalit bilan solishtiring. Faqat <b>xato</b> qilganlaringizni bosing, ular qizil bo'ladi.</div>
        ${nInput(s)}${qGrid(s, 'check')}
        <div class="reveal" style="margin-top:14px"><div class="lbl">Natija</div><div class="val">To'g'ri: ${raw} / ${s.n} · Xato: ${k}${band != null ? ` · taxminan band ${fmtBand(band)}` : ''}</div></div>
        ${band != null ? '<div class="small muted" style="margin-top:8px">Band Academic jadvaliga ko\'ra taxminiy. Rasmiy natija emas.</div>' : ''}</div>
        <button class="btn primary block" data-act="s_confirmcheck">${k ? `Tasdiqlash va ${k} ta xatoni yozish` : "Hammasi to'g'ri, tasdiqlash"}</button>`;
    }
    var diff = '';
    if (s.estBand != null && s.realBand != null) {
      var d = s.estBand - s.realBand;
      diff = `<div class="reveal" style="margin-top:14px"><div class="lbl">Baholash aniqligi</div><div class="val">Siz ${fmtBand(s.estBand)} deb kutgan edingiz, haqiqiy ${fmtBand(s.realBand)}. ${d === 0 ? 'Aniq baholadingiz.' : Math.abs(d).toFixed(1) + (d > 0 ? ' ga yuqori baholadingiz.' : ' ga past baholadingiz.')}</div></div>`;
    }
    return `<div class="card"><h2>Haqiqiy score (ixtiyoriy)</h2>
      <div class="hint">O'qituvchi, AI yoki namunaviy javob bo'yicha qo'yilgan band. Bilmasangiz o'tkazib yuboring.</div>
      <div class="chips" style="margin-top:12px">${bandChips('s_real', s.realBand)}</div>${diff}</div>
      <button class="btn primary block" data-act="s_confirmcheck">Xatolarni birin-ketin yozish</button>`;
  }

  function sMistakes(s) {
    var d = s.draft || {}, grid = L.isGridKind(s.kind);
    var q = grid ? s.wrong[s.qIndex] : null, conf = grid ? (s.conf[q] || 0) : 0;
    var chips = L.REASONS.map(function (r) {
      return `<button class="chip${(d.reason || 'gap') === r.id ? ' on' : ''}" data-act="s_reason" data-id="${r.id}">${r.name}</button>`;
    }).join('');
    var top, qField, btns;
    if (grid) {
      top = `<div class="progress"><i style="width:${Math.round(s.qIndex / s.wrong.length * 100)}%"></i></div>
        <div class="row between" style="margin-bottom:6px"><h2 style="font-size:19px">Xato ${s.qIndex + 1} / ${s.wrong.length}</h2><span class="tag" style="--c:#5AA9FF">${q}-savol</span></div>` +
        (conf ? `<div class="hint" style="margin-bottom:12px">Siz bunga <b>${conf}%</b> ishongan edingiz.${L.confToLevel(conf) >= 4 ? ' ★ Yuqori ishonch bilan xato: eng kuchli o\'rganish nuqtasi.' : ''}</div>` : '');
      qField = `<div class="field"><label>Savol haqida (ixtiyoriy)</label><input class="input" id="w-question" value="${esc(d.question || '')}" placeholder="Masalan: T/F/NG yoki map labelling"></div>`;
      btns = `<button class="btn primary block" data-act="s_savew" data-mode="next">${s.qIndex + 1 >= s.wrong.length ? 'Saqlash va tugatish' : 'Saqlash va keyingisi'}</button>
        <button class="btn ghost block" data-act="s_skipw" style="margin-top:10px">Bu savolni o'tkazib yuborish</button>`;
    } else {
      top = `<div class="row between" style="margin-bottom:6px"><h2 style="font-size:19px">${s.qIndex + 1}-xato</h2><span class="tag" style="--c:var(--lav)">${s.mistakeIds.length} ta saqlandi</span></div>
        <div class="hint" style="margin-bottom:12px">Xatolarni birin-ketin yozamiz. Har biri Jurnalga tushadi va ertaga qayta sinaladi.</div>`;
      qField = `<div class="field"><label>Nima xato bo'ldi? *</label><textarea class="textarea" id="w-question" placeholder="Masalan: Intro, savolni so'zma-so'z ko'chiribman">${esc(d.question || '')}</textarea></div>`;
      btns = `<button class="btn primary block" data-act="s_savew" data-mode="more">Saqlash, yana bitta</button>
        <div class="grid2" style="margin-top:10px"><button class="btn mint" data-act="s_savew" data-mode="end">Saqlash va tugatish</button><button class="btn ghost" data-act="s_endw">Boshqa xato yo'q</button></div>`;
    }
    return `<div class="card">${top}${qField}
      <div class="field"><label>Mening javobim / yozganim</label><input class="input" id="w-mine" value="${esc(d.mine || '')}"></div>
      <div class="field"><label>To'g'ri javob / to'g'risi *</label><input class="input" id="w-correct" value="${esc(d.correct || '')}"></div>
      <div class="field"><label>Nega xato qildim?</label><div class="chips" id="reasonchips">${chips}</div></div>
      <div class="field"><textarea class="textarea" id="w-why" placeholder="Aynan nimada adashdim?">${esc(d.why || '')}</textarea></div>
      <div class="field" style="margin-bottom:0"><label>Yangi qoida (o'z so'zlarim bilan)</label><textarea class="textarea" id="w-rule" placeholder="Keyingi safar nimani eslayman?">${esc(d.rule || '')}</textarea></div></div>${btns}`;
  }

  function sDone(s) {
    var grid = L.isGridKind(s.kind), pills = '';
    if (grid) pills += `<span class="pill">${s.raw}/${s.n}</span>`;
    if (s.realBand != null) pills += `<span class="pill">band ${fmtBand(s.realBand)}${grid ? ' (taxm.)' : ''}</span>`;
    pills += `<span class="pill">🎯 ${s.mistakeIds.length} xato</span>`;
    var cards = '', cal = L.calibration([s]);
    if (grid && cal.rated) {
      var hi = cal.buckets[100], line = `Siz baholagan ${cal.rated} ta savolda ~${cal.expected.toFixed(0)} ta to'g'ri kutgan edingiz, haqiqatda ${cal.actual} ta to'g'ri chiqdi.`;
      if (hi.wrong) line += ` 100% ishonch bilan ${hi.wrong} ta xato qildingiz: aynan shular eng ko'p o'rgatadi.`;
      cards += `<div class="insight"><div class="em">🎚️</div><div><b>Baholash aniqligi</b><p>${line}</p></div></div>`;
    } else if (!grid && s.estBand != null && s.realBand != null) {
      var d = s.estBand - s.realBand;
      cards += `<div class="insight"><div class="em">🎚️</div><div><b>Baholash aniqligi</b><p>Siz ${fmtBand(s.estBand)} kutgan edingiz, haqiqiy ${fmtBand(s.realBand)}. ${d === 0 ? 'Aniq baholadingiz.' : Math.abs(d).toFixed(1) + (d > 0 ? ' ga yuqori baholadingiz.' : ' ga past baholadingiz.')}</p></div></div>`;
    }
    if (s.skipped && s.skipped.length) {
      cards += `<div class="card"><h2>Belgilanmay qolganlar</h2><ul class="plain">${s.skipped.map(function (x) { return `<li>${esc(x)}</li>`; }).join('')}</ul></div>`;
    }
    if (s.note) cards += `<div class="card"><h2>Yozuvim</h2><p class="hint" style="white-space:pre-wrap">${esc(s.note)}</p></div>`;
    return `<div class="hero" style="background:linear-gradient(135deg,#3FC7A0,#5AA9FF)"><div class="kicker">${esc(s.title).toUpperCase()}</div>
      <h2>Sessiya tugadi</h2><div class="pills">${pills}</div></div>${cards}
      ${s.mistakeIds.length ? `<div class="card"><p class="hint" style="margin:0">${s.mistakeIds.length} ta xato Jurnalga yozildi. Ertadan boshlab Sinash bo'limida chiqadi.</p></div>` : ''}
      <button class="btn primary block" data-act="s_toreview">Sinash bo'limiga</button>
      <button class="btn ghost block" data-act="s_back" style="margin-top:10px">Mashq ro'yxati</button>`;
  }

  /* --- Bosh sahifa kartasi va statistika --- */
  function sessHomeCard() {
    var act = S.sessions.filter(function (s) { return s.stage !== 'done'; }).sort(byNewest)[0];
    var today = L.today();
    var doneToday = S.sessions.filter(function (s) { return s.stage === 'done' && s.created === today; }).length;
    if (act) {
      var p = L.progress(act.items);
      return `<div class="card"><div class="row between"><div class="grow"><h2>${esc(act.title)}</h2><div class="hint">${STAGE_LABEL[act.stage]} · ${p.done}/${p.total} qadam</div></div><button class="btn primary" data-act="s_open" data-id="${act.id}">Davom</button></div></div>`;
    }
    return `<div class="card"><div class="row between"><div class="grow"><h2>Mashq sessiyasi</h2><div class="hint">${doneToday ? 'Bugun ' + doneToday + ' ta sessiya tugadi. Yana bittasi?' : "Avval reja tuzing, keyin bajaring."}</div></div><button class="btn primary" data-act="s_new">Boshlash</button></div></div>`;
  }

  function sessStatsHtml() {
    var done = S.sessions.filter(function (s) { return s.stage === 'done'; });
    if (!done.length) return '';
    var c = L.calibration(done), html = `<div class="card"><h2>Mashq sessiyalari</h2><div class="hint">${done.length} ta tugagan sessiya</div>`;
    if (c.rated) {
      html += '<div class="agenda-t" style="font-size:15px;margin:14px 0 0">Ishonchingiz qanchalik to\'g\'ri?</div>';
      [25, 50, 75, 100].forEach(function (p) {
        var b = c.buckets[p];
        if (!b.n) return;
        var acc = Math.round((b.n - b.wrong) / b.n * 100);
        html += `<div class="hbar"><div class="top"><span>${p}% ishondim</span><span>${acc}% to'g'ri · ${b.n} ta</span></div><div class="track"><div class="fill" style="--c:var(--sky);width:${acc}%"></div></div></div>`;
      });
      var diff = c.expected - c.actual;
      html += `<p class="hint" style="margin-top:12px">${diff > 1 ? `Ortiqcha ishonch: ~${c.expected.toFixed(0)} ta to'g'ri kutgansiz, haqiqatda ${c.actual} ta.` : diff < -1 ? `O'zingizni past baholayapsiz: ~${c.expected.toFixed(0)} ta kutgansiz, haqiqatda ${c.actual} ta to'g'ri.` : "Ishonchingiz haqiqatga yaqin."}</p>`;
    }
    if (c.bandPairs) {
      var a = c.avgBandDiff;
      html += `<p class="hint" style="margin-top:10px">Writing/Speaking: o'zingizni o'rtacha ${Math.abs(a).toFixed(1)} ${a > 0.05 ? 'ga yuqori' : a < -0.05 ? 'ga past' : 'band aniqlikda'} baholaysiz${a > 0.05 || a < -0.05 ? '' : '.'}</p>`;
    }
    var recent = done.slice().sort(function (x, y) { return (y.finishedAt || 0) - (x.finishedAt || 0); }).slice(0, 4);
    html += '<div style="margin-top:12px">' + recent.map(sessCard).join('') + '</div>';
    return html + '</div>';
  }

  /* --- Hodisalar --- */
  function startSession(s) {
    L.pruneEmpty(s.items);
    s.stage = 'doing'; s.startedAt = s.startedAt || Date.now();
  }
  function finishSession(s) {
    s.stage = 'done'; s.finishedAt = Date.now();
    var t = L.today(), d = S.daily[t] || { steps: [false, false, false, false, false], reflection: '' };
    d.steps[0] = true; if (s.mistakeIds.length) d.steps[1] = true;
    S.daily[t] = d; bump(); save(); sRender(true);
    toast('Sessiya tugadi 🎉');
  }
  function saveWizard() {
    var s = curSess(), d = s.draft || {}, grid = L.isGridKind(s.kind);
    var q = grid ? s.wrong[s.qIndex] : null, corr = (d.correct || '').trim(), qt = (d.question || '').trim();
    if (!grid && !qt) { toast("Nima xato bo'lganini yozing"); return false; }
    if (!corr) { toast("To'g'ri javobni yozing"); return false; }
    var conf = grid ? (s.conf[q] || 0) : 0;
    var m = L.newMistake({
      skill: s.kind, reason: d.reason || 'gap',
      question: grid ? s.title + ' · ' + q + '-savol' + (qt ? ': ' + qt : '') : s.title + ': ' + qt,
      mine: d.mine, correct: corr, why: d.why, rule: d.rule, next: '', confidence: L.confToLevel(conf)
    });
    m.session = s.id; if (q) m.qno = q;
    S.mistakes.push(m); s.mistakeIds.push(m.id); s.draft = {};
    bump(); save();
    return true;
  }
  function advanceWizard(s) {
    s.qIndex += 1;
    if (L.isGridKind(s.kind) && s.qIndex >= s.wrong.length) return finishSession(s);
    save(); sRender(true);
  }
  function openSess(id) {
    ui.sid = id; ui.confirmDel = null; tab = 'session'; enterSessionNav(); sRender(true);
  }

  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act^="s_"]');
    if (!el) return;
    var a = el.getAttribute('data-act'), id = el.getAttribute('data-id'), s = curSess();
    var inSess = !!s && tab === 'session';

    switch (a) {
      case 's_new': openNewSession(); return;
      case 's_nsskill': ns.skill = id; ns.tpl = 0; openNewSession(); return;
      case 's_nstpl': ns.tpl = Number(el.getAttribute('data-i')); openNewSession(); return;
      case 's_create': createSession(); return;
      case 's_mem': ns.fresh[ns.found[el.getAttribute('data-i')]] = el.getAttribute('data-v') === '1'; openMemorySheet(ns.found); return;
      case 's_memgo': createSession(true); return;
      case 's_open': openSess(id); return;
      case 's_toreview': ui.review = null; go('review'); return;
      case 's_back': leaveSession(); return;
    }
    if (!inSess) return;

    switch (a) {
      case 's_addchild': {
        var n = L.addNode(s.items, id, '');
        ui.focusItem = n && n.id; save(); sRender(); break;
      }
      case 's_addroot': {
        var inp = $('#s-newroot'), txt = inp ? inp.value.trim() : '';
        if (!txt) { toast('Qadam nomini yozing'); break; }
        L.addNode(s.items, null, txt); save(); ui.focusId = 's-newroot'; sRender(); break;
      }
      case 's_del': L.removeNode(s.items, id); save(); sRender(); break;
      case 's_start': startSession(s); save(); sRender(true); break;
      case 's_toggle': L.toggleNode(s.items, id); if ((L.findNode(s.items, id) || {}).done) toast(Coach.tick(S)); save(); sRender(); break;
      case 's_finish':
        L.pruneEmpty(s.items);
        s.stage = L.unticked(s.items).length ? 'confirm' : 'estimate';
        save(); sRender(true); break;
      case 's_back2doing': s.stage = 'doing'; save(); sRender(true); break;
      case 's_force': s.skipped = L.unticked(s.items); s.stage = 'estimate'; save(); sRender(true); break;
      case 's_est': {
        var b = Number(el.getAttribute('data-b'));
        s.estBand = s.estBand === b ? null : b; save(); sRender(); break;
      }
      case 's_conf': {
        var q = Number(el.getAttribute('data-q')), next = { 0: 25, 25: 50, 50: 75, 75: 100, 100: 0 }[s.conf[q] || 0];
        if (next) s.conf[q] = next; else delete s.conf[q];
        save(); sRender(); break;
      }
      case 's_fillconf': {
        var p = Number(el.getAttribute('data-p'));
        for (var i = 1; i <= s.n; i++) { if (p) s.conf[i] = p; else delete s.conf[i]; }
        save(); sRender(); break;
      }
      case 's_tocheck': s.stage = 'check'; save(); sRender(true); break;
      case 's_wrong': {
        var wq = Number(el.getAttribute('data-q')), at = s.wrong.indexOf(wq);
        if (at > -1) s.wrong.splice(at, 1); else s.wrong.push(wq);
        save(); sRender(); break;
      }
      case 's_real': {
        var rb = Number(el.getAttribute('data-b'));
        s.realBand = s.realBand === rb ? null : rb; save(); sRender(); break;
      }
      case 's_confirmcheck':
        s.checked = true; s.qIndex = 0; s.draft = {};
        if (L.isGridKind(s.kind)) {
          s.wrong.sort(function (x, y) { return x - y; });
          s.raw = s.n - s.wrong.length;
          s.realBand = L.bandFromRaw(s.kind, s.raw, s.n);
          if (!s.wrong.length) { finishSession(s); break; }
        }
        s.stage = 'mistakes'; save(); sRender(true); break;
      case 's_reason':
        s.draft = s.draft || {}; s.draft.reason = id; save();
        $$('#reasonchips .chip').forEach(function (c) { c.classList.toggle('on', c.getAttribute('data-id') === id); });
        break;
      case 's_savew': {
        if (!saveWizard()) break;
        var mode = el.getAttribute('data-mode');
        if (mode === 'end') finishSession(s); else { advanceWizard(s); toast('Xato saqlandi 🎯'); }
        break;
      }
      case 's_skipw': s.draft = {}; advanceWizard(s); break;
      case 's_endw': finishSession(s); break;
      case 's_delete':
        if (ui.confirmDel !== s.id) { ui.confirmDel = s.id; sRender(); break; }
        S.sessions = S.sessions.filter(function (x) { return x.id !== s.id; });
        ui.sid = null; save(); leaveSession(); toast("Sessiya o'chirildi");
        break;
    }
  });

  document.addEventListener('input', function (e) {
    var t = e.target;
    if (t.id === 'ns-title') { ns.title = t.value; return; }
    var s = curSess();
    if (!s || tab !== 'session') return;
    if (t.hasAttribute && t.hasAttribute('data-item')) {
      var n = L.findNode(s.items, t.getAttribute('data-item'));
      if (n) { n.text = t.value; save(); }
    } else if (t.id === 's-title') { s.title = t.value; save(); }
    else if (t.id === 's-note') { s.note = t.value; save(); }
    else if (t.id && t.id.indexOf('w-') === 0) { s.draft = s.draft || {}; s.draft[t.id.slice(2)] = t.value; save(); }
  });

  document.addEventListener('change', function (e) {
    var t = e.target, s = curSess();
    if (!s || tab !== 'session') return;
    if (t.id === 's-n') {
      var nv = Math.max(1, Math.min(60, Math.round(Number(t.value)) || 40));
      s.n = nv;
      Object.keys(s.conf).forEach(function (q) { if (Number(q) > nv) delete s.conf[q]; });
      s.wrong = s.wrong.filter(function (q) { return q <= nv; });
      save(); sRender();
    } else if (t.hasAttribute && t.hasAttribute('data-item') && s.stage === 'doing' && t.value.trim()) {
      sRender();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter') return;
    var t = e.target;
    if (t.id === 's-newroot') { e.preventDefault(); var b = $('[data-act="s_addroot"]'); if (b) b.click(); }
    else if (t.hasAttribute && t.hasAttribute('data-item')) { e.preventDefault(); t.blur(); }
  });

  function sessAfterRender() {
    if (sessTimer) { clearInterval(sessTimer); sessTimer = null; }
    var s = curSess();
    if (tab === 'session' && s && s.stage === 'doing') {
      sessTimer = setInterval(function () {
        var el = $('#s-timer'), cs = curSess();
        if (el && cs) el.textContent = elapsed(cs);
      }, 1000);
    }
    var target = ui.focusItem ? $('[data-item="' + ui.focusItem + '"]') : ui.focusId ? $('#' + ui.focusId) : null;
    ui.focusItem = null; ui.focusId = null;
    if (target) { target.focus(); try { target.scrollIntoView({ block: 'center' }); } catch (er) { /* ixtiyoriy */ } }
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
