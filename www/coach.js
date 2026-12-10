/* Ustoz so'zlari: internetsiz, holatga qarab tanlanadi va takrorlanmaydi */
(function () {
  var M = {
    plan: [
      "Bugun nimadir o'rganishdan oldin yo'lingizni chizib oling. Rejasi bor odam adashmaydi.",
      "Avval o'ylang, keyin yozing. Besh daqiqalik reja yarim soatlik sarosimani tejaydi.",
      "Katta vazifa qo'rqitadi, kichik qadam esa chaqiradi. Uni bo'laklarga bo'ling.",
      "Hammasi mukammal bo'lishi shart emas. Birinchi qadamni aniq yozsangiz, boshlandi hisob.",
      "O'zingizga savol bering: bugun aynan nimani yaxshiroq qilmoqchiman?",
      "Yaxshi reja qisqa va aniq bo'ladi. Bugun bajara oladiganingizni yozing.",
      "Siz hozir shunchaki ro'yxat tuzmayapsiz, o'zingizga bergan va'dani yozyapsiz.",
      "Kecha qayerda qiynalgan edingiz? Rejada o'sha joyga ozroq ko'proq vaqt ajrating."
    ],
    first: ["Birinchi reja — eng muhimi. Mukammal qilishga urinmang, boshlang. Qolganini yo'lda o'rganamiz."],
    back: ["Qaytganingiz zo'r! Tanaffus bo'lishi tabiiy, muhimi yana shu yerdasiz. Yengilroq boshlaymiz.",
      "Sizni yana ko'rib turganim yaxshi. Bugun bitta kichik g'alaba yetarli."],
    doing: [
      "Har bir bajargan qadamingiz yuqori ballga yana bir pog'ona. Birma-bir boring.",
      "Hozir faqat bitta qadamni o'ylang. Qolgani navbatini kutadi.",
      "Qiyin tuyulsa, demak o'rganyapsiz. To'xtamang.",
      "Telefonni jim qiling. Shu daqiqalar sizning kelajagingiz uchun.",
      "Sekin bo'lsa ham mayli. Diqqat bilan qilingan ish tezroq o'rgatadi.",
      "Bilmagan so'zga duch keldingizmi? Ajoyib, bugungi o'ljangiz topildi."
    ],
    half: ["Yarmidan o'tdingiz! Eng og'iri — boshlash edi, uni allaqachon yengdingiz.", "Marraning yarmi ortda. Shu maromda davom eting."],
    near: ["Oz qoldi! Oxirigacha yetkazish odati sizni boshqalardan ajratadi.", "Yana bir-ikki qadam. Hozir tashlab ketmang."],
    estimate: [
      "Rostini belgilang: ishonchingiz past bo'lsa ham mayli. O'zingizni bilish — o'sishning yarmi.",
      "Natijani ko'rishdan oldin taxmin qiling. Keyin farqni solishtirish ko'p narsani ochadi.",
      "Bu imtihon emas, ko'zgu. O'zingizga halol bo'ling.",
      "Qaysi javobga ikkilandingiz? Aynan o'sha joyda yangi bilim yashiringan."
    ],
    check: [
      "Xatodan qo'rqmang. Bu yerda topilgan xato imtihonda takrorlanmasligi mumkin.",
      "Har bir qizil belgi — ayb emas, xarita. U qayerga qarashni ko'rsatadi.",
      "Xato qilgan odam urinib ko'rgan odam. Endi sababini topamiz.",
      "O'zingizni urishmang. Shunchaki so'rang: nega shunday o'yladim?"
    ],
    mistakes: ["Xatoni o'z so'zingiz bilan yozing. Tushuntira olsangiz, o'rganibsiz.", "Siz hozir xatoni ovlayapsiz. Yozib qo'yilgan xato endi yashirina olmaydi."],
    done: [
      "Barakalla! Bugun kechagidan bir qadam oldindasiz.",
      "Tugatdingiz. Bu mehnat ko'rinmasa ham, to'planib boryapti.",
      "Zo'r ish! Endi dam oling, miya o'rganganini tinchlikda mustahkamlaydi.",
      "Boshlaganingizni oxiriga yetkazdingiz. Aynan shu odat natija beradi."
    ],
    hunted: ["Xatolaringizni yashirmay yozdingiz — bu jasorat. Ularni qayta sinab, kuchga aylantiramiz."],
    skipped: ["Ba'zi qadamlar qoldi, hechqisi yo'q. Qilganingiz baribir hisob. Keyingi safar rejani sal ixchamroq tuzing."],
    tick: ["Bittasi tayyor! ✨", "Yaxshi ketyapsiz!", "Ana bu boshqa gap!", "Yana bir pog'ona ⬆️", "Davom eting 💪", "Qoyil!"]
  };
  /* Havzadagi hamma gap ishlatilmaguncha takrorlanmaydi */
  function pick(S, pool) {
    S.coachUsed = S.coachUsed || {};
    var used = S.coachUsed[pool] || [], free = M[pool].map(function (_, i) { return i; }).filter(function (i) { return used.indexOf(i) < 0; });
    if (!free.length) { var last = used[used.length - 1]; free = M[pool].map(function (_, i) { return i; }).filter(function (i) { return i !== last || M[pool].length === 1; }); used = []; }
    var i = free[Math.floor(Math.random() * free.length)];
    used.push(i); S.coachUsed[pool] = used;
    return M[pool][i];
  }
  function poolFor(S, s, L) {
    var st = s.stage === 'confirm' ? 'doing' : s.stage;
    if (st === 'plan') {
      var others = S.sessions.filter(function (x) { return x !== s && x.id !== s.id; });
      if (!others.length) return 'first';
      var last = others.map(function (x) { return x.created; }).sort().pop();
      return L.diffDays(last, L.today()) >= 3 ? 'back' : 'plan';
    }
    var p = L.progress(s.items);
    if (st === 'doing' && p.total && p.done) { if (p.done / p.total >= 0.8) return 'near'; if (p.done / p.total >= 0.5) return 'half'; }
    if (st === 'done') { if (p.done < p.total) return 'skipped'; if ((s.mistakeIds || []).length) return 'hunted'; }
    return M[st] ? st : null;
  }
  function mount(view, S, s, L, save) {
    var pool = poolFor(S, s, L), card = view.querySelector('.card, .warn');
    if (!pool || !card) return;
    s.coach = s.coach || {};
    if (!s.coach[pool]) { s.coach[pool] = pick(S, pool); save(); }
    var d = document.createElement('div'); d.className = 'coach';
    d.textContent = s.coach[pool];
    card.parentNode.insertBefore(d, card);
  }
  window.Coach = { mount: mount, tick: function (S) { return pick(S, 'tick'); } };
})();
