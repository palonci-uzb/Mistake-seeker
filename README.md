# Xato Ovchisi (Mistake Seeker)

IELTS tayyorgarligida xatolarni **frustratsiya emas, ma'lumot** deb qabul qilishga yordam beradigan Android ilova.
Hammasi telefoningizda saqlanadi (internet va akkaunt shart emas).

## Nimalar bor

- **Mashq sessiyalari**: Writing/Reading/Listening/Speaking oldidan qadamlar ro'yxatini yozasiz (Task 1 → Intro, Overview, Body 1, Body 2, Sample o'qish, Tekshirish, Qayta yozish), har birini yana bo'laklarga bo'lasiz va belgilaysiz. Belgilanmagan qadam qolsa, topshirishdan oldin aytadi. Tugatgach: (ixtiyoriy) har javobga ishonch foizi yoki taxminiy band, so'ng haqiqiy natija va xatolar birin-ketin so'raladi va Jurnalga avtomatik tushadi. Natija bo'limida ishonchingiz qanchalik to'g'ri ekani ko'rinadi.
- **Bugun**: kunlik reja (5 qadam), xato ovlash maqsadi, ketma-ket kunlar, IELTS imtihoniga qolgan kunlar
- **Xato jurnali**: bo'lim, sabab, "javobimga qanchalik ishongan edim" (yuqori ishonchli xato ★ belgisi bilan), o'z qoidangiz
- **Qayta sinash** (eski "review" o'rniga): avval o'zingiz eslab topasiz, keyin javobni ko'rasiz. Oraliqlar: 1 → 3 → 7 → 14 → 30 kun
- **Kalendar** (Skylight uslubida): oy va hafta ko'rinishi, qayta sinash kunlari, yozilgan xatolar, o'z rejalaringiz
- **Natija**: o'zlashtirilgan xatolar, eslab qolish foizi, 14 kunlik faollik, eng ko'p sabab va maslahat
- **3 daqiqalik Reset**: xato qilgach frustratsiyani to'xtatish uchun nafas + savol + kichik qadam
- **Fikrni almashtirish**: "Men yomonman" → "Men hali ... ni bilmayman"
- Qorong'i rejim avtomatik, zaxira nusxa (Sozlamalar)

## Telefonga o'rnatish (APK) — 5 qadam

1. GitHub'da yangi **bo'sh** repozitoriy oching (masalan `xato-ovchisi`).
2. Shu papkadagi **barcha fayllarni** (`.github` papkasi bilan) repozitoriyga yuklang va `main` branchga push qiling.
3. Repozitoriyda **Actions** bo'limiga kiring. "Build APK" ishga tushadi (taxminan 5–8 daqiqa).
4. Tugagach **Releases** bo'limiga kiring va `XatoOvchisi.apk` ni telefoningizga yuklab oling.
5. Faylni oching → "Noma'lum manbalardan o'rnatishga ruxsat bering" → O'rnatish.

Agar avtomatik ishga tushmasa: **Actions → Build APK → Run workflow**.

## Kompyuterda sinab ko'rish

`www/index.html` faylini brauzerda oching — ilova shu yerning o'zida ishlaydi.
Mantiq testi: `node tests/logic.test.js`

## Grow Up ilovasiga ko'chirish

- Sof mantiq `www/logic.js` ichida (UI'dan mustaqil): xato yozuvi, qayta sinash jadvali, statistika.
- Ma'lumotlar `localStorage` da `xatoOvchisi.v1` kaliti ostida, Grow Up bilan to'qnashmaydi.
- Grow Up'dagi "Review" bo'limi o'rniga "Qayta sinash" + "Xato jurnali" ekranlarini qo'yish kifoya.
