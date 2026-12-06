/* ============================================================================
 * CONFIG.JS — Xiva naqshlari: barcha tahrirlanadigan sozlamalar BITTA joyda.
 * ----------------------------------------------------------------------------
 * Bu faylda kod mantig'i yo'q — faqat kontakt va joylashuv ma'lumotlari.
 * Har bir o'zgartiriladigan joy `TAHRIR:` belgisi bilan belgilangan.
 * Kodni buzmasdan tahrirlang. (O'zbekcha izohlar.)
 * ==========================================================================*/
'use strict';

window.CONFIG = {

  /* TAHRIR: SAYT MANZILI — domen olinganda FAQAT SHU BITTA joyni o'zgartiring.
   * Qo'ng'iroq/Telegram havolalari va `#item=` havolalari shu manzilga asoslanadi.
   * GitHub Pages quyi papka muammosi: manzil oxirida `/REPO/` bo'lishi shart.
   * Boshqa joylar (manifest, SEO, yo'llar) NISBIY — alohida o'zgartirish shart emas.
   * Domen olinganda: shu qatorni `https://sizning-domeningiz.uz/` qiling (va
   * `.nojekyll`, `sitemap.xml`, `robots.txt`, `index.html` SEO qatorlarini ko'ring). */
  siteUrl: 'https://sardorkhiva.github.io/xiva-naqshlari/',

  /* TAHRIR: TELEFON RAQAMI — `tel:` uchun bo'shliqsiz, `+998` bilan. */
  phone: '+998912752880',

  /* TAHRIR: TELEFON RAQAMI — ekranda ko'rinadigan chiroyli shakli. */
  phoneText: '+998 91 275 28 80',

  /* TAHRIR: TELEGRAM USERNAME (usta xabar oladigan profil) — `@` belgisiz. */
  telegram: 'khiva_naqshlari',

  /* TAHRIR: INSTAGRAM PROFIL NOMI — `@` belgisiz. */
  instagram: 'khiva.naqshlari',

  /* TAHRIR: USTAXONA MANZILI (matn shakli). */
  address: 'Xiva shahri, Sapayevlar koʻchasi',

  /* TAHRIR: XARITA NUQTASI — koordinata. Google Maps'da joyni bosib turing,
   * "joyni ulashish" orqali koordinatani nusxalang (kenglik, uzunlik tartibida). */
  lat: 41.398710,
  lng: 60.371150,

  /* TAHRIR: ISH VAQTI (ixtiyoriy). Bo'sh qolsa, aloqa bo'limida ko'rsatilmaydi. */
  workhours: 'Dushanba–Juma: 9:00–18:00',

  /* TAHRIR: STATISTIKA (ixtiyoriy). Kerak bo'lmasa shu blokni izohga oling.
   * Cloudflare Web Analytics / GoatCounter / Google Analytics — pastdagi
   * `index.html` dagi alohida izohga olingan blokka tokenni qo'ying. */
  analytics: null
};
