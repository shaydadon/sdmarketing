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

  /* ---------- the stage: one pinned scene driven by scroll ----------
     0.00-0.12  headline, then it lifts away
     0.03-0.47  camera orbit around the terracotta mug (frames td/001-121)
     0.22-0.47  "the colour: terracotta" and its four cards
     0.47-0.57  a burst of steam; on the same camera angle the mug becomes olive
     0.53-0.94  the camera orbits back around the olive mug (frames od/121-049)
     0.60-1.00  "the colour: olive" and its cards                                    */
  var stage = $('[data-stage]'), copy = $('[data-hero-copy]'), cue = $('[data-cue]');
  var gHead = $('[data-g-head]'), gName_ = $('[data-g-name]'), gSub = $('[data-g-sub]'), gFoot = $('[data-g-foot]');
  var shSide = $('[data-shade-side]'), shG = $('[data-shade-g]');
  var SWAP = .52;
  var PH = [
    { set: 't', from: 1, to: 121, p0: .03, p1: .47, cards: [.24, .46], hold: .45 },
    { set: 'o', from: 121, to: 49, p0: .55, p1: .94, cards: [.62, 1.01], hold: .86 }
  ];
  var lin = function (p, a, b) { return clamp((p - a) / (b - a)); };
  var bell = function (p, c, w) { var d = Math.abs(p - c) / w; return d >= 1 ? 0 : .5 + .5 * Math.cos(Math.PI * d); };

  function progress(sec) {
    var r = sec.getBoundingClientRect(), span = r.height - window.innerHeight;
    return span > 0 ? clamp(-r.top / span) : 0;
  }

  /* frames: desktop gets the landscape clips, phones the vertical ones */
  var fc = $('[data-frames]'), fx = fc.getContext('2d'), fW = 0, fH = 0, fdpr = 1, dev = null, cache = {}, drawnKey = '';
  function fsrc(set, n) { return '/concepts/lilach/frames/' + set + dev + '/' + ('00' + n).slice(-3) + '.webp'; }
  function img(set, n) {
    var k = set + n, im = cache[k];
    if (!im) { im = cache[k] = new Image(); im.decoding = 'async'; im.onload = function () { drawnKey = ''; render(); }; im.src = fsrc(set, n); }
    return im;
  }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  function preload() {
    // terracotta first, in order; then the olive orbit; a few at a time
    var list = [], i;
    for (i = 1; i <= 121; i++) list.push(['t', i]);
    for (i = 121; i >= 49; i--) list.push(['o', i]);
    var next = 0, busy = 0, mine = dev;
    (function pump() {
      while (busy < 6 && next < list.length) {
        var it = list[next++], k = it[0] + it[1];
        if (cache[k]) continue;
        busy++;
        var im = cache[k] = new Image(); im.decoding = 'async';
        im.onload = im.onerror = function () { busy--; if (mine === dev) { drawnKey = ''; render(); pump(); } };
        im.src = fsrc(it[0], it[1]);
      }
    })();
  }
  function sizeFrames() {
    fdpr = Math.min(window.devicePixelRatio || 1, 2);
    fW = fc.clientWidth; fH = fc.clientHeight;
    fc.width = Math.round(fW * fdpr); fc.height = Math.round(fH * fdpr); drawnKey = '';
    var want = mqMobile.matches ? 'm' : 'd';
    if (want !== dev) { dev = want; cache = {}; preload(); }
  }
  function frameFor(set, n) {
    // nearest loaded frame, looking back along the clip
    var step = set === 't' ? -1 : 1, lim = set === 't' ? 1 : 121;
    for (var k = n; set === 't' ? k >= lim : k <= lim; k += step) { var im = cache[set + k]; if (ready(im)) return im; }
    return null;
  }
  function drawImg(im, p, alpha) {
    var mob = mqMobile.matches, nw = im.naturalWidth, nh = im.naturalHeight;
    // desktop: at the very start the mug sits beside the headline, then slides to the centre
    var q = mob ? 1 : lin(p, 0, .12), extra = mob ? .04 : .2 * (1 - q);
    // phones: the vertical clip is shown at screen width (it is shot close), its bottom fading into the page
    var s = mob ? Math.max(fW / nw, fH * .8 / nh) : Math.max(fW / nw, fH / nh) * (1 + extra), dw = nw * s, dh = nh * s;
    var dx = (fW - dw) / 2 + (mob ? 0 : (EN ? 1 : -1) * (dw - fW) / 2 * (1 - q) * .95);
    var dy = mob ? Math.min(56, fH - dh) : (fH - dh) / 2;
    fx.globalAlpha = alpha;
    fx.drawImage(im, dx, dy, dw, dh);
    fx.globalAlpha = 1;
    if (mob) {
      var g = fx.createLinearGradient(0, dy + dh - 140, 0, dy + dh);
      g.addColorStop(0, 'rgba(13,8,5,0)'); g.addColorStop(1, '#0d0805');
      fx.fillStyle = g; fx.fillRect(0, dy + dh - 140, fW, fH);
      var g2 = fx.createLinearGradient(0, dy, 0, dy + 60);
      g2.addColorStop(0, '#0d0805'); g2.addColorStop(1, 'rgba(13,8,5,0)');
      fx.fillStyle = g2; fx.fillRect(0, 0, fW, dy + 60);
    }
  }

  /* steam burst between the glazes */
  var sc = $('[data-steam]'), sx = sc.getContext('2d'), puffs = [], burst = 0, sW = 0, sH = 0, sdpr = 1, sRaf = 0, sLast = 0;
  var sprite = (function () {
    var c = document.createElement('canvas'); c.width = c.height = 128;
    var x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
    g.addColorStop(0, 'rgba(255,248,240,1)'); g.addColorStop(.45, 'rgba(255,245,235,.45)'); g.addColorStop(1, 'rgba(255,240,230,0)');
    x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c;
  })();
  function sizeSteam() {
    sdpr = Math.min(window.devicePixelRatio || 1, 1.5);
    sW = sc.clientWidth; sH = sc.clientHeight; sc.width = Math.round(sW * sdpr); sc.height = Math.round(sH * sdpr);
  }
  function puff() {
    var u = Math.min(sW, sH);
    return { x: sW * (.5 + (Math.random() - .5) * .22), y: sH * .46 + (Math.random() - .3) * u * .12,
      vy: u * (.12 + Math.random() * .14), vx: (Math.random() - .5) * u * .08, t: 0, life: 1.6 + Math.random() * 1.6,
      r0: u * (.08 + Math.random() * .06), r1: u * (.5 + Math.random() * .45) };
  }
  function steamFrame(now) {
    sRaf = 0;
    var dt = Math.min(.05, (now - (sLast || now)) / 1000); sLast = now;
    sx.setTransform(sdpr, 0, 0, sdpr, 0, 0); sx.clearRect(0, 0, sW, sH);
    var want = Math.round(46 * burst);
    while (puffs.length < want) puffs.push(puff());
    for (var i = puffs.length - 1; i >= 0; i--) {
      var p = puffs[i]; p.t += dt;
      if (p.t >= p.life) { if (puffs.length > want) puffs.splice(i, 1); else puffs[i] = puff(); continue; }
      var u = p.t / p.life, r = p.r0 + (p.r1 - p.r0) * Math.sqrt(u);
      sx.globalAlpha = Math.sin(Math.PI * u) * (mqMobile.matches ? .06 : .1) * Math.min(1, burst * 1.4);
      sx.drawImage(sprite, p.x + p.vx * p.t - r, p.y - p.vy * p.t - r, r * 2, r * 2);
    }
    if ((puffs.length || burst > .01) && !reduce) sRaf = requestAnimationFrame(steamFrame); else sx.clearRect(0, 0, sW, sH);
  }
  function setBurst(v) { burst = v; if (v > .01 && !sRaf && !reduce) { sLast = 0; sRaf = requestAnimationFrame(steamFrame); } }

  /* headline per glaze, cards and the glaze pills */
  var cardsBox = $('[data-cards]'), gSwitch = $('[data-g-switch]');
  var cards = CARDS.map(function (c) {
    var el = document.createElement('div');
    el.className = 'card glass';
    el.innerHTML = '<img alt="" width="64" height="64"><div><span class="n">' + c.n + '</span><h3></h3><p></p></div>';
    cardsBox.appendChild(el);
    return { d: c, el: el };
  });
  function placeCards() {
    var dir = EN ? 'ltr' : 'rtl';
    cards.forEach(function (c) {
      if (mqMobile.matches) { c.el.style.cssText = ''; return; }
      var p = c.d.pos[dir];
      c.el.style.cssText = (p[0] === 'left' ? 'left:' : 'right:') + (p[1] * 100) + '%;top:' + (p[2] * 100) + '%';
    });
  }
  var preview = -1, hoverT = 0;
  var tabs = GLAZES.map(function (g, i) {
    var b = document.createElement('button');
    b.type = 'button'; b.style.setProperty('--c', g.c);
    b.innerHTML = '<i></i>' + gName(g) + '<span class="bar"><span></span></span>';
    b.addEventListener('click', function () {
      preview = -1;
      var span = stage.offsetHeight - window.innerHeight;
      window.scrollTo({ top: stage.offsetTop + span * PH[i].hold, behavior: reduce ? 'auto' : 'smooth' });
    });
    // hovering a glaze shows it right away; leaving goes back to where the scroll is
    b.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') { preview = i; hoverT = performance.now(); render(); } });
    b.addEventListener('pointerleave', function () { if (preview !== -1) { preview = -1; render(); } });
    gSwitch.appendChild(b); return b;
  });

  var cur = -1;
  function setGlaze(i) {
    if (i === cur) return;
    var g = GLAZES[i], first = cur === -1; cur = i;
    theme(g);
    gName_.textContent = gName(g) + '.';
    if (!first) { gName_.classList.remove('swap'); void gName_.offsetWidth; gName_.classList.add('swap'); }
    gSub.textContent = EN ? g.sub.en : g.sub.he;
    tabs.forEach(function (b, j) { b.setAttribute('aria-pressed', j === i ? 'true' : 'false'); });
    cards.forEach(function (c) {
      c.el.querySelector('img').src = IMG + g.id + '-' + c.d.key + '.webp';
      c.el.querySelector('h3').textContent = (EN ? c.d.t.en : c.d.t.he).replace('{g}', gName(g));
      c.el.querySelector('p').textContent = EN ? c.d.p.en : c.d.p.he;
    });
  }

  function render() {
    var p = progress(stage), mob = mqMobile.matches;
    var gi = preview !== -1 ? preview : (p < SWAP ? 0 : 1), ph = PH[gi];

    // video frame for this scroll position (a hover preview shows the other glaze on the shared camera angle)
    var t = preview !== -1 ? (preview === 0 ? 1 : 0) : lin(p, ph.p0, ph.p1);
    var n = Math.round(ph.from + (ph.to - ph.from) * t);
    if (preview !== -1) n = 121;
    var im = frameFor(ph.set, n), key = (im ? im.src : '') + '|' + (p < .13 ? p.toFixed(3) : 'c') + '|' + fW;
    if (im && key !== drawnKey) {
      drawnKey = key;
      fx.setTransform(fdpr, 0, 0, fdpr, 0, 0);
      if (mob) { fx.fillStyle = '#0d0805'; fx.fillRect(0, 0, fW, fH); }
      drawImg(im, p, 1);
      fc.classList.add('ready');
    }

    setBurst(preview !== -1 ? 0 : bell(p, SWAP, .055));
    setGlaze(gi);

    // headline lifts away, then the glaze heading and cards come in
    var c = lin(p, .05, .14);
    copy.style.opacity = (1 - c).toFixed(3);
    copy.style.transform = 'translate3d(0,' + (-70 * c).toFixed(1) + 'px,0)';
    copy.style.visibility = c >= 1 ? 'hidden' : '';
    shSide.style.opacity = (1 - c).toFixed(3);
    var gIn = lin(p, .16, .24);
    gHead.style.opacity = gIn.toFixed(3);
    gHead.style.transform = 'translate3d(0,' + (30 * (1 - gIn)).toFixed(1) + 'px,0)';
    shG.style.opacity = gIn.toFixed(3);
    gFoot.classList.toggle('in', gIn > .5);
    cue.style.opacity = p > .02 ? 0 : 1;

    var a = ph.cards[0], z = ph.cards[1], span = (z - a);
    var inBurst = preview === -1 && Math.abs(p - SWAP) < .045;
    var active = Math.min(3, Math.floor(lin(p, a, a + span * .9) * 4));
    cards.forEach(function (cd, k) {
      var on;
      if (preview !== -1) on = true;
      else if (inBurst || p < a) on = false;
      else on = mob ? k === active : p >= a + k * span * .14;
      cd.el.classList.toggle('in', on);
    });
    tabs.forEach(function (b, j) {
      var f = preview !== -1 ? (j <= preview ? 1 : 0) : lin(p, PH[j].p0, PH[j].p1);
      b.querySelector('.bar span').style.width = (f * 100) + '%';
    });
  }

  /* ---------- scroll loop ---------- */
  var nav = $('[data-nav]'), bar = $('.cbar'), ticking = false;
  function onScroll() {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      ticking = false;
      var bh = bar ? bar.offsetHeight : 0;
      nav.style.top = Math.max(0, bh - window.scrollY) + 'px';
      nav.classList.toggle('is-stuck', window.scrollY > bh);
      if (preview !== -1 && performance.now() - hoverT > 300) preview = -1;
      render();
    });
  }
  function onResize() { sizeFrames(); sizeSteam(); placeCards(); drawnKey = ''; onScroll(); }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onResize);
  sizeFrames(); sizeSteam(); placeCards(); setGlaze(0); render();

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
