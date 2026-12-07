# Telegram xabarini avvalgi holatiga qaytarish

Bu qo‘llanma Telegram tugmasidagi xabarni salomlashuv va tovar havolasidan iborat joriy ko‘rinishdan, oldingi qisqa izohli ko‘rinishga qaytaradi. Tarjima fayllaridagi boshqa matnlarni o‘zgartirmang: faqat `tg_message` qiymatini almashtiring.

## 1. `assets/js/site.js` ni tiklash

`telegramUrl(item)` ichidagi:

```js
const message = t('tg_message', { url: itemUrl(item) });
```

qatorni quyidagi kod bilan almashtiring:

```js
const message = t('tg_message', {
    title: itemTitle(item),
    size: safeText(item.size, t('unknown')),
    wood: woodName(item.wood),
    year: safeText(item.year, t('unknown')),
    url: itemUrl(item)
});
```

## 2. Tarjima kalitlarini qaytarish

Har bir fayldagi `tg_message` qiymatini tegishli matnga almashtiring:

| Файл | `tg_message` матни |
| --- | --- |
| `i18n/uz.json` | `Assalomu alaykum! Meni {url} dagi buyum qiziqtirdi.\n` |
| `i18n/uz-cyrl.json` | `Ассалому алайкум! Мени {url} даги буюм қизиқтирди.\n` |
| `i18n/en.json` | `Hello! I am interested in the item on your {url}.\n` |
| `i18n/ru.json` | `Здравствуйте! Меня заинтересовала работа {url}.\n` |
| `i18n/tr.json` | `Selamun aleykum! {url} adresindeki ürünüyle ilgileniyorum.\n` |

Qiymatni JSON satri sifatida qo‘shtirnoq ichida yozing. JSON fayllariga `//` izoh qo‘shmang: bu tarjima faylining yuklanishiga to‘sqinlik qiladi.

## 3. Кэш ва текширув

`sw.js` файлидаги `CACHE_VERSION` қийматини битта версияга оширинг. Масалан, жорий қиймат `xiva-v1.2.4` бўлса, `xiva-v1.2.5` қилинг.

Barcha `i18n/*.json` fayllarini JSON sifatida tekshiring, Telegram tugmasini bosib tayyor xabarni ko‘ring va `git diff --check` ni ishga tushiring. Tarjima fayllarida faqat `tg_message` kalitini o‘zgartirish so‘nggi tarjima tahrirlarini saqlab qoladi.