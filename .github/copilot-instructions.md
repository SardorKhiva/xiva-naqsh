# Copilot project notes

- Muloqot va yangi izohlarni o'zbekcha yoz. Avval tegishli faylni o'qi; foydalanuvchining so'nggi tahrirlarini saqla.
- Bu loyiha backend/frameworksiz HTML, CSS va vanilla JavaScript; GitHub Pages manzili `https://sardorkhiva.github.io/xiva-naqsh/`.
- Buyumlar `data/items.json` dan, aloqa sozlamalari `assets/js/config.js` dan olinadi. Galereya ko'rinish flaglari `data/items.json` dagi umumiy `display` obyektida.
- Sayt xatti-harakati `assets/js/site.js`, dizayn `assets/css/xiva.css`, PWA cache `sw.js`, tarjimalar `i18n/*.json` da.
- SEO'da statik `index.html`, `robots.txt`, `sitemap.xml` URL'lari o'zaro mos bo'lishi shart. `config.js` domenini o'zgartirganda ularni ham tekshir.
- HTML/CSS/JS o'zgarsa `sw.js` dagi `CACHE_VERSION` ni oshir. Ishni tor diagnostika va `git diff --check` bilan tekshir.
- Qisqa arxitektura, tekshiruv va ochiq kontent masalalari uchun `PROJECT_CONTEXT.md`; usta qo'llanmasi uchun `QOLLANMA.md` ni o'qi.
