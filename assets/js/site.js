'use strict';

(function () {
    const supportedLanguages = ['uz', 'uz-cyrl', 'ru', 'en', 'tr'];
    const languageStorageKey = 'xiva-language';
    const themeStorageKey = 'xiva-theme';
    const gallery = document.getElementById('gallery');
    const languageSelect = document.getElementById('language-select');
    const lightbox = document.getElementById('lightbox');
    const lightboxImage = document.getElementById('lightbox-image');
    const lightboxVideo = document.getElementById('lightbox-video');
    const lightboxStage = document.getElementById('lightbox-stage');
    const config = window.CONFIG || {};
    const defaultDisplayOptions = {
        title: false,
        size: false,
        wood: false,
        year: false,
        price: false,
        badges: false,
        imageCount: false
    };
    let items = null;
    let displayOptions = Object.assign({}, defaultDisplayOptions);
    let translations = {};
    let currentLanguage = 'uz';
    let activeItem = null;
    let activeSlide = 0;
    let scale = 1;
    let pointerStart = null;
    let activePointers = new Map();
    let pinchStartDistance = 0;
    let pinchStartScale = 1;
    let panX = 0;
    let panY = 0;
    let savedFocus = null;
    let installPrompt = null;
    let workerRegistration = null;

    function t(key, values) {
        let value = translations[key] || key;
        if (values) {
            Object.keys(values).forEach(function (name) {
                value = value.split('{' + name + '}').join(String(values[name]));
            });
        }
        return value;
    }

    function selectInitialLanguage() {
        try {
            const saved = localStorage.getItem(languageStorageKey);
            if (supportedLanguages.includes(saved)) return saved;
        } catch (error) { /* Saqlash cheklangan bo'lsa, qurilma tilidan foydalaniladi. */ }

        const languages = navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || 'uz'];
        for (const rawLanguage of languages) {
            const language = rawLanguage.toLowerCase();
            if (language === 'uz-cyrl' || language.startsWith('uz-cyrl-')) return 'uz-cyrl';
            if (language === 'ru' || language.startsWith('ru-')) return 'ru';
            if (language === 'tr' || language.startsWith('tr-')) return 'tr';
            if (language === 'en' || language.startsWith('en-')) return 'en';
            if (language === 'uz' || language.startsWith('uz-')) return 'uz';
        }
        return 'uz';
    }

    async function setLanguage(language, saveChoice) {
        if (!supportedLanguages.includes(language)) language = 'uz';
        try {
            const response = await fetch('i18n/' + language + '.json', { cache: 'no-cache' });
            if (!response.ok) throw new Error('Tarjima fayli topilmadi');
            translations = await response.json();
            currentLanguage = language;
            document.documentElement.lang = language;
            languageSelect.value = language;
            document.querySelectorAll('[data-i18n]').forEach(function (element) {
                element.textContent = t(element.dataset.i18n);
            });
            document.querySelectorAll('[data-i18n-aria-label]').forEach(function (element) {
                element.setAttribute('aria-label', t(element.dataset.i18nAriaLabel));
            });
            document.querySelectorAll('[data-i18n-placeholder]').forEach(function (element) {
                element.setAttribute('placeholder', t(element.dataset.i18nPlaceholder));
            });
            renderGallery();
            if (activeItem) renderLightbox();
            if (saveChoice) {
                try { localStorage.setItem(languageStorageKey, language); } catch (error) { /* Tanlov xotirada qoladi. */ }
            }
        } catch (error) {
            if (language !== 'uz') await setLanguage('uz', false);
            else console.error(error);
        }
    }

    function safeText(value, fallback) {
        return value === null || value === undefined || value === '' ? fallback : String(value);
    }

    function itemTitle(item) {
        return safeText(item.title && (item.title[currentLanguage] || item.title.uz), t('draft'));
    }

    function woodName(wood) {
        return wood && translations['wood_' + wood] ? translations['wood_' + wood] : t('unknown');
    }

    function itemUrl(item) {
        const base = (config.siteUrl || new URL('./', window.location.href).href).replace(/#.*$/, '');
        return base + '#item=' + encodeURIComponent(item.id);
    }

    function updateSiteMetadata() {
        const siteUrl = (config.siteUrl || new URL('./', window.location.href).href).replace(/#.*$/, '');
        const canonical = document.getElementById('canonical-url');
        const openGraphUrl = document.getElementById('og-url');
        const openGraphImage = document.getElementById('og-image');
        if (canonical) canonical.href = siteUrl;
        if (openGraphUrl) openGraphUrl.content = siteUrl;
        if (openGraphImage) openGraphImage.content = new URL('images/fulls/0001.jpg', siteUrl).href;
        const schema = document.getElementById('business-schema');
        if (schema) {
            const business = JSON.parse(schema.textContent);
            business.url = siteUrl;
            business.telephone = config.phone || '';
            business.address.streetAddress = config.address || business.address.streetAddress;
            business.address.addressLocality = 'Xiva';
            if (Number.isFinite(Number(config.lat)) && Number.isFinite(Number(config.lng))) {
                business.geo = {
                    '@type': 'GeoCoordinates',
                    latitude: Number(config.lat),
                    longitude: Number(config.lng)
                };
            }
            schema.textContent = JSON.stringify(business);
        }
    }

    function telegramUrl(item) {
        const message = t('tg_message', {
            title: itemTitle(item),
            size: safeText(item.size, t('unknown')),
            wood: woodName(item.wood),
            year: safeText(item.year, t('unknown')),
            url: itemUrl(item)
        });
        const username = String(config.telegram || '').replace(/^@/, '');
        return 'https://t.me/' + encodeURIComponent(username) + '?text=' + encodeURIComponent(message);
    }

    function phoneUrl() {
        return 'tel:' + String(config.phone || '').replace(/[^+\d]/g, '');
    }

    function instagramUrl() {
        return 'https://www.instagram.com/' + encodeURIComponent(String(config.instagram || '').replace(/^@/, '')) + '/';
    }

    function makeCard(item, index) {
        const imageId = item.images && item.images[0];
        if (!imageId) return null;
        const article = document.createElement('article');
        article.className = 'work-card' + (item.featured ? ' is-featured' : '');
        article.dataset.itemId = item.id;
        const imageButton = document.createElement('button');
        imageButton.type = 'button';
        imageButton.className = 'card-image-button';
        imageButton.dataset.action = 'open-item';
        imageButton.dataset.itemId = item.id;
        const imageLabel = displayOptions.title ? itemTitle(item) : (translations.gallery_image_alt || itemTitle(item));
        imageButton.setAttribute('aria-label', imageLabel);
        const image = document.createElement('img');
        image.src = 'images/thumbs/' + encodeURIComponent(imageId) + '.jpg';
        image.srcset = 'images/thumbs/' + encodeURIComponent(imageId) + '.jpg 600w, images/fulls/' + encodeURIComponent(imageId) + '.jpg 1600w';
        image.sizes = '(min-width: 1024px) 22vw, (min-width: 640px) 31vw, 48vw';
        image.alt = imageLabel;
        image.loading = index < 4 ? 'eager' : 'lazy';
        image.decoding = 'async';
        imageButton.appendChild(image);
        const totalSlides = item.images.length + (item.youtube ? 1 : 0);
        if (displayOptions.imageCount && totalSlides > 1) {
            const count = document.createElement('span');
            count.className = 'image-count';
            count.textContent = '1/' + totalSlides;
            imageButton.appendChild(count);
        }
        if (displayOptions.badges && item.featured) {
            const featured = document.createElement('span');
            featured.className = 'featured-badge';
            featured.textContent = t('featured');
            imageButton.appendChild(featured);
        }
        if (displayOptions.badges && item.draft) {
            const draft = document.createElement('span');
            draft.className = 'draft-badge';
            draft.textContent = t('draft');
            imageButton.appendChild(draft);
        }
        article.appendChild(imageButton);

        const content = document.createElement('div');
        content.className = 'card-content';
        if (displayOptions.title) {
            const title = document.createElement('h2');
            title.className = 'card-title';
            title.textContent = itemTitle(item);
            content.appendChild(title);
        }
        const metadata = document.createElement('div');
        metadata.className = 'card-meta';
        const metadataRows = [];
        if (displayOptions.size) metadataRows.push([t('size'), safeText(item.size, t('unknown'))]);
        if (displayOptions.wood) metadataRows.push([t('wood'), woodName(item.wood)]);
        if (displayOptions.year) metadataRows.push([t('year'), safeText(item.year, t('unknown'))]);
        metadataRows.forEach(function (pair) {
            const row = document.createElement('span');
            row.textContent = pair[0] + ': ' + pair[1];
            metadata.appendChild(row);
        });
        if (metadataRows.length) content.appendChild(metadata);
        if (displayOptions.price) {
            const price = document.createElement('p');
            price.className = 'card-price';
            price.textContent = t('price');
            content.appendChild(price);
        }
        const actions = document.createElement('div');
        actions.className = 'card-actions';
        actions.appendChild(makeAction(phoneUrl(), 'fa-solid fa-phone', t('call'), 'call-button'));
        actions.appendChild(makeAction(telegramUrl(item), 'fa-brands fa-telegram', t('telegram'), 'telegram-button'));
        actions.appendChild(makeAction(instagramUrl(), 'fa-brands fa-instagram', t('instagram'), 'instagram-button'));
        content.appendChild(actions);
        article.appendChild(content);
        return article;
    }

    function makeAction(href, iconClass, label, className) {
        const link = document.createElement('a');
        link.className = 'action-button ' + className;
        link.href = href;
        if (href.startsWith('https://')) {
            link.target = '_blank';
            link.rel = 'noopener noreferrer';
        }
        const icon = document.createElement('i');
        icon.className = iconClass;
        icon.setAttribute('aria-hidden', 'true');
        const text = document.createElement('span');
        text.textContent = label;
        link.append(icon, text);
        return link;
    }

    function renderGallery() {
        if (!gallery || !Array.isArray(items)) return;
        gallery.replaceChildren();
        items.slice().sort(function (a, b) { return Number(Boolean(b.featured)) - Number(Boolean(a.featured)); }).forEach(function (item, index) {
            const card = makeCard(item, index);
            if (card) gallery.appendChild(card);
        });
        gallery.setAttribute('aria-busy', 'false');
        observeCards();
    }

    function observeCards() {
        const cards = gallery.querySelectorAll('.work-card');
        if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
            cards.forEach(function (card) { card.classList.add('is-visible'); });
            return;
        }
        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    observer.unobserve(entry.target);
                }
            });
        }, { rootMargin: '80px 0px' });
        cards.forEach(function (card) { observer.observe(card); });
    }

    function slideCount(item) {
        return item.images.length + (item.youtube ? 1 : 0);
    }

    function resetZoom() {
        scale = 1;
        panX = 0;
        panY = 0;
        lightboxStage.style.setProperty('--zoom', '1');
        lightboxStage.style.setProperty('--pan-x', '0px');
        lightboxStage.style.setProperty('--pan-y', '0px');
    }

    function renderLightbox() {
        if (!activeItem) return;
        const total = slideCount(activeItem);
        activeSlide = (activeSlide + total) % total;
        lightboxVideo.replaceChildren();
        lightboxImage.hidden = activeSlide >= activeItem.images.length;
        if (lightboxImage.hidden) {
            const videoId = extractYoutubeId(activeItem.youtube);
            if (videoId) {
                const frame = document.createElement('iframe');
                frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0';
                frame.title = itemTitle(activeItem) + ' video';
                frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
                frame.allowFullscreen = true;
                lightboxVideo.appendChild(frame);
            }
        } else {
            lightboxImage.src = 'images/fulls/' + encodeURIComponent(activeItem.images[activeSlide]) + '.jpg';
            lightboxImage.alt = itemTitle(activeItem) + ' - ' + (activeSlide + 1);
        }
        document.getElementById('lightbox-count').textContent = (activeSlide + 1) + ' / ' + total;
        const title = document.getElementById('lightbox-title');
        title.hidden = !displayOptions.title;
        title.textContent = itemTitle(activeItem);
        const metadata = [];
        if (displayOptions.size) metadata.push(t('size') + ': ' + safeText(activeItem.size, t('unknown')));
        if (displayOptions.wood) metadata.push(t('wood') + ': ' + woodName(activeItem.wood));
        if (displayOptions.year) metadata.push(t('year') + ': ' + safeText(activeItem.year, t('unknown')));
        const meta = document.getElementById('lightbox-meta');
        meta.hidden = !metadata.length && !displayOptions.price;
        meta.textContent = metadata.concat(displayOptions.price ? [t('price')] : []).join(' · ');
        document.getElementById('lightbox-call').href = phoneUrl();
        document.getElementById('lightbox-telegram').href = telegramUrl(activeItem);
        document.getElementById('lightbox-instagram').href = instagramUrl();
        resetZoom();
    }

    function extractYoutubeId(value) {
        if (!value || value === 'TAHRIR_VIDEO_ID') return null;
        const raw = String(value).trim();
        if (/^[\w-]{11}$/.test(raw)) return raw;
        try {
            const url = new URL(raw);
            if (url.hostname.endsWith('youtu.be')) return url.pathname.slice(1).split('/')[0];
            return url.searchParams.get('v') || url.pathname.split('/').filter(Boolean).pop();
        } catch (error) { return null; }
    }

    function openItem(id, updateHash) {
        const item = items.find(function (entry) { return entry.id === id; });
        if (!item || !item.images || !item.images.length) return;
        savedFocus = document.activeElement;
        activeItem = item;
        activeSlide = 0;
        renderLightbox();
        if (!lightbox.open) {
            if (typeof lightbox.showModal === 'function') lightbox.showModal();
            else lightbox.setAttribute('open', '');
        }
        document.body.classList.add('lightbox-open');
        if (updateHash !== false && location.hash !== '#item=' + encodeURIComponent(item.id)) {
            history.pushState({ item: item.id }, '', '#item=' + encodeURIComponent(item.id));
        }
        document.querySelector('[data-action="close-lightbox"]').focus();
    }

    function closeLightbox(updateHash) {
        if (lightbox.open) {
            if (typeof lightbox.close === 'function') lightbox.close();
            else lightbox.removeAttribute('open');
        }
        activeItem = null;
        document.body.classList.remove('lightbox-open');
        lightboxVideo.replaceChildren();
        if (updateHash !== false && location.hash.startsWith('#item=')) history.replaceState({}, '', location.pathname + location.search);
        if (savedFocus && typeof savedFocus.focus === 'function') savedFocus.focus();
    }

    function updateContactDetails() {
        const phone = phoneUrl();
        document.querySelectorAll('#phone-link, #lightbox-call').forEach(function (link) { link.href = phone; });
        document.getElementById('phone-text').textContent = config.phoneText || config.phone || '';
        document.getElementById('contact-address').textContent = config.address || '';
        const telegram = 'https://t.me/' + encodeURIComponent(String(config.telegram || '').replace(/^@/, ''));
        const instagram = instagramUrl();
        document.getElementById('telegram-link').href = telegram;
        document.getElementById('instagram-link').href = instagram;
        const hours = document.getElementById('workhours');
        hours.textContent = config.workhours || '';
        hours.hidden = !config.workhours;
        if (Number.isFinite(Number(config.lat)) && Number.isFinite(Number(config.lng))) {
            const lat = Number(config.lat);
            const lng = Number(config.lng);
            const map = document.createElement('iframe');
            map.src = 'https://maps.google.com/maps?q=' + encodeURIComponent(lat + ',' + lng) + '&z=15&output=embed';
            map.title = (config.address || 'Xiva') + ' - Google Maps';
            map.loading = 'lazy';
            map.referrerPolicy = 'no-referrer-when-downgrade';
            mapFrameReplace(map);
            document.getElementById('google-maps-link').href = 'https://www.google.com/maps/dir/?api=1&destination=' + encodeURIComponent(lat + ',' + lng);
            document.getElementById('yandex-maps-link').href = 'https://yandex.com/maps/?rtext=~' + encodeURIComponent(lat + ',' + lng);
        } else {
            document.getElementById('map-frame').textContent = config.address || '';
        }
    }

    function mapFrameReplace(frame) {
        document.getElementById('map-frame').replaceChildren(frame);
    }

    function setTheme(theme, saveChoice) {
        document.documentElement.dataset.theme = theme;
        const icon = document.querySelector('#theme-toggle i');
        icon.className = theme === 'dark' ? 'fa-solid fa-sun' : 'fa-solid fa-moon';
        if (saveChoice) {
            try { localStorage.setItem(themeStorageKey, theme); } catch (error) { /* Tema sahifa davomida saqlanadi. */ }
        }
    }

    function initializeTheme() {
        let theme = null;
        try { theme = localStorage.getItem(themeStorageKey); } catch (error) { /* Qurilma sozlamasi ishlatiladi. */ }
        if (theme !== 'light' && theme !== 'dark') theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
        setTheme(theme, false);
    }

    function registerServiceWorker() {
        if (!('serviceWorker' in navigator) || !window.isSecureContext) return;
        const scope = new URL('./', location.href).pathname;
        navigator.serviceWorker.register('sw.js', { scope: scope }).then(function (registration) {
            workerRegistration = registration;
            if (registration.waiting) showUpdateBanner();
            registration.addEventListener('updatefound', function () {
                const worker = registration.installing;
                if (!worker) return;
                worker.addEventListener('statechange', function () {
                    if (worker.state === 'installed' && navigator.serviceWorker.controller) showUpdateBanner();
                });
            });
        }).catch(function (error) { console.warn('Service worker roʻyxatdan oʻtmadi:', error); });
        navigator.serviceWorker.addEventListener('controllerchange', function () { location.reload(); });
    }

    function showUpdateBanner() {
        document.getElementById('update-banner').hidden = false;
    }

    function installApp() {
        if (!installPrompt) return;
        installPrompt.prompt();
        installPrompt.userChoice.finally(function () {
            installPrompt = null;
            document.getElementById('install-banner').hidden = true;
            document.getElementById('install-button').hidden = true;
        });
    }

    function initializeEvents() {
        languageSelect.addEventListener('change', function () { setLanguage(languageSelect.value, true); });
        document.getElementById('theme-toggle').addEventListener('click', function () {
            setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark', true);
        });
        const scrollToTop = document.getElementById('scroll-to-top');
        const updateScrollButton = function () { scrollToTop.hidden = window.scrollY < 480; };
        window.addEventListener('scroll', updateScrollButton, { passive: true });
        scrollToTop.addEventListener('click', function () {
            try {
                window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
            } catch (error) {
                window.scrollTo(0, 0);
            }
        });
        updateScrollButton();
        document.addEventListener('click', function (event) {
            const action = event.target.closest('[data-action]');
            if (!action) return;
            switch (action.dataset.action) {
                case 'open-item': openItem(action.dataset.itemId, true); break;
                case 'close-lightbox': closeLightbox(true); break;
                case 'previous': activeSlide -= 1; renderLightbox(); break;
                case 'next': activeSlide += 1; renderLightbox(); break;
                case 'zoom-in': setZoom(scale + .25); break;
                case 'zoom-out': setZoom(scale - .25); break;
                case 'load-process-video': loadProcessVideo(); break;
                case 'update': if (workerRegistration && workerRegistration.waiting) workerRegistration.waiting.postMessage({ type: 'SKIP_WAITING' }); break;
                case 'install': installApp(); break;
                case 'dismiss-install': document.getElementById('install-banner').hidden = true; break;
            }
        });
        lightbox.addEventListener('click', function (event) {
            if (event.target === lightbox) closeLightbox(true);
        });
        lightbox.addEventListener('close', function () {
            if (activeItem) closeLightbox(false);
        });
        document.addEventListener('keydown', function (event) {
            if (!activeItem) return;
            if (event.key === 'ArrowRight') { activeSlide += 1; renderLightbox(); }
            if (event.key === 'ArrowLeft') { activeSlide -= 1; renderLightbox(); }
            if (event.key === 'Escape') closeLightbox(true);
            if (event.key === '+' || event.key === '=') setZoom(scale + .25);
            if (event.key === '-') setZoom(scale - .25);
        });
        lightboxStage.addEventListener('wheel', function (event) {
            if (!activeItem || lightboxImage.hidden) return;
            event.preventDefault();
            setZoom(scale + (event.deltaY < 0 ? .15 : -.15));
        }, { passive: false });
        lightboxStage.addEventListener('dblclick', function () { setZoom(scale > 1 ? 1 : 2); });
        lightboxStage.addEventListener('pointerdown', function (event) {
            if (lightboxImage.hidden) return;
            activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
            if (activePointers.size === 2) {
                const points = Array.from(activePointers.values());
                pinchStartDistance = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
                pinchStartScale = scale;
                pointerStart = null;
                return;
            }
            pointerStart = { x: event.clientX, y: event.clientY, time: Date.now() };
            if (scale > 1) lightboxStage.setPointerCapture(event.pointerId);
        });
        lightboxStage.addEventListener('pointermove', function (event) {
            if (!activePointers.has(event.pointerId)) return;
            activePointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
            if (activePointers.size === 2 && pinchStartDistance > 0) {
                const points = Array.from(activePointers.values());
                const distance = Math.hypot(points[1].x - points[0].x, points[1].y - points[0].y);
                setZoom(pinchStartScale * distance / pinchStartDistance);
            } else if (activePointers.size === 1 && scale > 1 && pointerStart) {
                panX += event.clientX - pointerStart.x;
                panY += event.clientY - pointerStart.y;
                pointerStart = { x: event.clientX, y: event.clientY, time: pointerStart.time };
                lightboxStage.style.setProperty('--pan-x', panX + 'px');
                lightboxStage.style.setProperty('--pan-y', panY + 'px');
            }
        });
        lightboxStage.addEventListener('pointerup', function (event) {
            activePointers.delete(event.pointerId);
            if (activePointers.size < 2) pinchStartDistance = 0;
            if (!pointerStart || !activeItem) return;
            const dx = event.clientX - pointerStart.x;
            const dy = event.clientY - pointerStart.y;
            if (scale === 1 && Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy)) {
                activeSlide += dx < 0 ? 1 : -1;
                renderLightbox();
            }
            pointerStart = null;
        });
        lightboxStage.addEventListener('pointercancel', function (event) { activePointers.delete(event.pointerId); pointerStart = null; pinchStartDistance = 0; });
        window.addEventListener('hashchange', openHashItem);
        window.addEventListener('popstate', openHashItem);
        window.addEventListener('beforeinstallprompt', function (event) {
            event.preventDefault();
            installPrompt = event;
            document.getElementById('install-button').hidden = false;
            if (!sessionStorage.getItem('xiva-install-dismissed')) document.getElementById('install-banner').hidden = false;
        });
        window.addEventListener('appinstalled', function () {
            document.getElementById('install-banner').hidden = true;
            document.getElementById('install-button').hidden = true;
        });
    }

    function setZoom(nextScale) {
        scale = Math.max(1, Math.min(4, nextScale));
        lightboxStage.style.setProperty('--zoom', String(scale));
        if (scale === 1) {
            panX = 0;
            panY = 0;
            lightboxStage.style.setProperty('--pan-x', '0px');
            lightboxStage.style.setProperty('--pan-y', '0px');
        }
    }

    function loadProcessVideo() {
        const poster = document.querySelector('.video-poster');
        const videoId = extractYoutubeId(poster.dataset.videoId);
        if (!videoId) {
            poster.querySelector('.video-load span:last-child').textContent = currentLanguage === 'uz' ? 'Avval TAHRIR_VIDEO_ID qiymatini almashtiring' : t('video_placeholder');
            return;
        }
        const frame = document.createElement('iframe');
        frame.src = 'https://www.youtube-nocookie.com/embed/' + encodeURIComponent(videoId) + '?autoplay=1&rel=0';
        frame.title = t('process_title');
        frame.loading = 'lazy';
        frame.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share';
        frame.allowFullscreen = true;
        poster.replaceChildren(frame);
    }

    function openHashItem() {
        if (!Array.isArray(items)) return;
        const match = location.hash.match(/^#item=(.+)$/);
        if (!match) {
            if (activeItem) closeLightbox(false);
            return;
        }
        let id;
        try { id = decodeURIComponent(match[1]); } catch (error) { return; }
        if (activeItem && activeItem.id === id) return;
        openItem(id, false);
    }

    async function loadItems() {
        try {
            const response = await fetch('data/items.json', { cache: 'no-cache' });
            if (!response.ok) throw new Error('Buyumlar fayli topilmadi');
            const data = await response.json();
            items = Array.isArray(data) ? data : data.items;
            displayOptions = Object.assign({}, defaultDisplayOptions, Array.isArray(data) ? {} : data.display || {});
            if (!Array.isArray(items)) throw new Error('Buyumlar roʻyxati notoʻgʻri');
            renderGallery();
            openHashItem();
        } catch (error) {
            gallery.setAttribute('aria-busy', 'false');
            const message = document.createElement('p');
            message.className = 'empty-message';
            message.textContent = t('load_error');
            gallery.replaceChildren(message);
            console.error(error);
        }
    }

    async function start() {
        initializeTheme();
        updateSiteMetadata();
        updateContactDetails();
        initializeEvents();
        await setLanguage(selectInitialLanguage(), false);
        await loadItems();
        registerServiceWorker();
    }

    start();
}());
