/* Lilach Ceramics: landing-page concept (fictional business). No dependencies. */
(function () {
  'use strict';

  var EN = /[?&]lang=en\b/.test(location.search);
  var IMG = '/concepts/lilach/img/';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var mqMobile = window.matchMedia('(max-width: 760px)');
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.min(b === undefined ? 1 : b, Math.max(a || 0, v)); };
  var PRICE = 148;

  /* ---------- copy ---------- */
  var T = {
    bar: '<b>Landing-page concept</b> · built by SDmarketing<span class="more">. Lilach Ceramics is a fictional business.</span>',
    back: 'Back to the site', switch: 'עברית',
    brandSub: 'Handmade ceramics', navLabel: 'Navigation',
    nav1: 'The glazes', nav2: 'How it’s made', nav3: 'Order', cartLabel: 'Shopping bag',
    heroAlt: 'A terracotta-glazed ceramic mug of hot coffee',
    eyebrow: 'Ceramics studio · Tel Aviv',
    h1: 'One mug.<br><em>Made by hand.</em>',
    lead: 'Stoneware mugs, thrown on the wheel and fired twice in the kiln. No two come out the same.',
    cta1: 'Choose a mug', cta2: 'See the glazes',
    tagK: 'Morning mug', tagV: '350 ml', tagS: 'Stoneware · dishwasher-safe', cue: 'Scroll',
    gEyebrow: 'The glazes', gTitle: 'The colour', switchLabel: 'Choose a glaze', stat: 'Two firings in the kiln',
    cEyebrow: 'How it’s made', cTitle: 'Four weeks from a lump of clay to a mug.',
    c1t: 'Thrown on the wheel', c1p: 'Each mug starts as a lump of clay and takes its shape on the wheel.',
    c2t: 'Handle and drying', c2p: 'The handle is pulled by hand and joined to the mug, then it dries slowly for a week.',
    c3t: 'First firing', c3p: 'The clay is fired once and gets hard enough to take a glaze.',
    c4t: 'Glaze and second firing', c4p: 'The glaze goes on by hand and the mug goes back into the kiln, up to 1,240°.',
    oEyebrow: 'Order', oTitle: 'Morning mug', oVat: 'VAT included',
    oDesc: '350 ml, stoneware in a glossy glaze. The rim and foot are left unglazed. Dishwasher and microwave safe.',
    oGlaze: 'Glaze', qtyLabel: 'Quantity', less: 'Fewer', more: 'More', add: 'Add to bag',
    n1: 'Ships within 5 business days, wrapped in recycled paper',
    n2: 'Every mug is handmade, so the colour varies a little from mug to mug',
    sdEyebrow: 'About this concept', sdTitle: 'Want a page like this for your business?',
    sdP: 'I built this page as a concept: a one-product shop where scrolling tells the product’s story and ordering happens without leaving the page. A page like this works for any product worth seeing up close.',
    sdBtn: 'Talk to Shay on WhatsApp',
    foot: 'A concept by <a href="/en/">SDmarketing</a>. The business, product and price on this page are an example, not a real client. Images were made with AI.',
    cartT: 'Your bag', close: 'Close', total: 'Total', pay: 'Continue to checkout',
    payNote: 'This is where the customer goes to checkout. And if they close the page halfway? An hour later an email goes out reminding them about the mug still in their bag.',
    payLink: 'See Lilach’s abandoned-cart email'
  };
  var HREF = EN
    ? { back: '/en/projects', switch: '/concepts/lilach-ceramics', cartDemo: '/en/automations#demo-05-abandoned-cart' }
    : null;
  var S = EN ? {
    empty: 'Your bag is empty.', remove: 'Remove', added: 'Added to bag', mug: 'Morning mug', glaze: 'glaze', qty: 'Qty',
    wa: 'Hi Shay, I saw the Lilach Ceramics concept on your site and I’d like a page like this for my business'
  } : {
    empty: 'הסל ריק.', remove: 'הסרה', added: 'נוסף לסל', mug: 'ספל בוקר', glaze: 'זיגוג', qty: 'כמות',
    wa: 'היי שי, ראיתי באתר את הקונספט של לילך קרמיקה ואשמח לדף כזה לעסק שלי'
  };

  /* ---------- glazes (add one here and drop its images into /img) ---------- */
  var GLAZES = [
    { id: 'terracotta', he: 'טרקוטה', en: 'Terracotta', c: '#B4502A', accent: '#E08A5C', deep: '#3A170B', tint: 'rgba(140,52,20,.62)',
      sub: { he: 'גוון של אדמה שרופה. איפה שהזיגוג עבה יותר, בתחתית הספל, הוא נהיה כהה יותר.',
             en: 'The colour of fired earth. Where the glaze runs thicker, near the foot, it turns darker.' } },
    { id: 'olive', he: 'זית', en: 'Olive', c: '#66703A', accent: '#B9C47A', deep: '#1E2410', tint: 'rgba(58,72,24,.62)',
      sub: { he: 'ירוק עמוק, שנהיה בהיר יותר איפה שהזיגוג דק: על השפה ועל הקצוות של הידית.',
             en: 'A deep green that turns lighter where the glaze is thin: at the rim and along the handle.' } }
  ];
  var gName = function (g) { return EN ? g.en : g.he; };

  var CARDS = [
    { key: 'rim', n: '01', anchor: [0.5, 0.385],
      t: { he: 'שפה בלי זיגוג', en: 'Unglazed rim' }, p: { he: 'החימר המנוקד נשאר חשוף, נעים לשפתיים.', en: 'The speckled clay is left bare, soft on the lips.' },
      pos: { rtl: ['left', 0.1, 0.27], ltr: ['right', 0.1, 0.27] } },
    { key: 'glaze', n: '02', anchor: [0.435, 0.6],
      t: { he: 'זיגוג {g}', en: '{g} glaze' }, p: { he: 'שכבה מבריקה שנמרחת ביד.', en: 'A glossy coat, brushed on by hand.' },
      pos: { rtl: ['left', 0.08, 0.55], ltr: ['left', 0.08, 0.55] } },
    { key: 'handle', n: '03', anchor: [0.672, 0.47],
      t: { he: 'ידית שנמשכת ביד', en: 'Hand-pulled handle' }, p: { he: 'מאותו גוש חימר של הספל עצמו.', en: 'From the same lump of clay as the mug.' },
      pos: { rtl: ['right', 0.08, 0.5], ltr: ['right', 0.08, 0.5] } },
    { key: 'foot', n: '04', anchor: [0.46, 0.83],
      t: { he: 'חימר אבנית', en: 'Stoneware clay' }, p: { he: 'נשרף בחום של 1,240 מעלות. מתאים למדיח.', en: 'Fired at 1,240°, dishwasher-safe.' },
      pos: { rtl: ['right', 0.12, 0.72], ltr: ['left', 0.12, 0.74] } }
  ];

  /* ---------- language ---------- */
  if (EN) {
    document.documentElement.lang = 'en';
    document.documentElement.dir = 'ltr';
    document.title = 'Lilach Ceramics · landing-page concept | SDmarketing';
    var md = $('meta[name="description"]'); if (md) md.content = 'A landing-page concept for a ceramics studio: the mug is revealed as you scroll, the glaze changes the scene, and ordering happens on the same page.';
    $$('[data-t]').forEach(function (el) { var k = el.getAttribute('data-t'); if (T[k] != null) el.innerHTML = T[k]; });
    $$('[data-t-aria]').forEach(function (el) { var k = el.getAttribute('data-t-aria'); if (T[k] != null) el.setAttribute('aria-label', T[k]); });
    $$('[data-t-alt]').forEach(function (el) { var k = el.getAttribute('data-t-alt'); if (T[k] != null) el.alt = T[k]; });
    $$('[data-href]').forEach(function (el) { var k = el.getAttribute('data-href'); if (HREF[k]) el.href = HREF[k]; });
    var sw = $('[data-href="switch"]'); if (sw) sw.setAttribute('lang', 'he');
  }
  var wa = $('[data-wa-shay]');
  if (wa) wa.href = 'https://wa.me/972526203423?text=' + encodeURIComponent(S.wa);

  /* ---------- theme ---------- */
  var root = document.documentElement;
  function theme(g) {
    root.style.setProperty('--accent', g.accent);
    root.style.setProperty('--accent-deep', g.deep);
    root.style.setProperty('--tint', g.tint);
    var m = $('meta[name="theme-color"]'); if (m) m.content = g.deep;
  }
  theme(GLAZES[0]);

  /* ---------- object-fit: cover mapping (image fraction -> element px) ---------- */
  function cover(W, H, nw, nh) {
    var s = Math.max(W / nw, H / nh);
    return { s: s, ox: (W - nw * s) / 2, oy: (H - nh * s) / 2, nw: nw, nh: nh,
      pt: function (fx, fy) { return [this.ox + fx * nw * s, this.oy + fy * nh * s]; },
      k: nh * s / 1080 };
  }
  // the mobile crop keeps the full height and the mug centred, so fractions match on both
  function natural() { return mqMobile.matches ? [900, 824] : [1920, 1080]; }
  function fx(f) { return mqMobile.matches ? (f * 1920 - 370) / 1180 : f; }

  /* ---------- steam ---------- */
  var sprite = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,248,240,1)'); g.addColorStop(.45, 'rgba(255,245,235,.45)'); g.addColorStop(1, 'rgba(255,240,230,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c;
  })();

  function Steam(canvas) {
    var ctx = canvas.getContext('2d'), parts = [], map, W, H, dpr, on = false, last = 0, raf = 0;
    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      W = canvas.clientWidth; H = canvas.clientHeight;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      var n = natural(); map = cover(W, H, n[0], n[1]);
    }
    function spawn(age) {
      var k = map.k, c = map.pt(fx(0.5), 0.375);
      return { x: c[0] + (Math.random() - .5) * 230 * k, y: c[1] - Math.random() * 10 * k, t: age || 0,
        life: 3.2 + Math.random() * 2.6, vy: (26 + Math.random() * 22) * k, ph: Math.random() * 6.28,
        sw: (8 + Math.random() * 16) * k, r0: (26 + Math.random() * 20) * k, r1: (120 + Math.random() * 90) * k };
    }
    function frame(now) {
      raf = 0; if (!on) return;
      var dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
      while (parts.length < 46) parts.push(spawn(Math.random() * 4));
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i]; p.t += dt;
        if (p.t >= p.life) { parts[i] = spawn(); continue; }
        var u = p.t / p.life, r = p.r0 + (p.r1 - p.r0) * u;
        var x = p.x + Math.sin(p.t * 1.3 + p.ph) * p.sw * (0.4 + u) + u * u * 40 * map.k;
        var y = p.y - p.vy * p.t;
        ctx.globalAlpha = Math.sin(Math.PI * Math.min(1, u * 1.15)) * 0.085 * (1 - u * .4);
        ctx.drawImage(sprite, x - r, y - r * 1.2, r * 2, r * 2.4);
      }
      raf = requestAnimationFrame(frame);
    }
    this.size = size;
    this.run = function (v) {
      if (reduce) return;
      on = v; if (on && !raf) { last = 0; raf = requestAnimationFrame(frame); }
      if (!on) ctx.clearRect(0, 0, W || 0, H || 0);
    };
    size();
  }
  var steams = [];
  function addSteam(canvas, section) {
    if (!canvas || reduce) return;
    var s = new Steam(canvas); steams.push(s);
    new IntersectionObserver(function (e) { s.run(e[0].isIntersecting); }).observe(section);
  }

  /* ---------- nav ---------- */
  var nav = $('[data-nav]'), bar = $('.cbar');

  /* ---------- hero ---------- */
  var hero = $('[data-hero]'), scene = $('[data-hero-scene]'), copy = $('[data-hero-copy]'), tag = $('[data-hero-tag]'), cue = $('[data-cue]');

  /* scroll-scrubbed video: frames cut from an AI clip, drawn to a canvas */
  var FR = { n: 86, w: 1280, h: 732, src: function (i) { return '/concepts/lilach/frames/f' + ('00' + (i + 1)).slice(-3) + '.webp'; } };
  var fc = $('[data-frames]'), fx2 = fc.getContext('2d'), frames = [], want = 0, drawn = -1, fW = 0, fH = 0, fdpr = 1;
  function sizeFrames() {
    fdpr = Math.min(window.devicePixelRatio || 1, 2);
    fW = fc.clientWidth; fH = fc.clientHeight;
    fc.width = Math.round(fW * fdpr); fc.height = Math.round(fH * fdpr); drawn = -1;
  }
  function drawFrame(p) {
    var i = Math.round(p * (FR.n - 1)), k = i;
    while (k > 0 && !(frames[k] && frames[k].complete && frames[k].naturalWidth)) k--;
    var im = frames[k]; if (!im || !im.naturalWidth) return;
    // on desktop the mug starts off to the side of the headline, then slides to the centre
    var q = mqMobile.matches ? 1 : clamp(p / .45), extra = mqMobile.matches ? 0 : .22 * (1 - q);
    var mob = mqMobile.matches;
    // phones: the landscape clip sits in the upper part of the screen instead of being cropped to a sliver
    var s = mob ? Math.max(fW / FR.w, fH * .62 / FR.h) : Math.max(fW / FR.w, fH / FR.h) * (1 + extra), dw = FR.w * s, dh = FR.h * s;
    var dx = (fW - dw) / 2 + (EN ? 1 : -1) * (dw - fW) / 2 * (1 - q) * .95, dy = mob ? fH * .05 : (fH - dh) / 2;
    var key = k + ':' + dx.toFixed(1) + ':' + s.toFixed(4);
    if (key === drawn) return; drawn = key;
    fx2.setTransform(fdpr, 0, 0, fdpr, 0, 0);
    if (mob) { fx2.fillStyle = '#0d0805'; fx2.fillRect(0, 0, fW, fH); }
    fx2.drawImage(im, dx, dy, dw, dh);
    if (mob) {
      var g1 = fx2.createLinearGradient(0, dy + dh * .7, 0, dy + dh);
      g1.addColorStop(0, 'rgba(13,8,5,0)'); g1.addColorStop(1, '#0d0805');
      fx2.fillStyle = g1; fx2.fillRect(0, dy, fW, dh + 1);
      var g0 = fx2.createLinearGradient(0, dy, 0, dy + dh * .12);
      g0.addColorStop(0, '#0d0805'); g0.addColorStop(1, 'rgba(13,8,5,0)');
      fx2.fillStyle = g0; fx2.fillRect(0, 0, fW, dy + dh * .12);
    }
    fc.classList.add('ready');
  }
  (function load() {
    var order = [0]; for (var i = 1; i < FR.n; i++) order.push(i);
    var next = 0, busy = 0;
    function pump() {
      while (busy < 6 && next < order.length) {
        var idx = order[next++], im = new Image(); busy++;
        im.decoding = 'async';
        im.onload = im.onerror = function () { busy--; drawn = -1; drawFrame(progress(hero)); pump(); };
        im.src = FR.src(idx); frames[idx] = im;
      }
    }
    pump();
  })();

  function progress(sec) {
    var r = sec.getBoundingClientRect(), span = r.height - window.innerHeight;
    return span > 0 ? clamp(-r.top / span) : 0;
  }
  function heroFrame() {
    var p = progress(hero);
    var e = 1 - Math.pow(1 - p, 2);
    drawFrame(p);
    var c = clamp((p - .12) / .26);
    copy.style.opacity = (1 - c).toFixed(3);
    copy.style.transform = 'translate3d(0,' + (-60 * c).toFixed(1) + 'px,0)';
    copy.style.visibility = c >= 1 ? 'hidden' : '';
    var t = clamp((p - .38) / .2) * (1 - clamp((p - .9) / .1));
    tag.style.opacity = t.toFixed(3);
    tag.style.transform = 'translate3d(0,' + (20 * (1 - t)).toFixed(1) + 'px,0)';
    cue.style.opacity = p > .02 ? 0 : 1;
  }

  /* ---------- glazes ---------- */
  var gSec = $('[data-glazes]'), gBg = $('[data-g-bg]'), gName_ = $('[data-g-name]'), gSub = $('[data-g-sub]');
  var cardsBox = $('[data-cards]'), gSwitch = $('[data-g-switch]');
  gSec.style.setProperty('--g-count', GLAZES.length);
  addSteam($('[data-steam-g]'), gSec);

  var bgs = GLAZES.map(function (g, i) {
    var pic = document.createElement('picture');
    pic.innerHTML = '<source media="(max-width: 760px)" srcset="' + IMG + g.id + '-m.webp"><img src="' + IMG + g.id + '.webp" width="1920" height="1080" alt="" loading="' + (i ? 'lazy' : 'eager') + '" decoding="async">';
    gBg.appendChild(pic); return pic.querySelector('img');
  });
  var tabs = GLAZES.map(function (g, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'tab'); b.style.setProperty('--c', g.c);
    b.innerHTML = '<i></i>' + gName(g) + '<span class="bar"><span></span></span>';
    b.addEventListener('click', function () {
      var span = gSec.offsetHeight - window.innerHeight;
      window.scrollTo({ top: gSec.offsetTop + span * (i + .55) / GLAZES.length, behavior: reduce ? 'auto' : 'smooth' });
    });
    gSwitch.appendChild(b); return b;
  });

  var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('class', 'wire'); svg.setAttribute('aria-hidden', 'true');
  cardsBox.parentNode.insertBefore(svg, cardsBox);
  var cards = CARDS.map(function (c) {
    var el = document.createElement('div');
    el.className = 'card glass';
    el.innerHTML = '<img alt="" width="64" height="64"><div><span class="n">' + c.n + '</span><h3></h3><p></p></div>';
    cardsBox.appendChild(el);
    var g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
    g.innerHTML = '<path/><circle class="halo" r="6"/><circle r="3.5"/>';
    svg.appendChild(g);
    return { d: c, el: el, g: g };
  });

  function placeCards() {
    var W = gSec.querySelector('.pin').clientWidth, H = window.innerHeight;
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    if (mqMobile.matches) { cards.forEach(function (c) { c.el.style.cssText = ''; }); return; }
    var n = natural(), map = cover(W, H, n[0], n[1]), dir = EN ? 'ltr' : 'rtl';
    cards.forEach(function (c) {
      var p = c.d.pos[dir];
      c.el.style.cssText = (p[0] === 'left' ? 'left:' : 'right:') + (p[1] * 100) + '%;top:' + (p[2] * 100) + '%';
      var r = c.el.getBoundingClientRect(), pr = gSec.querySelector('.pin').getBoundingClientRect();
      var a = map.pt(fx(c.d.anchor[0]), c.d.anchor[1]);
      var leftSide = (r.left + r.width / 2 - pr.left) < a[0];
      var sx = leftSide ? r.right - pr.left : r.left - pr.left, sy = r.top - pr.top + r.height / 2;
      var mx = (sx + a[0]) / 2;
      c.g.querySelector('path').setAttribute('d', 'M' + sx + ' ' + sy + ' C' + mx + ' ' + sy + ' ' + mx + ' ' + a[1] + ' ' + a[0] + ' ' + a[1]);
      c.g.querySelectorAll('circle').forEach(function (ci) { ci.setAttribute('cx', a[0]); ci.setAttribute('cy', a[1]); });
    });
  }

  var cur = -1;
  function setGlaze(i) {
    if (i === cur) return;
    var g = GLAZES[i]; cur = i;
    theme(g);
    bgs.forEach(function (im, j) { im.classList.toggle('on', j === i); });
    gName_.textContent = gName(g) + '.';
    gName_.classList.remove('swap'); void gName_.offsetWidth; gName_.classList.add('swap');
    gSub.textContent = EN ? g.sub.en : g.sub.he;
    tabs.forEach(function (b, j) { b.setAttribute('aria-selected', j === i ? 'true' : 'false'); b.tabIndex = j === i ? 0 : -1; });
    cards.forEach(function (c) {
      c.el.classList.remove('in'); c.g.classList.remove('in');
      c.el.querySelector('img').src = IMG + g.id + '-' + c.d.key + '.webp';
      c.el.querySelector('h3').textContent = (EN ? c.d.t.en : c.d.t.he).replace('{g}', gName(g));
      c.el.querySelector('p').textContent = EN ? c.d.p.en : c.d.p.he;
    });
  }
  function glazeFrame() {
    var p = progress(gSec), n = GLAZES.length, f = p * n;
    var i = Math.min(n - 1, Math.floor(f)), sub = f - i;
    if (i === n - 1) sub = clamp(sub * 1.6);
    setGlaze(i);
    var mob = mqMobile.matches, active = Math.min(3, Math.floor((sub - .06) / .2));
    cards.forEach(function (c, k) {
      var on = mob ? k === active : sub > .06 + k * .11;
      c.el.classList.toggle('in', on); c.g.classList.toggle('in', on && !mob);
    });
    tabs.forEach(function (b, j) { b.querySelector('.bar span').style.width = (clamp(f - j) * 100) + '%'; });
  }
  setGlaze(0);

  /* ---------- scroll loop ---------- */
  var ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var bh = bar ? bar.offsetHeight : 0;
      nav.style.top = Math.max(0, bh - window.scrollY) + 'px';
      nav.classList.toggle('is-stuck', window.scrollY > bh);
      heroFrame(); glazeFrame();
    });
  }
  function onResize() { steams.forEach(function (s) { s.size(); }); sizeFrames(); placeCards(); onScroll(); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(placeCards);
  window.addEventListener('load', onResize);
  sizeFrames(); placeCards(); onScroll();

  /* ---------- reveal ---------- */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (es) {
    es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
  }, { rootMargin: '0px 0px -12% 0px' }) : null;
  $$('.craft h2, .steps li, .o-img, .o-panel, .sd .wrap').forEach(function (el, i) {
    if (!io || reduce) return;
    el.classList.add('reveal');
    if (el.matches('.steps li')) el.style.transitionDelay = ($$('.steps li').indexOf(el) * 90) + 'ms';
    io.observe(el);
  });

  /* ---------- order ---------- */
  var oGlaze = 0, qty = 1, cart = [];
  var oImg = $('[data-o-img]'), oName = $('[data-o-gname]'), swBox = $('[data-o-swatches]'), qOut = $('[data-qty-val]');
  swBox.setAttribute('role', 'radiogroup'); swBox.setAttribute('aria-label', EN ? 'Glaze' : 'זיגוג');
  var sws = GLAZES.map(function (g, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.setAttribute('role', 'radio'); b.style.setProperty('--c', g.c);
    b.setAttribute('aria-label', gName(g)); b.title = gName(g);
    b.addEventListener('click', function () { pickOrder(i); });
    swBox.appendChild(b); return b;
  });
  function pickOrder(i) {
    oGlaze = i; var g = GLAZES[i];
    sws.forEach(function (b, j) { b.setAttribute('aria-checked', j === i ? 'true' : 'false'); });
    oName.textContent = gName(g);
    if (cur !== -1) theme(g);
    $('.o-img').style.background = g.deep;
    var src = IMG + g.id + '-m.webp';
    if (oImg.getAttribute('src') !== src) {
      oImg.classList.add('fade');
      setTimeout(function () { oImg.src = src; oImg.onload = function () { oImg.classList.remove('fade'); }; }, reduce ? 0 : 220);
    }
  }
  pickOrder(0);
  $$('[data-qty]').forEach(function (b) {
    b.addEventListener('click', function () { qty = clamp(qty + +b.getAttribute('data-qty'), 1, 9); qOut.textContent = qty; });
  });

  var count = $('[data-cart-count]'), body = $('[data-cart-body]'), total = $('[data-cart-total]');
  var nis = function (v) { return '₪' + v.toLocaleString(EN ? 'en-US' : 'he-IL'); };
  function renderCart() {
    var n = 0, sum = 0;
    body.innerHTML = '';
    if (!cart.length) body.innerHTML = '<p class="d-empty">' + S.empty + '</p>';
    cart.forEach(function (it, idx) {
      var g = GLAZES[it.g]; n += it.q; sum += it.q * PRICE;
      var row = document.createElement('div'); row.className = 'line';
      row.innerHTML = '<img src="' + IMG + g.id + '-rim.webp" alt="" width="64" height="64"><div><h3>' + S.mug + '</h3><p>' +
        S.glaze + ' ' + gName(g) + ' · ' + S.qty + ' ' + it.q + '</p><button class="rm" type="button">' + S.remove + '</button></div><b>' + nis(it.q * PRICE) + '</b>';
      row.querySelector('.rm').addEventListener('click', function () { cart.splice(idx, 1); renderCart(); });
      body.appendChild(row);
    });
    total.textContent = nis(sum);
    count.textContent = n; count.hidden = !n;
    $('[data-pay]').disabled = !n;
  }
  renderCart();

  var addBtn = $('[data-add]');
  addBtn.addEventListener('click', function () {
    var ex = cart.filter(function (it) { return it.g === oGlaze; })[0];
    if (ex) ex.q = Math.min(9, ex.q + qty); else cart.push({ g: oGlaze, q: qty });
    renderCart();
    var cb = $('[data-cart-open]'); cb.classList.remove('bump'); void cb.offsetWidth; cb.classList.add('bump');
    var lbl = addBtn.querySelector('span'), orig = lbl.textContent;
    addBtn.classList.add('done'); lbl.textContent = S.added;
    setTimeout(function () { addBtn.classList.remove('done'); lbl.textContent = orig; }, 1600);
    setTimeout(openCart, reduce ? 0 : 350);
  });

  /* ---------- drawer ---------- */
  var drawer = $('[data-drawer]'), scrim = $('[data-scrim]'), lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    drawer.hidden = false; scrim.hidden = false;
    document.body.style.overflow = 'hidden';
    $('[data-cart-close]').focus();
  }
  function closeCart() {
    drawer.hidden = true; scrim.hidden = true;
    document.body.style.overflow = '';
    $('[data-pay-note]').hidden = true;
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $('[data-cart-open]').addEventListener('click', openCart);
  $('[data-cart-close]').addEventListener('click', closeCart);
  scrim.addEventListener('click', closeCart);
  document.addEventListener('keydown', function (e) {
    if (drawer.hidden) return;
    if (e.key === 'Escape') { closeCart(); return; }
    if (e.key === 'Tab') {
      var f = $$('button:not([disabled]), a[href]', drawer).filter(function (x) { return x.offsetParent; });
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  $('[data-pay]').addEventListener('click', function () {
    var note = $('[data-pay-note]'); note.hidden = false; note.querySelector('a').focus();
  });
})();
