// ─────────────────────────────────────────────────────────────
// ДАННЫЕ СТУДИИ. Всё, что нужно заполнить перед запуском, — здесь.
// Пустое поле не ломает сайт: соответствующий блок просто скрывается.
// ─────────────────────────────────────────────────────────────
const STUDIO = {
  telegram: '+79990700369',  // номер телефона с + или имя пользователя Telegram без @
  whatsapp: '79990700369',   // номер WhatsApp только цифрами
  max: '',         // ссылка на профиль в MAX: Настройки → «Пригласить друзей» → «Скопировать ссылку»
  maxPhone: '+7 999 070-03-69',  // пока ссылки на профиль нет: номер, по которому вас находят в MAX
  instagram: 'https://www.instagram.com/bulwar_detail?lqvp=MTV6c2NtcTF3cGoybw==',   // ссылка на профиль Instagram
  phone: '+7 999 070-03-69',  // телефон для показа на сайте, например '+7 900 123-45-67'

  hours: { open: 10, close: 19, daysOff: [] },  // daysOff — выходные: 0 вс, 1 пн, 2 вт, 3 ср, 4 чт, 5 пт, 6 сб
  timeZone: 'Asia/Sakhalin',

  // Цена «от» в рублях. null — на сайте будет «после осмотра».
  prices: {
    'Полировка кузова': 'Лёгкая — от 15 000 ₽\nСредняя — от 25 000 ₽\nГлубокая — от 35 000 ₽',
    'Полировка стёкол': 'от 5 000 ₽',
    'Керамика и защита': 'от 10 000 ₽ / слой',
    'Химчистка салона': 'от 27 000 ₽',
    'Тонировка и оклейка': 'от 2 800 ₽ за бока',
    'Реставрация кожи и пластика': null
  },
  // Срок работ, например '1–3 дня'. Пусто — строка «Срок» не показывается.
  terms: {
    'Полировка кузова': '1–4 дня',
    'Полировка стёкол': '1 день',
    'Керамика и защита': '1 день',
    'Химчистка салона': '2–4 дня',
    'Тонировка и оклейка': '',
    'Реставрация кожи и пластика': ''
  },
  warranty: ''     // срок гарантии, например '12 месяцев'
};

(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const pad = (n) => String(n).padStart(2, '0');

  const top = document.querySelector('.top');
  const nav = document.querySelector('.nav');
  if (nav) {
    const burger = document.createElement('button');
    burger.type = 'button'; burger.className = 'burger'; burger.id = 'burger';
    burger.setAttribute('aria-label', 'Открыть меню'); burger.setAttribute('aria-expanded', 'false'); burger.setAttribute('aria-controls', 'nav');
    burger.innerHTML = '<span></span><span></span><span></span>';
    nav.before(burger);
    const setMenu = (open) => { burger.setAttribute('aria-expanded', String(open)); burger.setAttribute('aria-label', open ? 'Закрыть меню' : 'Открыть меню'); nav.classList.toggle('is-open', open); };
    burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
  }
  const updateHeader = () => { if (top) top.classList.toggle('is-scrolled', window.scrollY > 24); };
  window.addEventListener('scroll', updateHeader, { passive: true }); updateHeader();

  /* ── Контакты ─────────────────────────────────────────── */
  const links = {
    tg: !STUDIO.telegram ? '' : /^\+?[\d\s()-]+$/.test(STUDIO.telegram) ? 'https://t.me/+' + STUDIO.telegram.replace(/\D/g, '') : 'https://t.me/' + STUDIO.telegram.replace(/^@/, ''),
    wa: STUDIO.whatsapp ? 'https://wa.me/' + STUDIO.whatsapp.replace(/\D/g, '') : '',
    max: STUDIO.max || '',
    ig: STUDIO.instagram ? (/^https?:\/\//i.test(STUDIO.instagram) ? STUDIO.instagram : 'https://instagram.com/' + STUDIO.instagram.replace(/^@/, '')) : ''
  };
  // Пока не указан ни один контакт, сайт работает в демо-режиме: всё видно, заявки не уходят
  const maxByPhone = !links.max && STUDIO.maxPhone ? STUDIO.maxPhone : '';
  const demo = !links.tg && !links.wa && !links.max && !maxByPhone && !links.ig;
  const home = { tg: 'https://t.me/', wa: 'https://www.whatsapp.com/', max: 'https://max.ru/', ig: 'https://www.instagram.com/' };
  ['tg', 'wa', 'max', 'ig'].forEach((k) => { $('soc-' + k).href = links[k] || home[k]; });

  // Короткое уведомление внизу экрана
  const toastEl = $('toast'); let toastTimer = 0;
  function toast(text) {
    toastEl.textContent = text; toastEl.classList.add('on');
    clearTimeout(toastTimer); toastTimer = setTimeout(() => toastEl.classList.remove('on'), 6000);
  }
  function copyPlain(text) {
    try { return navigator.clipboard.writeText(text).then(() => true, () => false); } catch (e) { return Promise.resolve(false); }
  }
  // MAX не открывает чат по номеру телефона: копируем номер и открываем MAX
  if (maxByPhone) {
    $('soc-max').addEventListener('click', () => {
      copyPlain(maxByPhone).then((ok) => toast((ok ? 'Номер ' + maxByPhone + ' скопирован.' : 'Наш номер: ' + maxByPhone + '.') + ' Найдите нас в MAX по этому номеру.'));
    });
  }

  if (STUDIO.phone) {
    const pl = $('phoneLink');
    pl.textContent = STUDIO.phone;
    pl.href = 'tel:+' + STUDIO.phone.replace(/\D/g, '');
    $('phoneRow').hidden = false;
  }

  /* ── Цены, сроки, гарантия ────────────────────────────── */
  let anyPrice = false;
  $$('[data-price]').forEach((el) => {
    const p = STUDIO.prices[el.dataset.price];
    if (typeof p === 'string' && p.trim()) {
      el.textContent = p;
      anyPrice = true;
    } else if (typeof p === 'number' && p > 0) {
      el.textContent = 'от ' + new Intl.NumberFormat('ru-RU').format(p) + ' ₽';
      anyPrice = true;
    }
  });
  $$('[data-term]').forEach((el) => {
    const t = STUDIO.terms[el.dataset.term];
    if (t) { el.querySelector('dd').textContent = t; el.hidden = false; }
  });
  if (anyPrice) $('heroSvc').textContent = 'Услуги и цены';
  if (STUDIO.warranty) $('warranty').textContent = ' ' + STUDIO.warranty;

  /* ── Часы работы и статус «открыто сейчас» ────────────── */
  const hh = (h) => pad(Math.floor(h)) + ':' + pad(Math.round((h % 1) * 60));
  const DAY_IN = ['в воскресенье', 'в понедельник', 'во вторник', 'в среду', 'в четверг', 'в пятницу', 'в субботу'];
  $$('[data-hours]').forEach((el) => { el.textContent = 'с ' + hh(STUDIO.hours.open) + ' до ' + hh(STUDIO.hours.close); });

  function studioNow() {
    try {
      const parts = new Intl.DateTimeFormat('en-US', { timeZone: STUDIO.timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
      const o = {}; parts.forEach((x) => { o[x.type] = x.value; });
      const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(o.weekday);
      const min = (Number(o.hour) % 24) * 60 + Number(o.minute);
      return day < 0 || isNaN(min) ? null : { day: day, min: min };
    } catch (e) { return null; }
  }
  function openStatus() {
    const t = studioNow(); if (!t) return null;
    const h = STUDIO.hours, off = (d) => (h.daysOff || []).indexOf(d) >= 0;
    if (!off(t.day) && t.min >= h.open * 60 && t.min < h.close * 60) return { open: true, text: 'Открыто до ' + hh(h.close) };
    if (!off(t.day) && t.min < h.open * 60) return { open: false, text: 'Закрыто, откроемся в ' + hh(h.open) };
    for (let i = 1; i <= 7; i++) {
      const d = (t.day + i) % 7;
      if (!off(d)) return { open: false, text: 'Закрыто, откроемся ' + (i === 1 ? 'завтра' : DAY_IN[d]) + ' в ' + hh(h.open) };
    }
    return null;
  }
  function paintStatus() {
    const st = openStatus();
    $$('[data-status]').forEach((el) => {
      if (!st) { el.hidden = true; return; }
      el.textContent = st.text; el.dataset.open = String(st.open); el.hidden = false;
    });
  }
  paintStatus(); setInterval(paintStatus, 30000);

  /* ── Шапка: линия прогресса и активный раздел ─────────── */
  const bar = $('progress'); let ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0) + ')';
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  if ('IntersectionObserver' in window) {
    const navLinks = $$('.nav a.link');
    const spy = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        navLinks.forEach((a) => {
          if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    navLinks.forEach((a) => { const t = $(a.getAttribute('href').slice(1)); if (t) spy.observe(t); });
  }

  /* ── Преимущества: мягкий свет идёт за курсором по карточке ── */
  if (!reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    $$('#advGrid article').forEach((c) => {
      c.addEventListener('pointermove', (e) => {
        const r = c.getBoundingClientRect();
        c.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
        c.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
      });
      c.addEventListener('pointerleave', () => { c.style.removeProperty('--mx'); c.style.removeProperty('--my'); });
    });
  }

  /* ── Hero: блик на острове идёт за курсором, как свет лампы по лаку ── */
  const hero = document.querySelector('.hero'), island = document.querySelector('.hero-island'), sheen = document.querySelector('.sheen');
  if (hero && island && sheen && !reduce && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    const glint = document.createElement('div'); glint.className = 'glint'; sheen.appendChild(glint);
    hero.addEventListener('pointermove', (e) => {
      const r = island.getBoundingClientRect(), hr = hero.getBoundingClientRect();
      glint.style.setProperty('--gx', ((e.clientX - hr.left) / hr.width * 100).toFixed(1) + '%');
      glint.style.setProperty('--gy', Math.max(-10, Math.min(110, (e.clientY - r.top) / r.height * 100)).toFixed(1) + '%');
      glint.classList.add('on');
    });
    hero.addEventListener('pointerleave', () => glint.classList.remove('on'));
  }

  /* ── Услуги: плавный аккордеон, открыта одна услуга ───── */
  const svcs = $$('.svc');
  function setOpen(d, open, instant) {
    const body = d.querySelector('.svc-body');
    if (d._anim) { d._anim.onfinish = null; d._anim.cancel(); d._anim = null; }
    const wasClosing = d.classList.contains('closing');
    d.classList.remove('closing');
    if (d.open === open && !wasClosing) return;
    if (instant || reduce || !body.animate) { d.open = open; return; }
    if (open) {
      d.open = true;
      const h = body.offsetHeight;
      d._anim = body.animate([{ height: '0px', paddingBottom: '0px', opacity: 0 }, { height: h + 'px', paddingBottom: '36px', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,.7,.2,1)' });
      d._anim.onfinish = () => { d._anim = null; };
    } else {
      const h = body.offsetHeight;
      d.classList.add('closing');
      d._anim = body.animate([{ height: h + 'px', paddingBottom: '36px', opacity: 1 }, { height: '0px', paddingBottom: '0px', opacity: 0 }], { duration: 220, easing: 'ease-in' });
      d._anim.onfinish = () => { d.open = false; d.classList.remove('closing'); d._anim = null; };
    }
  }
  svcs.forEach((d) => {
    d.querySelector('summary').addEventListener('click', (e) => {
      e.preventDefault();
      const willOpen = !d.open || d.classList.contains('closing');
      const sum = d.querySelector('summary');
      const top0 = sum.getBoundingClientRect().top;
      if (willOpen) svcs.forEach((o) => { if (o !== d && o.open) setOpen(o, false); });
      setOpen(d, willOpen);
      // Держим заголовок нажатой услуги на месте, пока соседние блоки сворачиваются
      const want = Math.max(top0, 76);
      const t0 = performance.now();
      d._pin = t0;
      (function hold(now) {
        if (d._pin !== t0) return;
        const diff = sum.getBoundingClientRect().top - want;
        if (Math.abs(diff) > 0.5) window.scrollTo({ top: window.scrollY + diff, behavior: 'instant' });
        if (now - t0 < 450) requestAnimationFrame(hold);
      })(t0);
    });
  });

  /* ── «Что беспокоит»: открывает подходящую услугу ─────── */
  const service = $('f-service');
  const syms = $$('.sym');
  syms.forEach((b) => b.addEventListener('click', () => {
    syms.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const d = $(b.dataset.svc);
    svcs.forEach((o) => { if (o !== d && o.open) setOpen(o, false, true); });
    setOpen(d, true, true);
    service.value = b.dataset.book; update();
    d.classList.remove('hit'); void d.offsetWidth; d.classList.add('hit');
    (b.dataset.sub ? $(b.dataset.sub) : d).scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  }));

  /* ── Примерка: цвет кузова и тонировка «хамелеон» на фото посетителя ── */
  // Фото обрабатывается только в браузере посетителя и никуда не отправляется.
  const tryChoice = { body: '', glass: '', touched: false };
  (function tryOn() {
    const root = $('try'); if (!root) return;
    const MAX_SIDE = 1000;

    // Цвет: sRGB ↔ Lab (D65)
    const LIN = new Float32Array(256);
    for (let i = 0; i < 256; i++) { const c = i / 255; LIN[i] = c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }
    const fLab = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116);
    const fInv = (t) => (t > 0.206897 ? t * t * t : (t - 16 / 116) / 7.787);
    const toGamma = (c) => { c = c <= 0.0031308 ? 12.92 * c : 1.055 * Math.pow(c, 1 / 2.4) - 0.055; return c < 0 ? 0 : c > 1 ? 255 : c * 255; };
    function rgb2lab(r, g, b, out, o) {
      const R = LIN[r], G = LIN[g], B = LIN[b];
      const x = fLab((R * 0.4124 + G * 0.3576 + B * 0.1805) / 0.95047);
      const y = fLab(R * 0.2126 + G * 0.7152 + B * 0.0722);
      const z = fLab((R * 0.0193 + G * 0.1192 + B * 0.9505) / 1.08883);
      out[o] = 116 * y - 16; out[o + 1] = 500 * (x - y); out[o + 2] = 200 * (y - z);
    }
    function lab2rgb(L, a, b, out, o) {
      const y = (L + 16) / 116, x = a / 500 + y, z = y - b / 200;
      const X = fInv(x) * 0.95047, Y = fInv(y), Z = fInv(z) * 1.08883;
      out[o] = toGamma(X * 3.2406 - Y * 1.5372 - Z * 0.4986);
      out[o + 1] = toGamma(-X * 0.9689 + Y * 1.8758 + Z * 0.0415);
      out[o + 2] = toGamma(X * 0.0557 - Y * 0.2040 + Z * 1.0570);
    }
    const hex2rgb = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];

    // Пример: условный автомобиль спереди, чтобы примерка работала сразу
    const PAINT = 'url(#pt)';
    const BODY = `<path d="M200 640 L204 480 Q208 420 262 402 L380 372 L820 372 L938 402 Q992 420 996 480 L1000 640 Q1000 668 972 668 L228 668 Q200 668 200 640 Z" fill="F"/>
      <path d="M318 372 L418 220 Q428 200 455 196 L745 196 Q772 200 782 220 L882 372 Z" fill="F"/>
      <path d="M318 372 L262 352 Q246 350 248 366 L256 388 L318 392 Z M882 372 L938 352 Q954 350 952 366 L944 388 L882 392 Z" fill="F"/>`;
    const GLASS = '<path d="M352 366 L436 228 Q444 214 462 212 L738 212 Q756 214 764 228 L848 366 Z" fill="F"/>';
    const PARTS = `<rect x="455" y="470" width="290" height="70" rx="14" fill="F"/>
      <path d="M236 452 Q300 440 410 446 L420 470 Q330 488 244 492 Z M964 452 Q900 440 790 446 L780 470 Q870 488 956 492 Z" fill="F"/>
      <path d="M330 580 L870 580 L840 630 L360 630 Z" fill="F"/>
      <rect x="540" y="548" width="120" height="28" rx="4" fill="F"/>
      <rect x="262" y="590" width="70" height="14" rx="7" fill="F"/><rect x="868" y="590" width="70" height="14" rx="7" fill="F"/>`;
    const f = (s, c) => s.replace(/fill="F"/g, 'fill="' + c + '"');
    const svgWrap = (inner) => '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 800" width="1200" height="800">' + inner + '</svg>';
    const SAMPLE = svgWrap(`<defs>
        <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#22272d"/><stop offset=".72" stop-color="#16191d"/><stop offset="1" stop-color="#0f1114"/></linearGradient>
        <linearGradient id="pt" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b3bec9"/><stop offset=".3" stop-color="#8996a3"/><stop offset=".65" stop-color="#606b77"/><stop offset="1" stop-color="#3e4650"/></linearGradient>
        <linearGradient id="gl" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a4452"/><stop offset="1" stop-color="#11161b"/></linearGradient>
        <radialGradient id="fl" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#000" stop-opacity=".7"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="1200" height="800" fill="url(#bg)"/>
      <rect y="660" width="1200" height="140" fill="#121417"/>
      <ellipse cx="600" cy="700" rx="560" ry="46" fill="url(#fl)"/>
      <rect x="232" y="560" width="96" height="140" rx="18" fill="#0b0c0e"/><rect x="872" y="560" width="96" height="140" rx="18" fill="#0b0c0e"/>
      ${f(BODY, PAINT)}
      <path d="M430 384 Q600 402 770 384 M290 424 Q600 456 910 424" fill="none" stroke="#fff" stroke-opacity=".22" stroke-width="3"/>
      ${f(GLASS, 'url(#gl)')}
      <path d="M476 220 L566 220 L470 360 L392 360 Z" fill="#fff" opacity=".09"/>
      ${f(PARTS, '#121417')}
      <path d="M236 452 Q300 440 410 446 L420 470 Q330 488 244 492 Z M964 452 Q900 440 790 446 L780 470 Q870 488 956 492 Z" fill="#dfe6ee"/>
      <path d="M252 462 L404 456 M948 462 L796 456" stroke="#fff" stroke-width="5" stroke-linecap="round"/>
      <path d="M470 492 H730 M470 508 H730 M470 524 H730" stroke="#2a2f35" stroke-width="4"/>
      <rect x="540" y="548" width="120" height="28" rx="4" fill="#d6dade"/>
      <rect x="262" y="590" width="70" height="14" rx="7" fill="#cfd6dc"/><rect x="868" y="590" width="70" height="14" rx="7" fill="#cfd6dc"/>`);
    const SAMPLE_BODY = svgWrap('<rect width="1200" height="800" fill="#000"/>' + f(BODY, '#fff') + f(GLASS, '#000') + f(PARTS, '#000'));
    const SAMPLE_GLASS = svgWrap('<rect width="1200" height="800" fill="#000"/>' + f(GLASS, '#fff'));

    function loadImg(src) {
      return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; });
    }
    const svgSrc = (s) => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s);

    // Плёнки для кузова и хамелеоны для лобового стекла
    // Каталог цветов полиуретановой плёнки: название, отделка, цвет. Оттенки приближены к реальным образцам.
    const FIN = { gloss: 'глянец', satin: 'сатин', matte: 'матовый', metal: 'металлик' };
    const FIN_TABS = [['all', 'Все'], ['gloss', 'Глянец'], ['satin', 'Сатин'], ['matte', 'Матовые'], ['metal', 'Металлик']];
    const BODY_COLORS = [
      ['Белый глянец', 'gloss', '#F1F1EE'], ['Мел', 'gloss', '#D3D0C8'], ['Серый цемент', 'gloss', '#9C9D99'], ['Серый нардо', 'gloss', '#8C9094'],
      ['Серебро', 'gloss', '#B8BCC0'], ['Пиано блэк', 'gloss', '#0D0E10'], ['Синий Майами', 'gloss', '#1F9AD3'], ['Небесный', 'gloss', '#8FC3E3'],
      ['Ультрамарин', 'gloss', '#1F40A3'], ['Индиго', 'gloss', '#23305B'], ['Бирюза', 'gloss', '#1B9A97'], ['Британский зелёный', 'gloss', '#1E3B2B'],
      ['Изумруд', 'gloss', '#0F6A4D'], ['Лайм', 'gloss', '#9CC43C'], ['Жёлтый', 'gloss', '#F1C000'], ['Оранжевый', 'gloss', '#EE631C'],
      ['Красный', 'gloss', '#BF161F'], ['Вишня', 'gloss', '#6C0F1C'], ['Розовый', 'gloss', '#E26FA0'], ['Фиолетовый', 'gloss', '#4A2A79'],
      ['Сатин белый', 'satin', '#E8E6E0'], ['Сатин шампань', 'satin', '#C8B699'], ['Сатин серебро', 'satin', '#ADB1B4'], ['Сатин нардо', 'satin', '#888B8E'],
      ['Сатин графит', 'satin', '#43474C'], ['Сатин чёрный', 'satin', '#19191B'], ['Сатин синий', 'satin', '#23407D'], ['Сатин лаванда', 'satin', '#9D8EB7'],
      ['Сатин хаки', 'satin', '#5D6147'], ['Сатин бургунди', 'satin', '#5A1520'], ['Сатин бронза', 'satin', '#7A5A3A'], ['Сатин мокко', 'satin', '#5B463A'],
      ['Тотал блэк', 'matte', '#131416'], ['Матовый графит', 'matte', '#393C40'], ['Матовый серый', 'matte', '#6F7377'], ['Матовый белый', 'matte', '#E2E1DC'],
      ['Бургунди', 'matte', '#5A1A24'], ['Брауни', 'matte', '#4A3428'], ['Капучино', 'matte', '#8A6F58'], ['Песочный', 'matte', '#B29B77'],
      ['Хаки милитари', 'matte', '#4E5140'], ['Олива', 'matte', '#5B5D3D'], ['Тёмно-зелёный', 'matte', '#223227'], ['Петроль', 'matte', '#1F4A54'],
      ['Матовый синий', 'matte', '#1F3357'], ['Матовый красный', 'matte', '#8D1E22'], ['Терракота', 'matte', '#A4512F'], ['Матовый оранжевый', 'matte', '#C8571D'],
      ['Серебристый', 'metal', '#A6ACB2'], ['Тёмное серебро', 'metal', '#6B7178'], ['Антрацит', 'metal', '#32363B'], ['Синий металлик', 'metal', '#20438E'],
      ['Голубой металлик', 'metal', '#5A8EC1'], ['Зелёный металлик', 'metal', '#1D5D45'], ['Красный металлик', 'metal', '#891218'], ['Медь', 'metal', '#A1572E'],
      ['Бронза', 'metal', '#8B6944'], ['Шампань металлик', 'metal', '#BEA784'], ['Фиолетовый металлик', 'metal', '#492A6D'], ['Золото', 'metal', '#AE8B4E']
    ];
    const QUICK = ['Тотал блэк', 'Серый нардо', 'Сатин белый', 'Бургунди', 'Брауни', 'Синий Майами', 'Хаки милитари', 'Сатин бронза'].map((n) => BODY_COLORS.findIndex((c) => c[0] === n));
    // Хамелеон: три оттенка, которые плёнка показывает под разными углами
    const CHAMELEON = [
      ['Красный', '#E5303F', '#F2A03A', '#B43BD9'], ['Зелёный', '#2BD47F', '#20B5E8', '#E8D34A'], ['Синий', '#2B57FF', '#7B4DFF', '#2BC6E8'],
      ['Оранжевый', '#FF7A22', '#FF3D6E', '#F2D04A'], ['Фиолетовый', '#9A3DFF', '#FF4FC8', '#3D7BFF'], ['Голубой', '#36D2FF', '#3DF2A8', '#8A6BFF']
    ];
    // Образец цвета как кусочек плёнки
    function chip(hex, fin) {
      const c = hex2rgb(hex), sh = (k) => 'rgb(' + c.map((x) => Math.round(k > 0 ? x + (255 - x) * k : x * (1 + k))).join(',') + ')';
      if (fin === 'matte') return 'linear-gradient(160deg, ' + sh(0.05) + ', ' + hex + ' 55%, ' + sh(-0.08) + ')';
      if (fin === 'satin') return 'radial-gradient(120% 90% at 30% 15%, ' + sh(0.18) + ', ' + hex + ' 55%, ' + sh(-0.18) + ')';
      const base = 'radial-gradient(90% 60% at 30% 12%, rgba(255,255,255,.55), rgba(255,255,255,0) 60%), linear-gradient(160deg, ' + sh(0.22) + ', ' + hex + ' 45%, ' + sh(-0.35) + ')';
      return fin === 'metal' ? NOISE + ', ' + base : base;
    }
    const NOISE = 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%2760%27 height=%2760%27%3E%3Cfilter id=%27n%27%3E%3CfeTurbulence type=%27fractalNoise%27 baseFrequency=%271.6%27 numOctaves=%272%27/%3E%3CfeColorMatrix values=%270 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 .55 0%27/%3E%3C/filter%3E%3Crect width=%2760%27 height=%2760%27 filter=%27url(%23n)%27/%3E%3C/svg%3E")';

    function makeViewer(kind) {
      const card = root.querySelector('[data-try="' + kind + '"]');
      const cmp = card.querySelector('.cmp');
      const cvB = cmp.querySelector('canvas.b'), cvA = cmp.querySelector('canvas.a');
      const ctxB = cvB.getContext('2d'), ctxA = cvA.getContext('2d');
      const hint = card.querySelector('.try-hint');
      const range = cmp.querySelector('input[type=range]');
      const grip = cmp.querySelector('.grip');
      const v = { kind, card, cmp, cvB, cvA, ctxB, ctxA, hint, W: 0, H: 0, src: null, lab: null, mask: null, sample: true, choice: 0, seeds: [], pts: [], tol: 22, busy: 0 };

      // Разделитель
      v.setPos = (p) => { p = Math.max(0, Math.min(100, p)); cmp.style.setProperty('--pos', p + '%'); range.value = String(Math.round(p)); };
      range.addEventListener('input', () => v.setPos(Number(range.value)));
      let drag = false;
      const fromX = (e) => { const r = cmp.getBoundingClientRect(); v.setPos((e.clientX - r.left) / r.width * 100); };
      grip.addEventListener('pointerdown', (e) => { drag = true; try { grip.setPointerCapture(e.pointerId); } catch (err) {} fromX(e); e.preventDefault(); });
      grip.addEventListener('pointermove', (e) => { if (drag) fromX(e); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach((t) => grip.addEventListener(t, () => { drag = false; }));
      // Нажатие по фото: выделить кузов или отметить угол стекла
      cmp.addEventListener('click', (e) => {
        if (e.target === grip || grip.contains(e.target) || v.sample || !v.W) return;
        const r = cvB.getBoundingClientRect();
        const x = Math.round((e.clientX - r.left) / r.width * v.W), y = Math.round((e.clientY - r.top) / r.height * v.H);
        if (x < 0 || y < 0 || x >= v.W || y >= v.H) return;
        tryChoice.touched = true;
        if (kind === 'body') { v.seeds.push([x, y]); buildBodyMask(v); render(v); }
        else {
          if (v.pts.length >= 4) v.pts = [];
          v.pts.push([x, y]);
          if (v.pts.length === 4) buildGlassMask(v);
          render(v);
        }
        updateHint(v);
      });
      return v;
    }

    function setImage(v, img, isSample) {
      const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth || img.width, img.naturalHeight || img.height));
      const W = Math.max(1, Math.round((img.naturalWidth || img.width) * k)), H = Math.max(1, Math.round((img.naturalHeight || img.height) * k));
      v.W = W; v.H = H; v.sample = isSample; v.seeds = []; v.pts = [];
      [v.cvB, v.cvA].forEach((c) => { c.width = W; c.height = H; });
      v.cmp.style.aspectRatio = W + ' / ' + H;
      v.ctxB.drawImage(img, 0, 0, W, H);
      v.src = v.ctxB.getImageData(0, 0, W, H);
      const d = v.src.data, N = W * H;
      v.lab = new Float32Array(N * 3);
      for (let i = 0; i < N; i++) rgb2lab(d[i * 4], d[i * 4 + 1], d[i * 4 + 2], v.lab, i * 3);
      v.mask = new Float32Array(N);
      v.card.classList.toggle('is-user', !isSample);
    }
    function maskFromImage(v, img) {
      const c = document.createElement('canvas'); c.width = v.W; c.height = v.H;
      const x = c.getContext('2d'); x.drawImage(img, 0, 0, v.W, v.H);
      const d = x.getImageData(0, 0, v.W, v.H).data;
      for (let i = 0; i < v.mask.length; i++) v.mask[i] = d[i * 4] / 255;
    }

    // Выделение кузова: заливка от точки нажатия по похожему цвету
    function buildBodyMask(v) {
      const W = v.W, H = v.H, N = W * H, lab = v.lab, tol = v.tol;
      const sel = new Uint8Array(N);
      v.seeds.forEach(([sx, sy]) => {
        let L = 0, A = 0, B = 0, n = 0;
        for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
          const x = sx + dx, y = sy + dy; if (x < 0 || y < 0 || x >= W || y >= H) continue;
          const o = (y * W + x) * 3; L += lab[o]; A += lab[o + 1]; B += lab[o + 2]; n++;
        }
        L /= n; A /= n; B /= n;
        const q = new Int32Array(N); let h = 0, t = 0;
        const s0 = sy * W + sx; if (sel[s0]) return;
        sel[s0] = 1; q[t++] = s0;
        while (h < t) {
          const p = q[h++], px = p % W, py = (p - px) / W, po = p * 3;
          for (let k = 0; k < 4; k++) {
            const nx = px + (k === 0 ? 1 : k === 1 ? -1 : 0), ny = py + (k === 2 ? 1 : k === 3 ? -1 : 0);
            if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
            const np = ny * W + nx; if (sel[np]) continue;
            const o = np * 3;
            const dL = lab[o] - L, dA = lab[o + 1] - A, dB = lab[o + 2] - B;
            if (Math.sqrt(dL * dL * 0.2 + dA * dA + dB * dB) > tol) continue;
            const sL = lab[o] - lab[po], sA = lab[o + 1] - lab[po + 1], sB = lab[o + 2] - lab[po + 2];
            if (sL * sL + sA * sA + sB * sB > 64) continue;
            sel[np] = 1; q[t++] = np;
          }
        }
      });
      // Мягкий край
      const m = v.mask, tmp = new Float32Array(N);
      for (let i = 0; i < N; i++) m[i] = sel[i];
      for (let pass = 0; pass < 2; pass++) {
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, c = 0; for (let k = -1; k <= 1; k++) { const xx = x + k; if (xx >= 0 && xx < W) { s += m[y * W + xx]; c++; } } tmp[y * W + x] = s / c; }
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let s = 0, c = 0; for (let k = -1; k <= 1; k++) { const yy = y + k; if (yy >= 0 && yy < H) { s += tmp[yy * W + x]; c++; } } m[y * W + x] = s / c; }
      }
    }

    // Лобовое стекло: многоугольник по четырём отмеченным углам
    function buildGlassMask(v) {
      const c = document.createElement('canvas'); c.width = v.W; c.height = v.H;
      const x = c.getContext('2d');
      const cx = v.pts.reduce((s, p) => s + p[0], 0) / 4, cy = v.pts.reduce((s, p) => s + p[1], 0) / 4;
      const pts = v.pts.slice().sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx));
      try { x.filter = 'blur(1.5px)'; } catch (e) {}
      x.fillStyle = '#fff'; x.beginPath(); pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1]))); x.closePath(); x.fill();
      const d = x.getImageData(0, 0, v.W, v.H).data;
      for (let i = 0; i < v.mask.length; i++) v.mask[i] = d[i * 4] / 255;
    }

    function render(v) {
      if (!v.W) return;
      const N = v.W * v.H, s = v.src.data, out = new ImageData(new Uint8ClampedArray(s), v.W, v.H), o = out.data, m = v.mask, lab = v.lab;
      const rgb = [0, 0, 0];
      if (v.kind === 'body') {
        const [, fin, hex] = BODY_COLORS[v.choice], t = [0, 0, 0], c = hex2rgb(hex);
        rgb2lab(c[0], c[1], c[2], t, 0);
        // Отделка: контраст светотени, блики и зерно
        const P = { gloss: [0.9, 1, 0], satin: [0.6, 0.45, 0], matte: [0.38, 0, 0], metal: [0.95, 1.15, 3.2] }[fin];
        let sw = 0, sL = 0;
        for (let i = 0; i < N; i++) if (m[i] > 0.5) { sw += 1; sL += lab[i * 3]; }
        const Lref = sw ? sL / sw : 50;
        for (let i = 0; i < N; i++) {
          const w = m[i]; if (w < 0.01) continue;
          const d = lab[i * 3] - Lref;
          let L = t[0] + d * P[0];
          if (d > 12) L += (d - 12) * (P[1] - P[0]) * 0.8;
          if (P[2]) L += (((i * 2654435761) >>> 0) % 1000 / 1000 - 0.5) * P[2];
          L = L < 0 ? 0 : L > 100 ? 100 : L;
          const fade = fin === 'gloss' || fin === 'metal' ? Math.max(0, Math.min(1, (L - 88) / 12)) : 0;
          lab2rgb(L, t[1] * (1 - fade), t[2] * (1 - fade), rgb, 0);
          const j = i * 4;
          o[j] = s[j] + (rgb[0] - s[j]) * w; o[j + 1] = s[j + 1] + (rgb[1] - s[j + 1]) * w; o[j + 2] = s[j + 2] + (rgb[2] - s[j + 2]) * w;
        }
      } else {
        const ch = CHAMELEON[v.choice], C = [ch[1], ch[2], ch[3]].map((h) => hex2rgb(h).map((x) => x / 255));
        let x0 = v.W, y0 = v.H, x1 = 0, y1 = 0, any = false;
        for (let i = 0; i < N; i++) if (m[i] > 0.05) { const x = i % v.W, y = (i - x) / v.W; any = true; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
        if (any) {
          const dx = Math.max(1, x1 - x0), dy = Math.max(1, y1 - y0);
          // Край стекла: размытая маска даёт расстояние до кромки
          const W = v.W, H = v.H, R = Math.max(2, Math.round(Math.min(dx, dy) / 14));
          const bl = new Float32Array(N), tmp = new Float32Array(N);
          for (let y = 0; y < H; y++) { let acc = 0; for (let x = -R; x < W + R; x++) { const xa = x + R, xr = x - R - 1; if (xa < W && xa >= 0) acc += m[y * W + xa]; if (xr >= 0 && xr < W) acc -= m[y * W + xr]; if (x >= 0 && x < W) tmp[y * W + x] = acc / (2 * R + 1); } }
          for (let x = 0; x < W; x++) { let acc = 0; for (let y = -R; y < H + R; y++) { const ya = y + R, yr = y - R - 1; if (ya < H && ya >= 0) acc += tmp[ya * W + x]; if (yr >= 0 && yr < H) acc -= tmp[yr * W + x]; if (y >= 0 && y < H) bl[y * W + x] = acc / (2 * R + 1); } }
          const mix3 = (u, k) => (u < 0.5 ? C[0][k] + (C[1][k] - C[0][k]) * (u * 2) : C[1][k] + (C[2][k] - C[1][k]) * (u * 2 - 1));
          const fx = x0 - dx * 0.35, fy = y0 - dy * 0.9, fd = Math.hypot(dx * 1.35, dy * 1.9);
          for (let i = 0; i < N; i++) {
            const w = m[i]; if (w < 0.01) continue;
            const x = i % W, y = (i - x) / W, j = i * 4;
            // Угол обзора: оттенок плавно меняется по стеклу, как у настоящего хамелеона
            let u = Math.hypot(x - fx, y - fy) / fd; u = u - Math.floor(u); u = 0.5 - 0.5 * Math.cos(u * Math.PI * 2 * 0.999);
            const vy = (y - y0) / dy, vx = (x - x0) / dx;
            const fres = 0.55 + 0.45 * (1 - vy);
            const streak = Math.exp(-Math.pow((vx * 0.8 + vy * 0.6 - 0.42) / 0.07, 2)) * 0.5 + Math.exp(-Math.pow((vx * 0.8 + vy * 0.6 - 0.55) / 0.03, 2)) * 0.25;
            const edge = Math.max(0, Math.min(1, (w - bl[i]) * 3.2));
            const r = s[j] / 255, g = s[j + 1] / 255, b = s[j + 2] / 255;
            const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
            const grain = ((((i * 2654435761) >>> 0) % 1000) / 1000 - 0.5) * 0.012;
            for (let k = 0; k < 3; k++) {
              const tint = mix3(u, k), orig = s[j + k] / 255;
              const trans = orig * (0.55 + 0.45 * tint);
              const refl = tint * (0.16 + 0.55 * lum) * fres + streak * (0.55 + 0.45 * tint);
              let px = trans * 0.7 + refl + grain;
              px = px * (1 - edge * 0.55);
              o[j + k] = Math.max(0, Math.min(255, (orig + (px - orig) * w) * 255));
            }
          }
        }
      }
      v.ctxA.putImageData(out, 0, 0);
      if (v.kind === 'glass' && !v.sample && v.pts.length && v.pts.length < 4) {
        const ctx = v.ctxA, rr = Math.max(4, Math.round(v.W / 140));
        v.pts.forEach((p, i) => {
          ctx.beginPath(); ctx.arc(p[0], p[1], rr, 0, Math.PI * 2);
          ctx.fillStyle = '#C4834A'; ctx.fill(); ctx.lineWidth = Math.max(1, rr / 3); ctx.strokeStyle = '#111316'; ctx.stroke();
        });
      }
    }

    function updateHint(v) {
      let t;
      if (v.sample) t = v.kind === 'body' ? 'Это пример. Загрузите фото своего авто, лучше сбоку или спереди при дневном свете.' : 'Это пример. Загрузите фото своего авто спереди, чтобы примерить тонировку.';
      else if (v.kind === 'body') t = v.seeds.length ? 'Готово. Если часть кузова осталась старого цвета, нажмите на неё тоже.' : 'Нажмите на кузов на фото, чтобы выделить его.';
      else t = v.pts.length === 4 ? 'Готово. Выберите цвет хамелеона ниже.' : 'Отметьте 4 угла лобового стекла: ' + v.pts.length + ' из 4.';
      v.hint.textContent = t;
    }

    const label = (i) => BODY_COLORS[i][0] + ' · ' + FIN[BODY_COLORS[i][1]];
    function pickBody(i) {
      body.choice = i; tryChoice.touched = true;
      body.card.querySelector('.sw-name').textContent = label(i);
      body.card.querySelectorAll('.swatches .sw[data-i]').forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.i) === i)));
      $$('#cat-grid .tile').forEach((x) => x.setAttribute('aria-pressed', String(Number(x.dataset.i) === i)));
      render(body); syncChoice();
    }
    function bodyPalette() {
      const box = body.card.querySelector('.swatches');
      QUICK.forEach((i) => {
        const c = BODY_COLORS[i], b = document.createElement('button');
        b.type = 'button'; b.className = 'sw'; b.dataset.i = String(i); b.title = label(i);
        b.setAttribute('aria-label', label(i)); b.setAttribute('aria-pressed', String(i === body.choice));
        b.style.background = chip(c[2], c[1]);
        b.addEventListener('click', () => pickBody(i));
        box.appendChild(b);
      });
      const more = document.createElement('button');
      more.type = 'button'; more.className = 'more'; more.id = 'cat-open';
      more.textContent = 'Все цвета · ' + BODY_COLORS.length;
      box.appendChild(more);
      body.card.querySelector('.sw-name').textContent = label(body.choice);
      // Каталог
      const dlg = $('cat'), grid = $('cat-grid'), tabs = $('cat-tabs');
      let filter = 'all', opener = null;
      FIN_TABS.forEach(([k, n]) => {
        const t = document.createElement('button');
        t.type = 'button'; t.className = 'chip'; t.textContent = n; t.dataset.f = k; t.setAttribute('aria-pressed', String(k === filter));
        t.addEventListener('click', () => { filter = k; $$('#cat-tabs .chip').forEach((x) => x.setAttribute('aria-pressed', String(x === t))); fill(); });
        tabs.appendChild(t);
      });
      function fill() {
        grid.textContent = '';
        BODY_COLORS.forEach((c, i) => {
          if (filter !== 'all' && c[1] !== filter) return;
          const b = document.createElement('button');
          b.type = 'button'; b.className = 'tile'; b.dataset.i = String(i); b.setAttribute('aria-pressed', String(i === body.choice));
          const sw = document.createElement('span'); sw.className = 'tile-sw'; sw.style.background = chip(c[2], c[1]);
          const nm = document.createElement('span'); nm.className = 'tile-n'; nm.textContent = c[0];
          const fn = document.createElement('span'); fn.className = 'tile-f'; fn.textContent = FIN[c[1]];
          b.appendChild(sw); b.appendChild(nm); b.appendChild(fn);
          b.addEventListener('click', () => { pickBody(i); close(); });
          grid.appendChild(b);
        });
      }
      function open() { opener = document.activeElement; fill(); dlg.hidden = false; document.body.style.overflow = 'hidden'; $('cat-close').focus(); }
      function close() { dlg.hidden = true; document.body.style.overflow = ''; if (opener && opener.focus) opener.focus(); }
      more.addEventListener('click', open);
      $('cat-close').addEventListener('click', close);
      dlg.addEventListener('click', (e) => { if (e.target === dlg) close(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dlg.hidden) close(); });
    }
    function glassPalette() {
      const v = glass, box = v.card.querySelector('.swatches');
      CHAMELEON.forEach((c, i) => {
        const b = document.createElement('button');
        b.type = 'button'; b.className = 'sw'; b.title = 'Хамелеон ' + c[0].toLowerCase();
        b.setAttribute('aria-label', 'Хамелеон ' + c[0].toLowerCase()); b.setAttribute('aria-pressed', String(i === v.choice));
        b.style.background = 'radial-gradient(70% 50% at 30% 20%, rgba(255,255,255,.45), rgba(255,255,255,0) 60%), conic-gradient(from 200deg, ' + c[1] + ', ' + c[2] + ', ' + c[3] + ', ' + c[1] + ')';
        b.addEventListener('click', () => {
          v.choice = i; tryChoice.touched = true;
          box.querySelectorAll('.sw').forEach((x, k) => x.setAttribute('aria-pressed', String(k === i)));
          v.card.querySelector('.sw-name').textContent = c[0];
          render(v); syncChoice();
        });
        box.appendChild(b);
      });
      v.card.querySelector('.sw-name').textContent = CHAMELEON[v.choice][0];
    }
    function syncChoice() {
      tryChoice.body = label(body.choice);
      tryChoice.glass = CHAMELEON[glass.choice][0];
    }

    const body = makeViewer('body'), glass = makeViewer('glass');
    body.choice = BODY_COLORS.findIndex((c) => c[0] === 'Бургунди'); glass.choice = 2;
    bodyPalette(); glassPalette(); syncChoice();

    async function loadSample(v) {
      const [img, mk] = await Promise.all([loadImg(svgSrc(SAMPLE)), loadImg(svgSrc(v.kind === 'body' ? SAMPLE_BODY : SAMPLE_GLASS))]);
      setImage(v, img, true); maskFromImage(v, mk); render(v); updateHint(v); v.setPos(50);
    }
    async function loadUser(v, file) {
      if (!file || !/^image\//.test(file.type)) { v.hint.textContent = 'Нужен файл с фотографией: JPG, PNG или HEIC, который открывается в браузере.'; return; }
      const url = URL.createObjectURL(file);
      try {
        const img = await loadImg(url);
        setImage(v, img, false); render(v); updateHint(v); v.setPos(50);
        return img;
      } catch (e) {
        v.hint.textContent = 'Не получилось открыть это фото. Попробуйте другой снимок в формате JPG или PNG.';
      } finally { setTimeout(() => URL.revokeObjectURL(url), 1000); }
    }
    [body, glass].forEach((v) => {
      const input = v.card.querySelector('input[type=file]');
      input.addEventListener('change', async () => {
        const file = input.files && input.files[0]; if (!file) return;
        tryChoice.touched = true;
        const img = await loadUser(v, file);
        const other = v === body ? glass : body;
        // Второе окно тоже получает фото, если в нём ещё пример
        if (img && other.sample) { setImage(other, img, false); render(other); updateHint(other); other.setPos(50); }
        input.value = '';
      });
      const reset = v.card.querySelector('[data-reset]');
      reset.addEventListener('click', () => {
        if (v.sample) return;
        if (v.kind === 'body') { v.seeds = []; v.mask.fill(0); } else { v.pts = []; v.mask.fill(0); }
        render(v); updateHint(v);
      });
      const sample = v.card.querySelector('[data-sample]');
      sample.addEventListener('click', () => loadSample(v));
    });
    const tol = $('try-tol');
    if (tol) tol.addEventListener('input', () => { body.tol = Number(tol.value); if (!body.sample && body.seeds.length) { buildBodyMask(body); render(body); } });

    loadSample(body); loadSample(glass);

    $('try-cta').addEventListener('click', () => {
      const s = $('f-service');
      s.value = 'Тонировка и оклейка';
      s.dispatchEvent(new Event('change', { bubbles: true }));
    });
  })();

  /* ── Заявка ───────────────────────────────────────────── */
  const form = $('bookForm');
  const tg = $('sendTg'), wa = $('sendWa'), mx = $('sendMax'), note = $('formNote');
  const name = $('f-name'), phone = $('f-phone');
  const consent = $('f-consent');
  const NOTE_IDLE = note.textContent;
  const val = (id) => $(id).value.trim();
  const phoneDigits = () => { const d = phone.value.replace(/\D/g, ''); return /^[78]/.test(d) ? d.slice(1) : d; };

  // Маска телефона: +7 (900) 123-45-67
  function formatPhone(d) {
    d = d.slice(0, 10);
    let out = '+7';
    if (d.length) out += ' (' + d.slice(0, 3);
    if (d.length > 3) out += ') ' + d.slice(3, 6);
    if (d.length > 6) out += '-' + d.slice(6, 8);
    if (d.length > 8) out += '-' + d.slice(8, 10);
    return out;
  }
  phone.addEventListener('input', (e) => {
    const d = phoneDigits();
    const deleting = e.inputType && e.inputType.indexOf('delete') === 0;
    phone.value = d.length ? formatPhone(d) : (deleting || !phone.value ? '' : '+7 ');
  });
  phone.addEventListener('blur', () => { if (!phoneDigits().length) phone.value = ''; });

  function message() {
    const lines = ['Здравствуйте! Хочу записаться в BULWAR.', 'Услуга: ' + val('f-service')];
    if (val('f-car')) lines.push('Автомобиль: ' + val('f-car'));
    if (tryChoice.touched && val('f-service') === 'Тонировка и оклейка') lines.push('Примерка на сайте: плёнка «' + tryChoice.body + '», лобовое стекло «хамелеон ' + tryChoice.glass.toLowerCase() + '»');
    lines.push('Имя: ' + val('f-name'), 'Телефон: ' + phone.value);
    return lines.join('\n');
  }
  function valid(mark) {
    const badName = !name.value.trim(), badPhone = phoneDigits().length !== 10, badConsent = !consent.checked;
    if (mark) {
      name.setAttribute('aria-invalid', String(badName));
      phone.setAttribute('aria-invalid', String(badPhone));
      consent.setAttribute('aria-invalid', String(badConsent));
    }
    return !badName && !badPhone && !badConsent;
  }
  function say(text, isErr) { note.textContent = text; note.classList.toggle('err', !!isErr); }
  function update() {
    const text = encodeURIComponent(message());
    if (links.tg) tg.href = links.tg + '?text=' + text;
    if (links.wa) wa.href = links.wa + '?text=' + text;
    mx.href = links.max || home.max;
  }
  function copyText(text) {
    try {
      return navigator.clipboard.writeText(text).then(() => true, () => false);
    } catch (e) { return Promise.resolve(false); }
  }
  // Кнопки отправки: показываем только настроенные мессенджеры, первая — основная
  const senders = [{ el: tg, key: 'tg' }, { el: wa, key: 'wa' }, { el: mx, key: 'max', paste: true }];
  const shown = senders.filter((s) => { s.el.hidden = !demo && !links[s.key] && !(s.key === 'max' && maxByPhone); return !s.el.hidden; });
  shown.forEach((s, i) => {
    s.el.classList.toggle('btn-primary', i === 0); s.el.classList.toggle('btn-ghost', i !== 0);
    s.el.classList.toggle('btn-wide', shown.length % 2 === 1 && i === shown.length - 1);
  });
  senders.forEach((s) => s.el.addEventListener('click', (e) => {
    if (!valid(true)) {
      e.preventDefault();
      say(!consent.checked ? 'Подтвердите согласие на обработку персональных данных и укажите имя и телефон.' : 'Укажите имя и телефон из 10 цифр, чтобы мы могли с вами связаться.', true);
      (name.value.trim() ? phone : name).focus();
      return;
    }
    update();
    if (demo) {
      e.preventDefault();
      copyText(message()).then((ok) => say('Контакты студии ещё не указаны, поэтому чат не открылся.' + (ok ? ' Текст заявки скопирован.' : '')));
      return;
    }
    if (s.paste) {
      // MAX не открывает чат с готовым текстом: копируем заявку и открываем профиль студии
      copyText(message()).then((ok) => {
        const where = maxByPhone ? 'Найдите нас в MAX по номеру ' + maxByPhone + ' и вставьте текст в чат.' : 'Вставьте его в чат MAX и отправьте.';
        say(ok ? 'Текст заявки скопирован. ' + where : 'Откройте MAX и напишите нам. ' + where.replace(' и вставьте текст в чат', '').replace('Вставьте его в чат MAX и отправьте.', ''));
      });
    } else {
      say('Открываем чат. Проверьте текст и нажмите «Отправить» в мессенджере.');
    }
  }));

  // Черновик заявки хранится только в браузере посетителя
  const DRAFT = 'bulwar-draft';
  const FIELDS = ['f-name', 'f-phone', 'f-car', 'f-service', 'f-consent'];
  function saveDraft() {
    try {
      const d = {}; FIELDS.forEach((id) => { const el = $(id); d[id] = el.type === 'checkbox' ? el.checked : el.value; });
      localStorage.setItem(DRAFT, JSON.stringify(d));
    } catch (e) {}
  }
  function refresh() {
    update(); saveDraft();
    if (note.classList.contains('err') && valid(true)) say(NOTE_IDLE);
  }

  try {
    const d = JSON.parse(localStorage.getItem(DRAFT) || 'null');
    if (d) {
      FIELDS.forEach((id) => {
        const el = $(id); if (!el) return;
        if (el.type === 'checkbox') el.checked = d[id] === true;
        else if (typeof d[id] === 'string' && d[id]) el.value = d[id];
      });
      if (!service.value) service.selectedIndex = 0;
    }
  } catch (e) {}

  form.addEventListener('input', refresh);
  form.addEventListener('change', refresh);
  form.addEventListener('submit', (e) => e.preventDefault());
  update();

  // Кнопка «Записаться» внутри услуги выбирает её в форме
  $$('[data-book]').forEach((a) => {
    if (a.classList.contains('sym')) return;
    a.addEventListener('click', () => { service.value = a.dataset.book; refresh(); });
  });

  /* ── Мобильная кнопка «Записаться»: после первого экрана и не поверх формы ── */
  const mbar = document.querySelector('.mbar');
  if (mbar) {
    if ('IntersectionObserver' in window) {
      let pastHero = false, atForm = false;
      const sync = () => mbar.classList.toggle('on', pastHero && !atForm);
      new IntersectionObserver((en) => { const e = en[en.length - 1]; pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; sync(); }).observe(document.querySelector('.hero-cta'));
      new IntersectionObserver((en) => { atForm = en[en.length - 1].isIntersecting; sync(); }, { threshold: 0.1 }).observe(form);
    } else { mbar.classList.add('on'); }
  }

  /* ── Карта: на узком экране показываем ближе ──────────── */
  try {
    const mapSvg = $('districtMap'), mq = window.matchMedia('(max-width: 600px)');
    const fit = () => mapSvg.setAttribute('viewBox', mq.matches ? '-190 -250 470 470' : '-480 -320 960 640');
    fit(); if (mq.addEventListener) mq.addEventListener('change', fit); else mq.addListener(fit);
  } catch (e) {}
})();
