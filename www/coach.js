/* Ustoz yo'riqnomasi: nega muhim + qanday qilinadi + dalda. Internetsiz ishlaydi. */
(function () {
  // har bosqich: [nega muhim va nima qilish], keyin dalda variantlari
  var STAGE = {
    plan: ['Rejalashtirish — eng muhim bosqich', "Rejasiz boshlasangiz, vaqt tugab qoladi yoki asosiy narsa esdan chiqadi. Hozir ikki narsani yozing: vazifani QANDAY bajarasiz va bugun aynan NIMANI yaxshilaysiz.",
      ["Shu besh daqiqa butun mashqingizni tartibga soladi.", "Aniq reja yozgan odam yarim yo'lni bosib bo'ldi.", "Kecha qiynalgan joyingizni bugungi maqsad qiling — o'sish o'sha yerda."]],
    doing: ['Bajarish — bilim shu yerda ko\'nikmaga aylanadi', "Qoidani bilish yetmaydi, uni vaqt bosimida qo'llash kerak. Qadamlarni tartib bilan bajaring va faqat rostdan tugatganingizni belgilang.",
      ["Qiynalayotgan bo'lsangiz, miyangiz ishlayapti. To'xtamang.", "Hozir faqat bitta qadamni o'ylang.", "Har bir halol bajarilgan qadam sizni maqsadga yaqinlashtiradi."]],
    estimate: ['Baho — o\'zingizni bilish mashqi', "Javobni ko'rishdan oldin o'zingizga baho bering. Keyin farqni ko'rasiz: «aniq bilaman» deb adashgan joyingiz eng xavfli bo'shliq. Qanday: ikkilangan javobga past foiz qo'ying, tavakkalni «bilaman» deb belgilamang.",
      ["Bu hukm emas, ko'zgu. Halol bo'ling.", "Past baho qo'yish uyat emas, aniq ko'rish — kuch."]],
    check: ['Tekshirish — ball aynan shu yerda o\'sadi', "Faqat to'g'ri/noto'g'ri sanash yetmaydi. Har xatoda so'rang: bilmadimmi, shoshdimmi yoki savolni noto'g'ri tushundimmi?",
      ["Xatodan qo'rqmang: bugun topilgani imtihondan oldin tuzatiladi.", "Qizil belgi ayb emas, xarita."]],
    mistakes: ['Xatoni yozish — uni qaytarmaslik yo\'li', "Uch narsani yozing: nima yozdingiz, to'g'risi nima va NEGA. Masalan: «people is» yozdim → «people are», chunki people ko'plikda.",
      ["O'z so'zingiz bilan tushuntira olsangiz, o'rganibsiz.", "Yozilgan xato endi sizdan yashirina olmaydi."]],
    done: ['Yakun — bugungini mustahkamlang', "Ketishdan oldin o'zingizga ayting: bugun nimani o'rgandim va keyingi safar nimani boshqacha qilaman? Xatolarni «Sinash» bo'limida vaqti kelganda qayta ishlang, aks holda unutiladi.",
      ["Barakalla! Boshlaganingizni oxiriga yetkazdingiz.", "Bugungi mehnat ko'rinmasa ham to'planyapti. Endi dam oling."]]
  };
  // bo'lim: [nomi, qil, qilma]
  var SEC = {
    t1: ['Writing Task 1', ["20 daqiqa, kamida 150 so'z", "Introda savolni o'z so'zingiz bilan qayta yozing", "Overview'da 2 ta asosiy tendensiyani ayting", "Raqamlarni solishtirib, guruhlab yozing"], ["Savol matnini ko'chirmang", "Shaxsiy fikr yoki sabab qo'shmang", "Hamma raqamni ketma-ket sanamang"]],
    t2: ['Writing Task 2', ["40 daqiqa, kamida 250 so'z", "Introda savolni qayta ifodalab, pozitsiyangizni ayting", "Har Body'da bitta asosiy g'oya: fikr → izoh → misol", "Conclusion'da javobingizni xulosalang"], ["Mavzudan chetga chiqmang", "Yodlangan qolip gaplarni tiqishtirmang", "Xulosaga yangi g'oya qo'shmang"]],
    reading: ['Reading', ["Har passage'ga taxminan 20 daqiqa", "Savoldagi kalit so'z va uning sinonimini qidiring", "Javobni matndagi dalil bilan tasdiqlang"], ["Bitta savolda qotib qolmang", "O'z bilimingizdan javob bermang", "Javobni bo'sh qoldirmang"]],
    listening: ['Listening', ["Audio boshlanguncha savollarni o'qing", "Kalit so'z va javob turini (son, ism) belgilang", "Imlo va so'z limitini tekshiring"], ["O'tib ketgan savolga yopishib qolmang", "Birinchi eshitgan raqamga shoshilmang — tuzatilishi mumkin", "Javobni bo'sh qoldirmang"]],
    speaking: ['Speaking', ["Javobni sabab yoki misol bilan kengaytiring", "Part 2'da 1 daqiqada kalit so'zlar yozing", "O'zingizni yozib olib, qayta tinglang"], ["Yodlangan javob aytmang", "Bir so'z bilan javob bermang", "Xatodan qo'rqib jim qolmang"]],
    other: ['Mashq', ["Aniq maqsad va vaqt belgilang", "Oxirida natijani tekshiring"], ["Bir vaqtda hamma narsani qilmoqchi bo'lmang"]]
  };
  // "Hozir shu" qadami uchun maslahat
  var STEP = [
    [/intro/i, "Introduction: savolni sinonimlar bilan qayta yozing. Qilmang: matnni ko'chirish va cho'zib yuborish. Yaxshi kirish — yaxshi birinchi taassurot."],
    [/overview/i, "Overview: eng katta o'zgarish va farqni umumiy ayting. Qilmang: aniq raqam sanash. Overview'siz Task 1 da yuqori ball olish qiyin."],
    [/body/i, "Body: bitta paragraf — bitta mantiq. Task 1 da raqamlarni solishtiring, Task 2 da g'oyani izoh va misol bilan oching."],
    [/conclusion|xulosa/i, "Conclusion: pozitsiyangizni boshqa so'zlar bilan takrorlang. Yangi g'oya qo'shmang."],
    [/tahlil/i, "Savolni ikki marta o'qing: nima so'ralyapti, qaysi davr va birlik? Savolni noto'g'ri tushunsangiz, yaxshi yozilgan matn ham yordam bermaydi."],
    [/sample/i, "Sample o'qish: ko'chirmang. Tuzilishiga qarab 3 ta foydali ibora oling va o'z gapingizni tuzing."],
    [/qayta yoz/i, "Qayta yozish — eng tez o'stiradigan qadam. Topilgan xatolarni tuzatib, o'zingiz yozing."],
    [/tekshir/i, "Tekshiring: so'z soni, fe'l zamoni, birlik/ko'plik, artikl va imlo. Oxirgi daqiqalar arzon yo'qotilgan ballni qaytaradi."],
    [/skim/i, "Skim: sarlavha va har paragrafning birinchi gapini o'qing. Maqsad — xarita, har so'zni tushunish emas."],
    [/kalit/i, "Kalit so'zlar: ism, sana va atamalar tagiga chizing, sinonimlarini o'ylab qo'ying."]
  ];
  var opened = {};
  function section(s, name) {
    if (/task\s*1/i.test(name)) return 't1';
    if (/task\s*2/i.test(name)) return 't2';
    return SEC[s.kind] ? s.kind : 'other';
  }
  function el(tag, text, cls) { var e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; }
  function box(parent, key, title) {
    var d = el('details'); d.open = opened[key] !== false;
    d.ontoggle = function () { opened[key] = d.open; };
    d.appendChild(el('summary', title)); parent.appendChild(d); return d;
  }
  function list(parent, items, cls) { var u = el('ul', '', cls); items.forEach(function (t) { u.appendChild(el('li', t)); }); parent.appendChild(u); }

  function mount(view, S, s, L) {
    var st = s.stage === 'confirm' ? 'doing' : s.stage, g = STAGE[st], card = view.querySelector('.card, .warn');
    if (!g || !card) return;
    var wrap = el('div', '', 'coach'), main = box(wrap, s.id + st, g[0]);
    main.appendChild(el('p', g[1]));
    var day = L.diffDays('2026-01-01', L.today());
    main.appendChild(el('p', g[2][Math.abs(day) % g[2].length], 'cheer'));
    if (st === 'doing') {
      var now = L.leaves(s.items).filter(function (n) { return !n.done; })[0];
      var tip = now && STEP.filter(function (x) { return x[0].test(now.text); })[0];
      if (tip) main.appendChild(el('p', '▶ ' + tip[1], 'step'));
    }
    if (st === 'plan' || st === 'doing') {
      var seen = [];
      s.items.forEach(function (n) { var k = section(s, n.key || n.text); if (seen.indexOf(k) < 0) seen.push(k); });
      if (!seen.length) seen.push(section(s, s.title));
      seen.forEach(function (k) {
        // rejada ochiq, bajarishda yig'ilgan
        var key = s.id + st + k; if (st === 'doing' && opened[key] === undefined) opened[key] = false;
        var d = box(wrap, key, SEC[k][0] + ': qanday qilinadi?');
        list(d, SEC[k][1], 'yes'); list(d, SEC[k][2], 'no');
      });
    }
    card.parentNode.insertBefore(wrap, card);
  }
  var TICK = ["Bittasi tayyor! ✨", "Yaxshi ketyapsiz!", "Yana bir pog'ona ⬆️", "Davom eting 💪", "Qoyil!"];
  window.Coach = { mount: mount, tick: function () { return TICK[Math.floor(Math.random() * TICK.length)]; } };
})();
