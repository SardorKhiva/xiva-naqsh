# Xiva naqshlari saytini yangilash

## Yangi ish qo'shish

1. Rasmni `images/fulls/` papkasiga katta ko'rinishda, `images/thumbs/` papkasiga kichik ko'rinishda qo'ying. Ikkala fayl nomi bir xil bo'lsin; masalan `darvoza-001-1.jpg`. Hozirgi katalog JPG rasmlardan foydalanadi.
2. `data/items.json` faylidagi `items` ro'yxatiga yangi obyekt qo'shing. `images` qiymatida kengaytmasiz rasm nomlarini yozing.
3. `draft` qiymatini `false` qiling va sarlavhaning besh tildagi tarjimasini tekshiring. `size`, `wood`, `year` qiymatlarini imkon qadar kiriting.
4. Asosiy rasm kartada chiqadi; qo'shimcha rasmlar lightbox'da tartib bilan ko'rsatiladi. Buyum videosi bo'lsa, `youtube` maydoniga video ID yoki havolasini yozing.
5. Usta tanlovi bo'lsa `featured: true` qiling. Sayt shu ishni galereya boshiga chiqarib, belgi qo'yadi.

```json
{
  "id": "darvoza-001",
  "featured": true,
  "draft": false,
  "title": {
    "uz": "Naqshli darvoza",
    "uz-cyrl": "Нақшли дарвоза",
    "ru": "Резные ворота",
    "en": "Carved gate",
    "tr": "Oymalı kapı"
  },
  "size": "320 × 210 sm",
  "wood": "walnut",
  "year": 2024,
  "images": ["darvoza-001-1", "darvoza-001-2"],
  "youtube": "TAHRIR_VIDEO_ID"
}
```

Ruxsat etilgan `wood` qiymatlari: `elm`, `walnut`, `plane`, `mdf`. Video kerak bo'lmasa `youtube` maydonini olib tashlang. Telegram havolasi til va buyum ma'lumotlariga qarab avtomatik tuziladi; mijoz xabarni o'zi yuboradi.

## Ustaxona ma'lumotlari

Telefon, Telegram/Instagram foydalanuvchi nomlari, manzil, koordinatalar, ish vaqti va sayt manzili `assets/js/config.js` faylida `TAHRIR:` bilan belgilanadi. Domen olganda shu fayldagi `siteUrl` qiymatini yangilang. Xarita, qo'ng'iroq, Telegram va SEO manzili shu konfiguratsiyadan olinadi.

## YouTube jarayon videosi

`index.html` dagi `.video-poster` elementining `data-video-id` qiymatini video ID yoki to'liq YouTube havolasiga almashtiring. Video faqat foydalanuvchi bosgandan keyin yuklanadi. Jarayon fotosuratlarini `process` bo'limiga haqiqiy suratlar tayyor bo'lgach qo'shing; buyum galereyasidagi rasmni jarayon surati deb belgilamang.

## Tekshirish va joylashtirish

Faylni `file://` orqali emas, lokal HTTP server orqali oching; service worker HTTPS yoki localhost'da ishlaydi. Masalan, Python o'rnatilgan bo'lsa loyiha papkasida `python -m http.server 8000` buyrug'ini ishga tushiring va `http://localhost:8000/` manziliga kiring.

GitHub Pages uchun repository sozlamalarida `Settings > Pages` orqali kerakli branch va papkani tanlang. `manifest.webmanifest`, `sw.js`, `robots.txt` va `sitemap.xml` yo'llarini repository subpath ostida tekshiring. Service worker kesh versiyasini `sw.js` ichidagi `CACHE_VERSION` orqali oshiring; foydalanuvchiga yangilash tugmasi ko'rsatiladi.

Tarjima kalitlari `i18n/uz.json`, `uz-cyrl.json`, `ru.json`, `en.json`, `tr.json` fayllarida. Kirill va xorijiy tillardagi qoralamalarni chop etishdan avval tekshiring. Shriftlar loyiha ichida tayyor bo'lmagani uchun hozircha tizim fallback shriftlari ishlaydi; Noto shrift fayllari qo'shilsa, ularni `assets/fonts/` ichiga joylang va `assets/css/xiva.css` da `@font-face` bilan ulang.