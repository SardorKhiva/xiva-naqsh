# Loyiha konteksti

## Maqsad
Sapayevlar Xiva yog'och o'ymakorligi ustaxonasining ko'p tilli, mobil-first galereyasi. Faqat statik HTML/CSS/vanilla JS; savdo, checkout va backend yo'q. Aloqa: `tel:`, Telegram va Instagram profil.

## Asosiy manbalar
- `data/items.json`: `items` katalogi va umumiy `display` flaglari. Hozir `title`, `size`, `wood`, `year`, `price`, `badges`, `imageCount` — `false`; kartada rasm va 3 aloqa tugmasi qoladi. Kerakli maydonlarni keyin `true` qiling.
- `images/thumbs/<id>.jpg`, `images/fulls/<id>.jpg`: bir xil basename; rasmlar hozir 600x450 va 1600x1200.
- `assets/js/config.js`: sayt URL, aloqa, manzil va koordinatalar.
- `assets/js/site.js`: JSON render, i18n, lightbox, Telegram, theme, SEO schema, scroll-to-top.
- `assets/css/xiva.css`: responsive grid; 1023px gacha 1 ustun, desktop >=1024px 4 ustun (joriy media query'larni tekshirib tahrir qiling).
- `i18n/{uz,uz-cyrl,ru,en,tr}.json`: bir xil kalitlar.
- `sw.js`: shell cache-first, JSON stale-while-revalidate, rasm cache; har shell o'zgarishida `CACHE_VERSION` oshiriladi.

## SEO/deploy
Joriy canonical URL: `https://sardorkhiva.github.io/xiva-naqsh/`. `index.html` ichidagi canonical/OG/JSON-LD, `assets/js/config.js:siteUrl`, `sitemap.xml`, `robots.txt` bir xil bo'lsin. GitHub Pages repository path aynan `xiva-naqsh`; deploy branch/Pages sozlamasi GitHub'da tekshiriladi. Search botlari uchun title, description, H1, absolute OG image va statik LocalBusiness JSON-LD saqlansin.

## Tekshirish
Lokal: `python -m http.server 8000`; brauzerda `http://localhost:8000/`. PowerShell: JSON fayllarni `ConvertFrom-Json`, sitemapni `[xml]` bilan tekshirish; so'ng VS Code diagnostics va `git diff --check`. Preview serverda mobile/tablet/desktop, hash lightbox, tel/Telegram/Instagram, cache update va offline reloadni tekshirish.

## Hali tasdiqlanmagan kontent
`Ish 0001` kabi sarlavhalar, buyum o'lchami/material/yili, FAQ javoblari tarjimalari va jarayon fotosurat/video hali ustaxona egasi bilan tasdiqlanishi kerak. Rasmlar bor; mavjud rasmni boshqa jarayon/mahsulot sifatida taxmin qilib nomlamang. Noto shriftlar va WebP variantlari hozir repoda yo'q.
