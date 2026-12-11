
/* ============================================================
   ArtSpace — итоговый дизайн курсовой (плагин Figma)
   Строит страницу "ArtSpace · Курсовая" отдельно от старых страниц.
   ============================================================ */
(async () => {
  function bootMark(name) {
    if (true) return;
    try {
      const r = figma.createRectangle();
      r.name = String(name).slice(0, 200);
      r.resize(4, 4);
      figma.currentPage.appendChild(r);
    } catch (e) {}
  }
  bootMark('B0:boot');
  try {
  if (typeof window !== 'undefined' && window.__MOCK__ && document.fonts) {
    await document.fonts.ready;
  }

  const C = {
    bg: '#0B0B0B',
    surface: '#141414',
    surface2: '#191919',
    line: '#262626',
    line2: '#333333',
    text: '#FFFFFF',
    muted: '#9C9C9C',
    dim: '#6E6E6E',
    paper: '#F5F5F2',
    accent: '#F2001B',
    accentSoft: 'rgba(242,0,27,0.12)',
    ok: '#5FAE7A'
  };
  const F = { h: { family: 'Cormorant', style: 'SemiBold' }, hr: { family: 'Cormorant', style: 'Regular' },
              b: { family: 'Lora', style: 'Regular' }, bm: { family: 'Lora', style: 'Medium' }, bi: { family: 'Lora', style: 'Italic' } };

  let SRC_LOGO = null, SRC_HOME = null;
  const fonts = [F.h, F.hr, F.b, F.bm, F.bi];
  for (const f of fonts) { try { await figma.loadFontAsync(f); } catch (e) {} }

  function rgb(hex) {
    const h = hex.replace('#', '');
    return { r: parseInt(h.slice(0, 2), 16) / 255, g: parseInt(h.slice(2, 4), 16) / 255, b: parseInt(h.slice(4, 6), 16) / 255 };
  }
  function rgba(hex, a) { const c = rgb(hex); c.a = a; return c; }
  function solid(hex, opacity) { return { type: 'SOLID', color: rgb(hex), opacity: opacity === undefined ? 1 : opacity }; }

  const IMG_CACHE = {};
  function imageFill(name) {
    if (!IMG_CACHE[name]) {
      const uri = IMAGES[name];
      const b64 = uri.slice(uri.indexOf(',') + 1);
      const img = figma.createImage(figma.base64Decode(b64));
      IMG_CACHE[name] = img;
    }
    return { type: 'IMAGE', imageHash: IMG_CACHE[name].hash, scaleMode: 'FILL' };
  }

  function frame(parent, name, x, y, w, h, o) {
    o = o || {};
    const f = figma.createFrame();
    f.name = name;
    parent.appendChild(f);
    f.resize(w, h);
    f.x = x; f.y = y;
    f.fills = o.fill ? [solid(o.fill)] : [];
    f.clipsContent = !!o.clip;
    if (o.radius) f.cornerRadius = o.radius;
    if (o.stroke) { f.strokes = [solid(o.stroke)]; f.strokeWeight = 1; f.strokeAlign = 'INSIDE'; }
    return f;
  }
  function rect(parent, x, y, w, h, o) {
    o = o || {};
    const r = figma.createRectangle();
    r.name = o.name || 'rect';
    parent.appendChild(r);
    r.resize(w, h);
    r.x = x; r.y = y;
    r.fills = o.fill ? [solid(o.fill)] : [];
    if (o.opacity !== undefined) r.opacity = o.opacity;
    if (o.radius) r.cornerRadius = o.radius;
    if (o.stroke) { r.strokes = [o.stroke.indexOf('rgba') === 0 ? { type: 'SOLID', color: rgb('#FFFFFF'), opacity: 0 } : solid(o.stroke)]; r.strokeWeight = o.sw || 1; r.strokeAlign = 'INSIDE'; }
    return r;
  }
  function img(parent, name, x, y, w, h, o) {
    o = o || {};
    const r = figma.createRectangle();
    r.name = 'img:' + name;
    parent.appendChild(r);
    r.resize(w, h);
    r.x = x; r.y = y;
    r.fills = [imageFill(name)];
    if (o.radius) r.cornerRadius = o.radius;
    if (o.opacity !== undefined) r.opacity = o.opacity;
    return r;
  }
  function text(parent, str, x, y, w, o) {
    o = o || {};
    const t = figma.createText();
    parent.appendChild(t);
    t.fontName = o.font || F.b;
    t.characters = str;
    t.fontSize = o.size || 16;
    t.lineHeight = { unit: 'PIXELS', value: o.lh || Math.round((o.size || 16) * 1.5) };
    t.letterSpacing = { unit: 'PIXELS', value: o.ls || 0 };
    if (o.upper) t.textCase = 'UPPER';
    t.textAlignHorizontal = o.align || 'LEFT';
    t.fills = [solid(o.color || C.text)];
    t.textAutoResize = 'HEIGHT';
    t.resize(w, 10);
    t.x = x; t.y = y;
    return t;
  }
  function caption(parent, str, x, y, w, o) {
    o = o || {};
    return text(parent, str, x, y, w, { font: F.b, size: 12, lh: 18, ls: 1.6, upper: true, color: o.color || C.dim });
  }
  function line(parent, x, y, w, color) {
    const r = figma.createRectangle();
    parent.appendChild(r);
    r.resize(w, 1);
    r.x = x; r.y = y;
    r.fills = [solid(color || C.line)];
    return r;
  }
  const ICONS = {
    search: '<circle cx="11" cy="11" r="7"/><path d="M20.5 20.5 16 16"/>',
    bag: '<path d="M4 8h16l-1.3 12H5.3L4 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20c1.8-3.8 4.3-5.6 7.5-5.6s5.7 1.8 7.5 5.6"/>',
    arrow: '<path d="M4 12h15"/><path d="M13 6l6 6-6 6"/>',
    chev: '<path d="M6 9.5 12 15l6-5.5"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    check: '<path d="M4 12.5 9.5 18 20 6.5"/>',
    pencil: '<path d="M4 20l4-1 10-10-3-3L5 16l-1 4Z"/><path d="M14 6l4 4"/>',
    trash: '<path d="M4 7h16"/><path d="M9 7V4h6v3"/><path d="M6 7l1 13h10l1-13"/>',
    cal: '<rect x="4" y="6" width="16" height="14" rx="1"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    ticket: '<path d="M3 8h18v3a2 2 0 0 0 0 4v3H3v-3a2 2 0 0 0 0-4V8Z"/><path d="M12 9v6"/>',
    pin: '<path d="M12 21s6-5.5 6-10A6 6 0 0 0 6 11c0 4.5 6 10 6 10Z"/><circle cx="12" cy="11" r="2.2"/>',
    filter: '<path d="M4 6h16M7 12h10M10 18h4"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    back: '<path d="M20 12H5"/><path d="M11 6l-6 6 6 6"/>',
    globe: '<circle cx="12" cy="12" r="8"/><path d="M4 12h16"/><path d="M12 4c3 3.5 3 12.5 0 16M12 4c-3 3.5-3 12.5 0 16"/>'
  };
  function icon(parent, name, x, y, size, color, sw) {
    const d = ICONS[name];
    const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="' + size + '" height="' + size + '" viewBox="0 0 24 24" fill="none" stroke="' + (color || C.text) + '" stroke-width="' + (sw || 1.4) + '" stroke-linecap="round" stroke-linejoin="round">' + d + '</svg>';
    const n = figma.createNodeFromSvg(svg);
    n.name = 'icon:' + name;
    parent.appendChild(n);
    n.x = x; n.y = y;
    return n;
  }

  /* ---------------- общий каркас ---------------- */
  const W = 1440, H = 900, M = 120, CW = 1200;

  function header(p, active, opts) {
    opts = opts || {};
    const hd = frame(p, 'header', 0, 0, W, 104, opts.solid ? { fill: C.bg } : {});
    // логотип: клон оригинального логотипа из раздела «Курсовая»
    let logoDone = false;
    try {
      if (SRC_LOGO) {
        const copy = SRC_LOGO.clone();
        hd.appendChild(copy);
        copy.x = M - 1;
        copy.y = 14;
        logoDone = true;
      }
    } catch (e) { bootMark('LOGOCLONEFAIL:' + e.message); }
    if (!logoDone) {
      const logo = figma.createNodeFromSvg('<svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36"><path d="M30 4c-9 1-16 7.5-18 16l-2 9 2.5-1c8.5-2 14.8-8.5 16.5-16.5L30 4Z" fill="#EDE7DA"/><path d="M9 29 27 10" stroke="#F2001B" stroke-width="1.1" fill="none"/><path d="M12 24l3-1M15 20l3-1M18 16l3-1" stroke="#0B0B0B" stroke-width="0.8"/></svg>');
      logo.name = 'logo'; hd.appendChild(logo); logo.x = M; logo.y = 34;
      text(hd, 'ArtSpace', M + 46, 38, 160, { font: F.h, size: 22, lh: 26, color: C.paper });
    }

    const nav = opts.nav || ['КАТАЛОГ', 'ВЫСТАВКИ', 'МУЗЕИ', 'БИЛЕТЫ'];
    const xs = opts.navX || [520, 630, 758, 845];
    const navMap = { 'КАТАЛОГ': 'go:catalog', 'ВЫСТАВКИ': 'go:catalog', 'МУЗЕИ': 'go:catalog', 'БИЛЕТЫ': 'go:tickets', 'ПОЛЬЗОВАТЕЛИ': 'go:tickets', 'ВЫСТАВКИ ': 'go:catalog' };
    nav.forEach((n, i) => {
      const t = caption(hd, n, xs[i], 44, 160, { color: n === active ? C.text : C.muted });
      t.name = navMap[n] || 'go:catalog';
      if (n === active) { const tw = 9 + n.length * 8.1; line(hd, xs[i], 62, tw, C.accent); }
    });

    icon(hd, 'search', 1210, 40, 22, C.muted);
    const bagIcon = icon(hd, 'bag', 1258, 40, 22, C.muted);
    bagIcon.name = 'go:cart';
    const badge = frame(hd, 'badge', 1276, 32, 18, 18, { fill: C.accent, radius: 9 });
    text(badge, opts.cart || '2', 0, 1, 18, { font: F.bm, size: 10, lh: 16, color: C.text, align: 'CENTER' });
    const userIcon = icon(hd, 'user', 1306, 40, 22, C.text);
    userIcon.name = 'go:user';
    line(hd, 0, 103, W, C.line);
    return hd;
  }

  function footer(p, y) {
    const f = frame(p, 'footer', 0, y, W, 900 - y, {});
    line(f, M, 0, CW, C.line);
    caption(f, 'ARTSPACE · КАТАЛОГ МУЗЕЕВ И ВЫСТАВОК', M, 26, 500, {});
    text(f, 'Москва, Волхонка, 12 · hello@artspace.ru · +7 495 000-00-00', M, 50, 600, { size: 13, lh: 20, color: C.dim });
    caption(f, '© 2026', 1180, 26, 60, {});
    caption(f, 'НАВЕРХ', 1120, 50, 80, { color: C.muted });
    return f;
  }

  function button(p, x, y, w, h, label, o) {
    o = o || {};
    const variant = o.variant || 'solid';
    const b = frame(p, 'btn:' + label, x, y, w, h, { fill: variant === 'solid' ? C.accent : null });
    if (variant === 'ghost') { b.strokes = [solid(C.line2)]; b.strokeWeight = 1; b.strokeAlign = 'INSIDE'; }
    if (variant === 'outline') { b.strokes = [solid(C.accent)]; b.strokeWeight = 1; b.strokeAlign = 'INSIDE'; }
    const col = variant === 'solid' ? C.text : (variant === 'outline' ? C.accent : C.paper);
    const t = text(b, label, 0, 0, w, { font: F.b, size: o.size || 15, lh: o.size ? o.size + 6 : 20, color: col, align: 'CENTER', upper: !!o.upper, ls: o.upper ? 1.3 : 0 });
    const th = o.size ? o.size + 6 : 20;
    t.y = Math.round((h - th) / 2);
    return b;
  }

  function input(p, x, y, w, label, value, o) {
    o = o || {};
    const wrap = frame(p, 'field:' + label, x, y, w, o.h || 52, {});
    const fld = frame(wrap, 'box', 0, 0, w, o.h || 52, { fill: o.filled ? C.surface : null, stroke: o.error ? C.accent : (o.focus ? C.paper : C.line2) });
    if (o.focus) { fld.strokes = [solid(C.paper)]; }
    if (o.error) { fld.strokes = [solid(C.accent)]; }
    const inside = o.filled || o.focus || o.error;
    if (inside) {
      caption(wrap, label, 16, -22, w - 32, { color: o.error ? C.accent : C.dim });
      text(wrap, value, 16, Math.round(((o.h || 52) - 22) / 2) - 1, w - 32, { size: 15, lh: 22, color: o.placeholder ? C.dim : C.paper });
    } else {
      caption(wrap, label, 0, 12, w - 32, { color: C.dim });
      text(wrap, value || '', 0, 24, w - 32, { size: 15, lh: 22, color: C.dim });
      line(wrap, 0, (o.h || 52) - 1, w, C.line2);
    }
    if (o.error && o.msg) { text(wrap, o.msg, 0, (o.h || 52) + 6, w - 20, { size: 12, lh: 18, color: C.accent }); }
    return wrap;
  }

  function chip(p, x, y, label, o) {
    o = o || {};
    const w = o.w || (label.length * 7.4 + 54);
    const c = frame(p, 'chip:' + label, x, y, w, 40, { fill: o.active ? C.text : null, stroke: o.active ? null : C.line2 });
    if (o.active) { c.strokes = []; }
    text(c, label, 16, 11, w - 44, { size: 14, lh: 18, color: o.active ? C.bg : C.paper });
    icon(c, 'chev', w - 26, 13, 14, o.active ? C.bg : C.muted, 1.4);
    return c;
  }

  function statusPill(p, x, y, label, kind) {
    const col = kind === 'ok' ? C.ok : (kind === 'cancel' ? C.accent : C.muted);
    const w = label.length * 7 + 26;
    const pill = frame(p, 'status:' + label, x, y, w, 26, {});
    pill.strokes = [solid(kind === 'ok' ? '#2E4A38' : (kind === 'cancel' ? '#4A2020' : C.line2))];
    pill.strokeWeight = 1; pill.strokeAlign = 'INSIDE';
    text(pill, label, 0, 4, w, { size: 11, lh: 18, color: col, align: 'CENTER', upper: true, ls: 1 });
    return pill;
  }

  /* ================= ЭКРАН 1. ВХОД ================= */
  function screenLogin(page, x0) {
    const p = frame(page, '01 · Вход', x0, 0, W, H, { fill: C.bg, clip: true });
    img(p, 'wall', 0, 104, 720, H - 104, {});
    rect(p, 0, 104, 720, H - 104, { fill: C.bg, opacity: 0.55 });
    rect(p, 640, 104, 80, H - 104, { fill: C.bg, opacity: 0.9 });

    header(p, '');

    caption(p, 'ЛИЧНЫЙ КАБИНЕТ', 820, 232, 300, { color: C.accent });
    text(p, 'Вход в ArtSpace', 820, 262, 480, { font: F.h, size: 46, lh: 52, color: C.paper });
    text(p, 'Билеты привязаны к почте: купили на сайте или в кассе — они уже в профиле.', 820, 330, 400, { size: 15, lh: 24, color: C.muted });

    input(p, 820, 414, 400, 'ПОЧТА', 'elizaveta@mail.ru', { h: 54, filled: true });
    input(p, 820, 512, 400, 'ПАРОЛЬ', '•••••••••', { h: 54, filled: true });
    button(p, 820, 604, 400, 54, 'Войти');
    text(p, 'Забыли пароль?', 820, 682, 200, { size: 14, lh: 20, color: C.muted });

    line(p, 820, 726, 400, C.line);
    caption(p, 'НЕТ АККАУНТА', 820, 752, 200, {});
    text(p, 'Зарегистрироваться по почте', 820, 776, 300, { size: 15, lh: 22, color: C.paper });
    icon(p, 'arrow', 1122, 776, 18, C.accent);

    text(p, 'Продолжить как гость', 820, 826, 300, { size: 14, lh: 20, color: C.dim });
    return p;
  }

  /* ================= ЭКРАН 2. ГЛАВНАЯ ================= */
  function screenHome(page, x0) {
    // главная = оригинальная страница из раздела «Курсовая»
    let orig = null;
    try {
      const src = SRC_HOME;
      if (src && src.type === 'FRAME') {
        orig = src.clone();
        page.appendChild(orig);
        orig.name = '02 · Главная';
        orig.x = x0;
        orig.y = 0;
      }
    } catch (e) { bootMark('CLONEFAIL:' + e.message); }
    if (orig) {
      header(orig, '', { solid: true });
      return orig;
    }
    const p = frame(page, '02 · Главная', x0, 0, W, H, { fill: C.bg, clip: true });
    img(p, 'wall', 780, 104, 660, 474, {});
    rect(p, 780, 104, 660, 474, { fill: C.bg, opacity: 0.45 });
    rect(p, 700, 104, 110, 474, { fill: C.bg, opacity: 0.7 });

    header(p, '');

    caption(p, 'ГАЛЕРЕЯ · МУЗЕИ · ВЫСТАВКИ', M, 162, 400, { color: C.accent });
    text(p, 'Искусство без границ: смотрите, выбирайте, владейте', M, 188, 680, { font: F.h, size: 44, lh: 52, color: C.paper });
    text(p, 'Находите выставки и произведения, покупайте билеты онлайн и храните их в одном профиле — от классики до современных течений.', M, 304, 520, { size: 15, lh: 24, color: C.muted });
    button(p, M, 380, 280, 52, 'Смотреть выставки');
    button(p, M + 300, 380, 230, 52, 'Афиша на неделю', { variant: 'ghost' });
    text(p, '12 выставок · 5 музеев · февраль 2026', M, 452, 400, { size: 12, lh: 18, color: C.dim });

    line(p, M, 596, CW, C.line);
    caption(p, 'БЛИЖАЙШИЕ ВЫСТАВКИ', M, 618, 300, {});
    text(p, 'Все выставки', 1170, 614, 150, { size: 12, lh: 18, color: C.muted, align: 'RIGHT' });
    icon(p, 'arrow', 1288, 616, 16, C.muted);

    const items = [
      ['dante', 'Эпоха Возрождения. Портрет и власть', 'ГМИИ им. А. С. Пушкина · до 30 апреля', '600'],
      ['wine', 'Игра света. Натюрморт в живописи', 'Третьяковская галерея · до 19 мая', '450'],
      ['portrait', 'Тишина и жест. Новый портрет', 'МАММ · до 8 марта', '400']
    ];
    items.forEach((it, i) => {
      const cx = M + i * 410;
      img(p, it[0], cx, 650, 148, 96, {});
      text(p, it[1], cx + 168, 650, 212, { font: F.h, size: 19, lh: 25, color: C.paper });
      text(p, it[2], cx + 168, 706, 212, { size: 11, lh: 16, color: C.dim });
      text(p, 'Смотреть · от ' + it[3] + ' ₽', cx + 168, 730, 212, { size: 12, lh: 18, color: C.accent });
    });

    footer(p, 790);
    return p;
  }

  /* ================= ЭКРАН 3. КАТАЛОГ — ДО ================= */
  const EXH = [
    { img: 'dante', t: 'Эпоха Возрождения. Портрет и власть', m: 'ГМИИ им. А. С. Пушкина', d: '12 февраля — 30 апреля', p: 600 },
    { img: 'wine', t: 'Игра света. Натюрморт в живописи', m: 'Третьяковская галерея', d: '3 марта — 19 мая', p: 450 },
    { img: 'portrait', t: 'Тишина и жест. Новый портрет', m: 'МАММ', d: '20 января — 8 марта', p: 400 },
    { img: 'jester', t: 'Шут и маска. Смех в искусстве', m: 'Эрмитаж', d: '5 апреля — 12 июля', p: 700 },
    { img: 'rose', t: 'Роза и шип. Женские образы', m: 'Русский музей', d: '14 февраля — 26 апреля', p: 500 },
    { img: 'skull', t: 'Memento mori. Жизнь и смерть', m: 'Музей истории', d: '1 марта — 31 мая', p: 550 }
  ];

  function screenCatalogA(page, x0) {
    const p = frame(page, '03 · Каталог — вариант А (как было)', x0, 0, W, H, { fill: C.bg, clip: true });
    header(p, 'КАТАЛОГ');

    caption(p, 'КАТАЛОГ', M, 156, 300, {});
    text(p, 'Выставки и музеи', M, 180, 600, { font: F.h, size: 46, lh: 52, color: C.paper });
    text(p, '24 события', 1120, 196, 200, { size: 14, lh: 20, color: C.dim, align: 'RIGHT' });

    EXH.slice(0, 6).forEach((e, i) => {
      const cx = M + (i % 3) * 410;
      const cy = 270 + Math.floor(i / 3) * 290;
      img(p, e.img, cx, cy, 380, 160, {}).name = 'card';
      text(p, e.t, cx, cy + 178, 370, { font: F.h, size: 20, lh: 26, color: C.paper });
      text(p, e.m, cx, cy + 212, 370, { size: 12, lh: 18, color: C.muted });
      text(p, e.d, cx, cy + 232, 370, { size: 12, lh: 18, color: C.dim });
    });

    footer(p, 850);
    return p;
  }

  /* ================= ЭКРАН 4. КАТАЛОГ — ПОСЛЕ ================= */
  function screenCatalogB(page, x0) {
    const p = frame(page, '04 · Каталог — вариант Б (по гипотезе)', x0, 0, W, H, { fill: C.bg, clip: true });
    header(p, 'КАТАЛОГ');

    caption(p, 'КАТАЛОГ · ВЫСТАВКИ', M, 142, 300, {});
    text(p, 'Выставки', M, 164, 400, { font: F.h, size: 46, lh: 52, color: C.paper });

    // вывод исследования
    const note = frame(p, 'insight', 760, 140, 560, 88, { fill: C.surface });
    note.strokes = [solid('#2A2118')]; note.strokeWeight = 1; note.strokeAlign = 'INSIDE';
    rect(note, 0, 0, 3, 88, { fill: C.accent });
    icon(note, 'globe', 22, 20, 20, C.accent);
    text(note, '73% опрошенных ищут выставку по дате и музею, 67% готовы купить билет прямо из каталога.', 54, 14, 470, { size: 12, lh: 18, color: C.paper });
    text(note, 'Опрос n = 30 · февраль 2026 · вывод вынесен на экран', 54, 56, 470, { size: 11, lh: 16, color: C.dim });

    // панель фильтров
    const bar = frame(p, 'filters', 0, 240, W, 72, {});
    line(bar, 0, 0, W, C.line);
    caption(bar, 'ФИЛЬТРЫ', M, 26, 100, { color: C.muted });
    chip(bar, M + 92, 16, '12 февраля — 30 апреля', { w: 236 });
    chip(bar, M + 344, 16, 'Все музеи', { w: 150 });
    chip(bar, M + 510, 16, 'Любой тип', { w: 140 });
    chip(bar, M + 666, 16, 'До 1000 ₽', { w: 140 });
    text(bar, 'Сбросить', 1050, 26, 100, { size: 13, lh: 18, color: C.dim });
    text(bar, 'Найдено 6 из 24', 1150, 26, 130, { size: 13, lh: 18, color: C.muted, align: 'RIGHT' });
    line(bar, 0, 71, W, C.line);

    text(p, 'Сортировка: по дате', M, 330, 300, { size: 12, lh: 18, color: C.dim });

    EXH.slice(0, 3).forEach((e, i) => {
      const cx = M + i * 410;
      const cy = 360;
      img(p, e.img, cx, cy, 380, 190, {}).name = 'card';
      const badge = frame(p, 'price', cx + 254, cy + 150, 126, 32, { fill: C.bg, radius: 1 });
      text(badge, 'от ' + e.p + ' ₽', 0, 6, 126, { size: 13, lh: 20, color: C.paper, align: 'CENTER' });
      text(p, e.t, cx, cy + 206, 370, { font: F.h, size: 21, lh: 27, color: C.paper });
      text(p, e.m + ' · ' + e.d, cx, cy + 240, 370, { size: 12, lh: 18, color: C.muted });
      button(p, cx, cy + 274, 380, 44, 'Купить билет', { variant: 'outline' });
    });

    // вторая строка (частично видна)
    EXH.slice(3, 6).forEach((e, i) => {
      const cx = M + i * 410;
      const cy = 700;
      img(p, e.img, cx, cy, 380, 190, {});
    });

    return p;
  }

  /* ================= ЭКРАН 5. ДЕТАЛЬНАЯ ================= */
  function screenDetail(page, x0) {
    const p = frame(page, '05 · Страница выставки', x0, 0, W, H, { fill: C.bg, clip: true });
    header(p, 'ВЫСТАВКИ');

    caption(p, 'КАТАЛОГ  /  ВЫСТАВКИ  /  ЭПОХА ВОЗРОЖДЕНИЯ', M, 140, 600, {});
    img(p, 'dante', M, 172, 640, 400, {});
    const badge = frame(p, 'type', M + 16, 188, 172, 30, { fill: C.bg });
    text(badge, 'ВРЕМЕННАЯ ВЫСТАВКА', 0, 6, 172, { size: 10, lh: 18, color: C.paper, align: 'CENTER', upper: true, ls: 1.1 });

    const rx = 800;
    text(p, 'Эпоха Возрождения. Портрет и власть', rx, 172, 520, { font: F.h, size: 42, lh: 50, color: C.paper });
    icon(p, 'pin', rx, 268, 16, C.dim);
    text(p, 'ГМИИ им. А. С. Пушкина · Москва, Волхонка, 12', rx + 24, 266, 460, { size: 13, lh: 18, color: C.muted });
    icon(p, 'cal', rx, 292, 16, C.dim);
    text(p, '12 февраля — 30 апреля 2026 · вт–вс, 11:00–21:00', rx + 24, 290, 460, { size: 13, lh: 18, color: C.muted });

    line(p, rx, 320, 520, C.line);
    caption(p, 'СТОИМОСТЬ', rx, 338, 200, {});
    text(p, '600 ₽', rx, 360, 200, { font: F.h, size: 34, lh: 40, color: C.paper });
    text(p, 'Есть студенческий и льготный билет', rx + 130, 372, 380, { size: 12, lh: 18, color: C.dim });

    button(p, rx, 418, 320, 54, 'Купить билет');
    button(p, rx + 336, 418, 184, 54, 'В избранное', { variant: 'ghost', size: 14 });

    text(p, 'О выставке', rx, 512, 400, { font: F.h, size: 24, lh: 30, color: C.paper });
    text(p, 'Портрет эпохи Возрождения — это не просто изображение человека, а инструмент власти и репутации. На выставке собраны 42 произведения из шести собраний: от парадных портретов до интимных набросков.', rx, 552, 520, { size: 14, lh: 24, color: C.muted });
    text(p, 'Экспозиция построена как маршрут: заказчик — художник — зритель. В каждом зале есть тексты куратора и тактильные копии.', rx, 668, 520, { size: 14, lh: 24, color: C.muted });

    // расписание
    const sched = frame(p, 'schedule', M, 604, 640, 220, { fill: C.surface });
    caption(sched, 'БЛИЖАЙШИЕ СЕАНСЫ · ВТ—ВС', 24, 22, 400, { color: C.muted });
    const times = ['18 февраля · 19:00 · зал 14', '21 февраля · 12:30 · зал 14', '25 февраля · 17:00 · зал 15'];
    times.forEach((t, i) => {
      const yy = 54 + i * 46;
      text(sched, t, 24, yy, 380, { size: 13, lh: 18, color: C.paper });
      text(sched, '600 ₽', 480, yy, 100, { size: 13, lh: 18, color: C.muted, align: 'RIGHT' });
      rect(sched, 600, yy + 2, 16, 16, { fill: null, stroke: C.line2 });
      line(sched, 24, yy + 34, 592, C.line);
    });
    return p;
  }

  /* ================= ЭКРАН 6. КОРЗИНА ================= */
  function screenCart(page, x0) {
    const p = frame(page, '06 · Корзина', x0, 0, W, H, { fill: C.bg, clip: true });
    header(p, 'БИЛЕТЫ');

    caption(p, 'КОРЗИНА', M, 150, 300, {});
    text(p, 'Билеты к оплате', M, 172, 600, { font: F.h, size: 44, lh: 50, color: C.paper });
    text(p, '2 билета', 1140, 190, 180, { size: 14, lh: 20, color: C.dim, align: 'RIGHT' });

    const rows = [
      { img: 'dante', t: 'Эпоха Возрождения. Портрет и власть', m: 'ГМИИ им. А. С. Пушкина', d: '18 февраля · 19:00 · зал 14', p: 600 },
      { img: 'wine', t: 'Игра света. Натюрморт в живописи', m: 'Третьяковская галерея', d: '24 февраля · 16:30 · зал 7', p: 450 }
    ];
    rows.forEach((r, i) => {
      const y = 262 + i * 152;
      img(p, r.img, M, y, 104, 104, {});
      text(p, r.t, M + 128, y + 6, 460, { font: F.h, size: 22, lh: 28, color: C.paper });
      text(p, r.m, M + 128, y + 42, 460, { size: 13, lh: 18, color: C.muted });
      text(p, r.d, M + 128, y + 64, 460, { size: 13, lh: 18, color: C.dim });
      // количество
      const q = frame(p, 'qty', M + 128, y + 88, 112, 30, { stroke: C.line2 });
      icon(q, 'minus', 10, 8, 14, C.muted);
      text(q, '1', 0, 5, 112, { size: 13, lh: 20, color: C.paper, align: 'CENTER' });
      icon(q, 'plus', 88, 8, 14, C.muted);
      text(p, r.p + ' ₽', 900, y + 40, 180, { font: F.hr, size: 24, lh: 30, color: C.paper, align: 'RIGHT' });
      icon(p, 'trash', 1156, y + 40, 18, C.dim);
      line(p, M, y + 128, 1120, C.line);
    });

    // итог
    const sum = frame(p, 'summary', 920, 262, 400, 372, { fill: C.surface });
    caption(sum, 'ИТОГО', 24, 24, 200, { color: C.muted });
    line(sum, 24, 56, 352, C.line);
    text(sum, 'Билеты (2)', 24, 74, 200, { size: 13, lh: 18, color: C.muted });
    text(sum, '1 050 ₽', 220, 74, 156, { size: 13, lh: 18, color: C.paper, align: 'RIGHT' });
    text(sum, 'Сервисный сбор', 24, 100, 220, { size: 13, lh: 18, color: C.muted });
    text(sum, '0 ₽', 220, 100, 156, { size: 13, lh: 18, color: C.paper, align: 'RIGHT' });
    line(sum, 24, 130, 352, C.line);
    text(sum, 'К оплате', 24, 146, 200, { size: 14, lh: 20, color: C.paper });
    text(sum, '1 050 ₽', 200, 138, 176, { font: F.h, size: 30, lh: 36, color: C.paper, align: 'RIGHT' });

    caption(sum, 'ПРОМОКОД', 24, 196, 200, {});
    const promo = frame(sum, 'promo', 24, 216, 352, 44, { stroke: C.line2 });
    text(promo, 'ARTSPACE10', 14, 11, 240, { size: 14, lh: 20, color: C.dim });
    text(promo, 'Применить', 260, 11, 84, { size: 12, lh: 20, color: C.paper, align: 'RIGHT' });
    button(sum, 24, 282, 352, 54, 'Оплатить');
    text(sum, 'После оплаты билеты придут на почту и появятся в профиле.', 24, 348, 352, { size: 11, lh: 17, color: C.dim });
    return p;
  }

  /* ================= ЭКРАН 7. ПРОФИЛЬ · БИЛЕТЫ ================= */
  function profileTabs(p, active) {
    const tabs = ['ДАННЫЕ', 'БИЛЕТЫ', 'ИЗБРАННОЕ'];
    const xs = [M, M + 130, M + 250];
    tabs.forEach((t, i) => {
      caption(p, t, xs[i], 138, 200, { color: t === active ? C.text : C.dim });
      if (t === active) line(p, xs[i], 156, t.length * 8.1, C.accent);
    });
    line(p, 0, 172, W, C.line);
  }

  function screenTickets(page, x0) {
    const p = frame(page, '07 · Профиль — билеты', x0, 0, W, H, { fill: C.bg, clip: true });
    header(p, 'БИЛЕТЫ');
    profileTabs(p, 'БИЛЕТЫ');

    text(p, 'Мои билеты', M, 196, 400, { font: F.h, size: 38, lh: 44, color: C.paper });
    text(p, 'Почта elizaveta@mail.ru · 2 активных', 940, 208, 380, { size: 13, lh: 20, color: C.dim, align: 'RIGHT' });

    const tabs = [['АКТИВНЫЕ', '2'], ['ОТМЕНЁННЫЕ', '1'], ['АРХИВ', '1']];
    let tx = M;
    tabs.forEach((t, i) => {
      const w = t[0].length * 8 + 46;
      const tab = frame(p, 'tab:' + t[0], tx, 258, w, 36, {});
      if (i === 0) { tab.fills = [solid(C.surface)]; tab.strokes = [solid(C.line2)]; tab.strokeWeight = 1; tab.strokeAlign = 'INSIDE'; }
      text(tab, t[0], 0, 9, w - 30, { size: 11, lh: 18, color: i === 0 ? C.paper : C.dim, upper: true, ls: 1 });
      text(tab, t[1], w - 26, 9, 18, { size: 11, lh: 18, color: i === 0 ? C.accent : C.dim });
      tx += w + 8;
    });

    // таблица
    const ty = 320;
    line(p, M, ty, 1120, C.line);
    const cols = [M, M + 60, M + 420, M + 700, M + 860, M + 1000];
    ['№', 'ВЫСТАВКА', 'ДАТА И ВРЕМЯ', 'СТАТУС', 'СУММА', ''].forEach((c, i) => {
      if (!c) return;
      caption(p, c, cols[i], ty + 12, 200, {});
    });
    line(p, M, ty + 36, 1120, C.line);

    const rows = [
      ['004128', 'Эпоха Возрождения. Портрет и власть', '18 февраля · 19:00', 'ОПЛАЧЕН', '600 ₽', 'ok'],
      ['004129', 'Игра света. Натюрморт в живописи', '24 февраля · 16:30', 'ОПЛАЧЕН', '450 ₽', 'ok'],
      ['004130', 'Тишина и жест. Новый портрет', '2 марта · 18:00', 'ОТМЕНЁН', '400 ₽', 'cancel']
    ];
    rows.forEach((r, i) => {
      const ry = ty + 36 + i * 64;
      text(p, r[0], cols[0], ry + 18, 70, { size: 13, lh: 18, color: C.dim });
      text(p, r[1], cols[1], ry + 14, 340, { font: F.h, size: 19, lh: 26, color: C.paper });
      text(p, r[2], cols[2], ry + 18, 170, { size: 13, lh: 18, color: C.muted });
      statusPill(p, cols[3], ry + 18, r[3], r[5]);
      text(p, r[4], cols[4], ry + 18, 100, { size: 14, lh: 18, color: C.paper });
      icon(p, 'arrow', cols[5] + 96, ry + 20, 16, C.dim);
      line(p, M, ry + 63, 1120, C.line);
    });

    text(p, 'Отменённый билет можно вернуть в течение 14 дней — деньги придут на карту оплаты.', M, 640, 700, { size: 13, lh: 20, color: C.dim });
    return p;
  }

  /* ================= ЭКРАН 8. ПРОФИЛЬ · ДАННЫЕ ================= */
  function screenProfile(page, x0) {
    const p = frame(page, '08 · Профиль — личные данные', x0, 0, W, H, { fill: C.bg, clip: true });
    header(p, 'БИЛЕТЫ');
    profileTabs(p, 'ДАННЫЕ');

    text(p, 'Личные данные', M, 196, 400, { font: F.h, size: 38, lh: 44, color: C.paper });
    text(p, 'Данные нужны для оформления билета и не передаются музеям.', M, 248, 520, { size: 13, lh: 20, color: C.dim });

    input(p, M, 306, 380, 'ИМЯ', 'Елизавета', { h: 52, filled: true });
    input(p, M + 400, 306, 380, 'ФАМИЛИЯ', 'Чернышева', { h: 52, filled: true });
    input(p, M, 386, 380, 'ПОЧТА', 'elizaveta@mail.ru', { h: 52, filled: true });
    text(p, 'Подтверждена · изменить нельзя', M, 444, 380, { size: 11, lh: 16, color: C.dim });
    input(p, M + 400, 386, 380, 'ТЕЛЕФОН', '+7 999 12', { h: 52, filled: true, error: true, msg: 'Введите номер полностью: +7 999 123-45-67' });
    input(p, M, 490, 380, 'ГОРОД', 'Москва', { h: 52, filled: true });
    input(p, M + 400, 490, 380, 'ДАТА РОЖДЕНИЯ', '14.06.2001', { h: 52, filled: true });

    // чекбокс
    const cb = frame(p, 'checkbox', M, 566, 18, 18, { stroke: C.line2 });
    icon(cb, 'check', 2, 2, 14, C.accent, 2);
    text(p, 'Присылать письма о новых выставках и билетах', M + 30, 563, 460, { size: 13, lh: 20, color: C.muted });

    button(p, M, 618, 240, 52, 'Сохранить');
    button(p, M + 256, 618, 180, 52, 'Отмена', { variant: 'ghost' });

    // правая колонка
    const side = frame(p, 'security', 920, 306, 400, 364, { fill: C.surface });
    caption(side, 'АККАУНТ', 24, 24, 200, { color: C.muted });
    line(side, 24, 52, 352, C.line);
    text(side, 'Почта подтверждена', 24, 72, 300, { size: 14, lh: 20, color: C.paper });
    text(side, 'Изменения сохраняются сразу', 24, 96, 320, { size: 12, lh: 18, color: C.dim });
    line(side, 24, 130, 352, C.line);
    text(side, 'Пароль', 24, 148, 200, { size: 14, lh: 20, color: C.paper });
    text(side, 'Длина 9 символов · обновлён 2 месяца назад', 24, 172, 340, { size: 12, lh: 18, color: C.dim });
    text(side, 'Сменить пароль', 24, 200, 200, { size: 13, lh: 18, color: C.accent });
    line(side, 24, 232, 352, C.line);
    text(side, 'Выйти из аккаунта', 24, 256, 300, { size: 14, lh: 20, color: C.paper });
    text(side, 'Билеты останутся в профиле', 24, 280, 340, { size: 12, lh: 18, color: C.dim });
    return p;
  }

  /* ================= ЭКРАН 9. РЕДАКТОР ================= */
  function screenEditor(page, x0) {
    const p = frame(page, '09 · Редактор выставки (CRUD)', x0, 0, W, H, { fill: C.bg, clip: true });
    header(p, '', { nav: ['ВЫСТАВКИ', 'МУЗЕИ', 'БИЛЕТЫ', 'ПОЛЬЗОВАТЕЛИ'], navX: [520, 640, 745, 860], cart: '' });

    caption(p, 'РЕДАКТОР · НОВАЯ ВЫСТАВКА', M, 138, 500, { color: C.accent });
    text(p, 'Добавление выставки', M, 160, 500, { font: F.h, size: 40, lh: 46, color: C.paper });
    text(p, 'Черновик · не опубликовано', 1080, 176, 240, { size: 13, lh: 18, color: C.dim, align: 'RIGHT' });

    input(p, M, 248, 340, 'НАЗВАНИЕ', 'Роза и шип. Женские образы', { h: 52, filled: true });
    input(p, M + 360, 248, 340, 'МУЗЕЙ', 'Русский музей', { h: 52, filled: true });
    icon(p, 'chev', M + 664, 264, 14, C.muted);
    input(p, M, 334, 340, 'ДАТА НАЧАЛА', '14.02.2026', { h: 52, filled: true });
    input(p, M + 360, 334, 340, 'ДАТА ОКОНЧАНИЯ', '26.04.2026', { h: 52, filled: true });
    input(p, M, 420, 160, 'ЦЕНА, ₽', '500', { h: 52, filled: true });
    input(p, M + 180, 420, 160, 'ЗАЛ', '14', { h: 52, filled: true });
    caption(p, 'ТИП', M + 360, 414, 200, {});
    const typeGroup = frame(p, 'type', M + 360, 434, 340, 38, { stroke: C.line2 });
    text(typeGroup, 'Временная', 0, 9, 170, { size: 13, lh: 20, color: C.bg, align: 'CENTER' });
    rect(typeGroup, 0, 0, 170, 38, { fill: C.paper });
    typeGroup.remove();
    // заливка активной вкладки: отдельная рамка
    const tg = frame(p, 'type', M + 360, 434, 340, 38, { stroke: C.line2 });
    rect(tg, 0, 0, 170, 38, { fill: C.paper });
    text(tg, 'Временная', 0, 9, 170, { size: 13, lh: 20, color: C.bg, align: 'CENTER' });
    text(tg, 'Постоянная', 170, 9, 170, { size: 13, lh: 20, color: C.muted, align: 'CENTER' });

    caption(p, 'ОПИСАНИЕ', M, 500, 200, {});
    const desc = frame(p, 'desc', M, 520, 700, 132, { stroke: C.line2 });
    text(desc, 'Выставка о женских образах в русском искусстве: от парадного портрета XVIII века до работ современных художниц. 38 произведений из собрания музея.', 14, 12, 672, { size: 13, lh: 20, color: C.muted });

    // dropzone
    const dz = frame(p, 'dropzone', 840, 500, 480, 152, { stroke: C.line2 });
    icon(dz, 'plus', 224, 46, 22, C.muted);
    text(dz, 'Перетащите афишу', 0, 78, 480, { size: 13, lh: 18, color: C.muted, align: 'CENTER' });
    text(dz, 'PNG или JPG, до 5 МБ · 3:2', 0, 98, 480, { size: 11, lh: 16, color: C.dim, align: 'CENTER' });

    button(p, M, 688, 240, 52, 'Сохранить');
    button(p, M + 256, 688, 160, 52, 'Отмена', { variant: 'ghost' });
    button(p, M + 432, 688, 180, 52, 'Удалить', { variant: 'ghost', size: 14 });

    // список
    caption(p, 'ВСЕ ВЫСТАВКИ · 6', 840, 248, 300, {});
    const list = frame(p, 'list', 840, 272, 480, 196, { fill: C.surface });
    const items = [['Роза и шип', 'Черновик'], ['Игра света', 'Опубликовано'], ['Эпоха Возрождения', 'Опубликовано'], ['Шут и маска', 'Опубликовано']];
    items.forEach((it, i) => {
      const y = i * 49;
      text(list, it[0], 16, y + 14, 280, { size: 13, lh: 20, color: C.paper });
      text(list, it[1], 300, y + 15, 100, { size: 11, lh: 18, color: i === 0 ? C.accent : C.dim });
      icon(list, 'pencil', 412, y + 15, 16, C.muted);
      icon(list, 'trash', 444, y + 15, 16, C.dim);
      if (i < items.length - 1) line(list, 16, y + 48, 448, C.line);
    });
    return p;
  }

  /* ================= ЭКРАН 10. МОБИЛЬНЫЙ ================= */
  function screenMobile(page, x0) {
    const p = frame(page, '10 · Мобильный — каталог 390×844', x0, 0, 390, 844, { fill: C.bg, clip: true });
    // шапка
    icon(p, 'menu', 20, 28, 22, C.paper);
    text(p, 'ArtSpace', 60, 22, 160, { font: F.h, size: 20, lh: 26, color: C.paper });
    icon(p, 'bag', 322, 28, 20, C.paper);
    const b = frame(p, 'badge', 338, 22, 16, 16, { fill: C.accent, radius: 8 });
    text(b, '2', 0, 0, 16, { size: 9, lh: 15, color: C.text, align: 'CENTER' });
    line(p, 0, 64, 390, C.line);

    caption(p, 'КАТАЛОГ', 20, 86, 200, {});
    text(p, 'Выставки', 20, 104, 300, { font: F.h, size: 32, lh: 38, color: C.paper });
    text(p, '6 из 24', 290, 116, 80, { size: 12, lh: 18, color: C.dim, align: 'RIGHT' });

    // чипы фильтров (горизонтальная прокрутка)
    chip(p, 20, 160, 'Дата', { w: 96 });
    chip(p, 124, 160, 'Музей', { w: 100 });
    chip(p, 232, 160, 'Тип', { w: 84 });
    icon(p, 'filter', 330, 170, 20, C.muted);

    // карточки
    const cards = [
      { img: 'dante', t: 'Эпоха Возрождения', m: 'ГМИИ им. А. С. Пушкина', d: '12 февраля — 30 апреля', p: 600 },
      { img: 'wine', t: 'Игра света', m: 'Третьяковская галерея', d: '3 марта — 19 мая', p: 450 },
      { img: 'portrait', t: 'Тишина и жест', m: 'МАММ', d: '20 января — 8 марта', p: 400 }
    ];
    cards.forEach((c, i) => {
      const y = 216 + i * 172;
      img(p, c.img, 20, y, 350, 92, {});
      text(p, c.t, 20, y + 100, 260, { font: F.h, size: 18, lh: 24, color: C.paper });
      text(p, c.m + ' · ' + c.d, 20, y + 128, 300, { size: 11, lh: 16, color: C.muted });
      text(p, 'от ' + c.p + ' ₽', 250, y + 100, 120, { size: 13, lh: 20, color: C.paper, align: 'RIGHT' });
      line(p, 20, y + 156, 350, C.line);
    });

    // нижняя навигация
    const nav = frame(p, 'bottom-nav', 0, 760, 390, 84, { fill: C.surface });
    line(nav, 0, 0, 390, C.line);
    const items = [['globe', 'Каталог'], ['cal', 'Афиша'], ['ticket', 'Билеты'], ['user', 'Профиль']];
    items.forEach((it, i) => {
      const cx = 30 + i * 92;
      icon(nav, it[0], cx + 12, 20, 22, i === 0 ? C.accent : C.dim);
      text(nav, it[1], cx - 10, 52, 70, { size: 10, lh: 14, color: i === 0 ? C.paper : C.dim, align: 'CENTER' });
    });
    return p;
  }

  /* ================= ЭКРАН 11. UI-KIT ================= */
  function screenUIKit(page, x0) {
    const p = frame(page, '11 · UI-кит (компоненты)', x0, 0, W, 1040, { fill: C.bg, clip: true });
    caption(p, 'ДИЗАЙН-СИСТЕМА ARTSPACE', M, 56, 600, { color: C.accent });
    text(p, 'Компоненты и токены', M, 80, 700, { font: F.h, size: 40, lh: 46, color: C.paper });
    line(p, M, 148, CW, C.line);

    // палитра
    caption(p, 'ЦВЕТ', M, 172, 200, {});
    const sw = [['#0B0B0B', 'фон'], ['#141414', 'поверхность'], ['#262626', 'линия'], ['#FFFFFF', 'текст'], ['#9C9C9C', 'вторичный'], ['#F2001B', 'акцент'], ['#F5F5F2', 'бумага']];
    sw.forEach((s, i) => {
      const x = M + i * 170;
      rect(p, x, 200, 150, 64, { fill: s[0], stroke: s[0] === '#0B0B0B' ? C.line : null });
      text(p, s[0], x, 274, 150, { size: 12, lh: 18, color: C.paper });
      text(p, s[1], x, 292, 150, { size: 11, lh: 16, color: C.dim });
    });

    // типографика
    caption(p, 'ТИПОГРАФИКА', M, 330, 200, {});
    text(p, 'Заголовок H1 · Cormorant SemiBold 56', M, 354, 900, { font: F.h, size: 56, lh: 64, color: C.paper });
    text(p, 'Заголовок H2 · Cormorant SemiBold 40', M, 436, 900, { font: F.h, size: 40, lh: 48, color: C.paper });
    text(p, 'Заголовок H3 · Cormorant SemiBold 26', M, 502, 900, { font: F.h, size: 26, lh: 34, color: C.paper });
    text(p, 'Основной текст · Lora Regular 16/26', M, 552, 900, { size: 16, lh: 26, color: C.muted });
    text(p, 'Подпись · Lora Regular 12/18, трекинг 1.6, капитель', M, 592, 900, { size: 12, lh: 18, ls: 1.6, upper: true, color: C.dim });
    text(p, '«Цитата · Lora Italic 22/33»', M, 624, 900, { font: F.bi, size: 22, lh: 33, color: C.paper });

    line(p, M, 688, CW, C.line);

    // кнопки
    caption(p, 'КНОПКИ', M, 712, 200, {});
    button(p, M, 738, 220, 52, 'Основная');
    button(p, M + 244, 738, 220, 52, 'Второстепенная', { variant: 'ghost' });
    button(p, M + 488, 738, 220, 52, 'Контурная', { variant: 'outline' });
    const dis = button(p, M + 732, 738, 220, 52, 'Недоступная', { variant: 'ghost' });
    dis.opacity = 0.4;

    // поля
    caption(p, 'ПОЛЯ ВВОДА', M, 806, 300, {});
    input(p, M, 856, 300, 'ПОЧТА', 'elizaveta@mail.ru', { h: 52, filled: true });
    input(p, M + 340, 856, 300, 'ТЕЛЕФОН · ОШИБКА', '+7 999 12', { h: 52, filled: true, error: true, msg: 'Введите номер полностью' });

    // чипы и статусы
    caption(p, 'ЧИПЫ · СТАТУСЫ', M + 700, 806, 300, {});
    chip(p, M + 700, 846, 'Все музеи', { w: 150 });
    chip(p, M + 862, 846, 'Выбрано', { w: 140, active: true });
    statusPill(p, M + 700, 906, 'ОПЛАЧЕН', 'ok');
    statusPill(p, M + 814, 906, 'ОТМЕНЁН', 'cancel');
    statusPill(p, M + 936, 906, 'АРХИВ', 'mute');
    return p;
  }

  /* ================= ЭКРАН 12. КАРТА ПУТИ ================= */
  function flowNode(p, x, y, w, h, title, sub, accent) {
    const n = frame(p, 'node:' + title, x, y, w, h, { fill: C.surface, stroke: accent ? C.accent : C.line2 });
    if (accent) rect(n, 0, 0, 3, h, { fill: C.accent });
    text(n, title, 18, 14, w - 36, { font: F.h, size: 19, lh: 24, color: C.paper });
    text(n, sub, 18, 42, w - 36, { size: 11, lh: 16, color: C.dim });
    return n;
  }
  function arrowV(p, x, y1, y2, label) {
    rect(p, x, y1, 1, y2 - y1 - 6, { fill: C.line2 });
    figma.createNodeFromSvg;
    const head = figma.createNodeFromSvg('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="7" viewBox="0 0 9 7"><path d="M0 0l9 0L4.5 7z" fill="#4A4A4A"/></svg>');
    head.name = 'arrow-head'; p.appendChild(head); head.x = x - 4; head.y = y2 - 7;
    if (label) text(p, label, x + 12, y1 + 4, 220, { size: 11, lh: 16, color: C.dim });
  }
  function arrowH(p, x1, x2, y, label) {
    rect(p, x1, y, x2 - x1 - 6, 1, { fill: C.line2 });
    const head = figma.createNodeFromSvg('<svg xmlns="http://www.w3.org/2000/svg" width="7" height="9" viewBox="0 0 7 9"><path d="M0 0l0 9L7 4.5z" fill="#4A4A4A"/></svg>');
    head.name = 'arrow-head'; p.appendChild(head); head.x = x2 - 7; head.y = y - 4;
    if (label) text(p, label, x1 + 6, y - 22, 220, { size: 11, lh: 16, color: C.dim });
  }

  function screenRoute(page, x0) {
    const p = frame(page, '12 · Карта пути', x0, 0, W, H, { fill: C.bg, clip: true });
    header(p, '');

    caption(p, 'КАРТА ПУТИ · ПОЛЬЗОВАТЕЛЬСКИЕ СЦЕНАРИИ', M, 138, 500, { color: C.accent });
    text(p, 'Путь пользователя', M, 160, 520, { font: F.h, size: 38, lh: 44, color: C.paper });
    text(p, 'Три сценария: покупка билета, личный кабинет, управление выставкой', 800, 176, 520, { size: 12, lh: 18, color: C.dim, align: 'RIGHT' });

    // левая колонка — покупка билета
    caption(p, 'СЦЕНАРИЙ 1 · ПОКУПКА БИЛЕТА', M, 226, 400, { color: C.muted });
    const steps = [
      ['Главная', 'точка входа, ближайшие выставки', false],
      ['Каталог выставок', 'фильтры: дата, музей, тип, цена', true],
      ['Страница выставки', 'сеансы, цена, расписание', false],
      ['Корзина и оплата', 'почта для билета, промокод', false],
      ['Мои билеты', 'активные / отменённые / архив', false]
    ];
    let y = 254;
    steps.forEach((s, i) => {
      flowNode(p, M, y, 520, 68, s[0], s[1], s[2]);
      if (i < steps.length - 1) {
        arrowV(p, M + 40, y + 68, y + 96, ['', 'выбрать выставку', 'купить билет', 'оплатить'][i] || '');
      }
      y += 96;
    });

    // правая колонка — кабинет и админка
    caption(p, 'СЦЕНАРИЙ 2 · АККАУНТ', 760, 226, 400, { color: C.muted });
    flowNode(p, 760, 254, 250, 68, 'Вход', 'по почте и паролю', false);
    arrowH(p, 1010, 1060, 288, '');
    flowNode(p, 1060, 254, 260, 68, 'Профиль', 'билеты подтягиваются', false);
    arrowV(p, 1190, 322, 350, '');
    flowNode(p, 1060, 350, 260, 68, 'Личные данные', 'форма с валидацией', false);
    text(p, 'Данные и билеты правятся в кабинете', 760, 352, 270, { size: 11, lh: 16, color: C.dim });

    caption(p, 'СЦЕНАРИЙ 3 · АДМИНИСТРАТОР', 760, 462, 400, { color: C.muted });
    flowNode(p, 760, 490, 250, 68, 'Админ-панель', 'роль: редактор', false);
    arrowH(p, 1010, 1060, 524, '');
    flowNode(p, 1060, 490, 260, 68, 'Редактор выставки', 'CRUD: создать, изменить, удалить', true);
    arrowV(p, 1190, 558, 586, 'публикация');
    flowNode(p, 1060, 586, 260, 68, 'Каталог', 'выставка видна посетителям', false);

    // сноска
    line(p, M, 776, CW, C.line);
    text(p, 'Ключевые экраны для проверки гипотезы: каталог и карточка выставки.', M, 796, 560, { size: 12, lh: 18, color: C.dim });
    text(p, 'Красным отмечены экраны, изменённые по результатам опроса.', 760, 796, 560, { size: 12, lh: 18, color: C.dim });
    return p;
  }

  /* ================= ЭКРАН 13. ВАРФРЕЙМ ================= */
  function wfBlock(p, x, y, w, h, fill, dashed) {
    const r = figma.createRectangle();
    p.appendChild(r);
    r.resize(w, h);
    r.x = x; r.y = y;
    r.fills = [solid(fill || '#191919')];
    if (dashed) {
      r.strokes = [solid('#3A3A3A')];
      r.strokeWeight = 1;
      r.strokeAlign = 'INSIDE';
      r.dashPattern = [4, 4];
    }
    return r;
  }
  function screenWireframe(page, x0) {
    const p = frame(page, '13 · Варфрейм', x0, 0, W, H, { fill: '#0E0E0E', clip: true });
    caption(p, 'ВАРФРЕЙМ · СТРУКТУРА ЭКРАНОВ', M, 64, 600, { color: C.accent });
    text(p, 'Каркасы ключевых экранов', M, 88, 700, { font: F.h, size: 38, lh: 44, color: C.paper });
    text(p, 'Сетка 12 колонок, контейнер 1200, шаг 8', 900, 104, 420, { size: 12, lh: 18, color: C.dim, align: 'RIGHT' });

    const panels = [
      ['Главная', 'герой + ближайшие выставки'],
      ['Каталог', 'фильтры + сетка карточек'],
      ['Выставка', 'афиша + покупка']
    ];
    panels.forEach((pan, i) => {
      const px = M + i * 400;
      const py = 156;
      frame(p, 'wf:' + pan[0], px, py, 373, 620, { fill: '#121212', stroke: '#262626' });
      const base = px; const top = py;
      // шапка
      wfBlock(p, base + 16, top + 16, 373 - 32, 28, '#1C1C1C');
      wfBlock(p, base + 16, top + 20, 60, 20, '#2A2A2A');
      wfBlock(p, base + 230, top + 22, 110, 16, '#262626');
      // контент по типу
      if (i === 0) {
        wfBlock(p, base + 16, top + 58, 341, 170, '#171717', true);
        wfBlock(p, base + 16, top + 94, 220, 18, '#2E2E2E');
        wfBlock(p, base + 16, top + 120, 260, 14, '#242424');
        wfBlock(p, base + 16, top + 144, 132, 30, '#3A3A3A');
        wfBlock(p, base + 16, top + 250, 341, 12, '#242424');
        for (let k = 0; k < 3; k++) {
          wfBlock(p, base + 16 + k * 116, top + 280, 108, 78, '#171717', true);
          wfBlock(p, base + 16 + k * 116, top + 366, 88, 10, '#262626');
          wfBlock(p, base + 16 + k * 116, top + 382, 64, 8, '#1E1E1E');
        }
      } else if (i === 1) {
        wfBlock(p, base + 16, top + 58, 341, 44, '#171717');
        for (let k = 0; k < 4; k++) wfBlock(p, base + 22 + k * 84, top + 70, 72, 20, '#242424');
        for (let row = 0; row < 2; row++) {
          for (let k = 0; k < 3; k++) {
            const cx = base + 16 + k * 116;
            const cy = top + 116 + row * 200;
            wfBlock(p, cx, cy, 108, 100, '#171717', true);
            wfBlock(p, cx, cy + 110, 92, 10, '#262626');
            wfBlock(p, cx, cy + 126, 70, 8, '#1E1E1E');
            wfBlock(p, cx, cy + 142, 108, 20, '#2A2A2A');
          }
        }
      } else {
        wfBlock(p, base + 16, top + 58, 190, 220, '#171717', true);
        wfBlock(p, base + 220, top + 58, 137, 16, '#2E2E2E');
        wfBlock(p, base + 220, top + 82, 137, 10, '#242424');
        wfBlock(p, base + 220, top + 100, 100, 10, '#242424');
        wfBlock(p, base + 220, top + 132, 137, 34, '#3A3A3A');
        wfBlock(p, base + 220, top + 174, 137, 34, '#232323');
        wfBlock(p, base + 16, top + 296, 341, 120, '#171717', true);
        wfBlock(p, base + 16, top + 430, 341, 60, '#141414');
      }
      // подвал
      wfBlock(p, base + 16, top + 540, 341, 60, '#141414');
      wfBlock(p, base + 16, top + 556, 120, 10, '#242424');
      wfBlock(p, base + 16, top + 574, 90, 8, '#1E1E1E');
      wfBlock(p, base + 250, top + 556, 107, 10, '#242424');
      // подпись
      text(p, pan[0], px, py + 636, 260, { font: F.h, size: 20, lh: 26, color: C.paper });
      text(p, pan[1], px, py + 664, 340, { size: 11, lh: 16, color: C.dim });
    });
    return p;
  }

  /* ================= СБОРКА ================= */
  if (figma.loadAllPagesAsync) await figma.loadAllPagesAsync();
  let page = null;
  for (const pg of figma.root.children) { if (pg.name.indexOf('ArtSpace · Курсовая') === 0) page = pg; }
  if (!page) page = figma.createPage();
  page.name = 'ArtSpace · Курсовая';
  if (figma.setCurrentPageAsync) await figma.setCurrentPageAsync(page); else figma.currentPage = page;
  for (const ch of page.children.slice()) ch.remove();

  // маркеры состояния: имя узла читается через REST API
  function marker(name) {
    if (true) return;
    try {
      const r = figma.createRectangle();
      r.name = String(name).slice(0, 250);
      r.resize(4, 4);
      r.x = 0; r.y = 0;
      page.appendChild(r);
    } catch (e) {}
  }
  marker('DIAG:start');
  try { SRC_LOGO = figma.getNodeByIdAsync ? await figma.getNodeByIdAsync('62:1522') : figma.getNodeById('62:1522'); } catch (e) { bootMark('LOGOERR:' + e.message); }
  try { SRC_HOME = figma.getNodeByIdAsync ? await figma.getNodeByIdAsync('62:1480') : figma.getNodeById('62:1480'); } catch (e) { bootMark('HOMEERR:' + e.message); }
  bootMark('SRC:' + (SRC_HOME ? 'home-ok' : 'home-null') + ':' + (SRC_LOGO ? 'logo-ok' : 'logo-null'));
  try {
    const all = await figma.listAvailableFontsAsync();
    const hits = all.filter(f => /Cormorant|Lora/i.test(f.fontName.family)).map(f => f.fontName.family + '/' + f.fontName.style);
    marker('FONTS:' + (hits.length ? hits.slice(0, 24).join(', ') : 'none'));
  } catch (e) {
    marker('FONTSFAIL:' + e.message);
  }
  for (const fnt of fonts) {
    try { await figma.loadFontAsync(fnt); } catch (e) { marker('FONTFAIL:' + fnt.family + '/' + fnt.style + ' — ' + e.message); }
  }
  try {
    const probe = figma.createImage(figma.base64Decode(IMAGES.wall.slice(IMAGES.wall.indexOf(',') + 1)));
    marker('IMAGE:ok:' + probe.hash.slice(0, 12));
  } catch (e) {
    marker('IMAGEFAIL:' + e.message);
  }

  const gap = 120;
  let x = 0;
  const screens = [
    [screenLogin, '00'],
    [screenHome, '01'],
    [screenCatalogA, '02'],
    [screenCatalogB, '03'],
    [screenDetail, '04'],
    [screenCart, '05'],
    [screenTickets, '06'],
    [screenProfile, '07'],
    [screenEditor, '08'],
    [screenMobile, '09'],
    [screenUIKit, '10'],
    [screenRoute, '11'],
    [screenWireframe, '12']
  ];
  for (const [fn, idx] of screens) {
    try {
      fn(page, x);
      marker('OK:' + idx);
    } catch (e) {
      marker('ERR:' + idx + ':' + (e && e.message ? e.message : String(e)) + '@' + (e && e.stack ? String(e.stack).split('\n')[1] : ''));
    }
    x += 1440 + gap;
  }

  // прототип: кликабельные переходы между экранами
  const findF = (prefix) => { for (const f of page.children) if (f.name.indexOf(prefix) === 0) return f; return null; };
  const T = { home: findF('02'), catalog: findF('04'), detail: findF('05'), cart: findF('06'), tickets: findF('07'), data: findF('08'), editor: findF('09') };
  const LINK_MAP = {
    'go:catalog': T.catalog, 'go:tickets': T.tickets, 'go:cart': T.cart, 'go:user': T.tickets, 'go:home': T.home,
    'card': T.detail,
    'btn:Войти': T.home, 'btn:Смотреть выставки': T.catalog, 'btn:Афиша на неделю': T.catalog,
    'btn:Купить билет': T.cart, 'btn:Оплатить': T.tickets, 'btn:Сохранить': T.editor,
    'btn:Удалить': T.editor, 'btn:Отмена': T.catalog
  };
  let linkOk = 0, linkFail = 0, linkErr = '';
  function applyLinks(node) {
    if (!node) return;
    const dest = LINK_MAP[node.name];
    if (dest && dest !== node) {
      let done = false;
      try {
        node.reactions = [{ trigger: { type: 'ON_CLICK' }, actions: [{ type: 'NODE', destinationId: dest.id, navigation: 'NAVIGATE', transition: null, preserveScrollPosition: false }] }];
        done = true;
      } catch (e) {
        linkErr = linkErr || (e && e.message);
        try {
          node.reactions = [{ trigger: { type: 'ON_CLICK' }, action: { type: 'NODE', destinationId: dest.id, navigation: 'NAVIGATE', transition: null } }];
          done = true;
        } catch (e2) { linkErr = linkErr || (e2 && e2.message); }
      }
      if (done) linkOk++; else linkFail++;
      if (!linkErr) linkErr = 'hasAsync=' + (typeof node.setReactionsAsync) + ' ctor=' + node.type;
    }
    if (node.children) for (const c of node.children) applyLinks(c);
  }
  for (const f of page.children.slice()) applyLinks(f);
  bootMark('LINKS:ok=' + linkOk + ' fail=' + linkFail + ' ' + linkErr.slice(0, 120));
  bootMark('B9:done:' + page.children.length);
  figma.closePlugin ? figma.closePlugin('Готово: ' + page.children.length + ' экранов') : null;
  } catch (err) {
    bootMark('FATAL:' + (err && err.message ? err.message : String(err)) + '@' + (err && err.stack ? String(err.stack).split('\n').slice(0, 3).join('|') : ''));
    try { figma.notify('ArtSpace: ' + (err && err.message), { error: true }); } catch (e) {}
  }
})();
