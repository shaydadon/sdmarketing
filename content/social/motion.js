// Motion engine, injected into the render page. Everything is a pure function of time t (seconds),
// so a frame can be drawn for any t and the video is exact. Shared by the reel template and demo videos.
// Motion spec: easing tokens OUT/IN/IO/POP, line-mask reveals, accent colour sweep, word rise,
// check items, growing pills, drifting grid and glow, segmented progress bar.
(function () {
  const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  function bez(x1, y1, x2, y2) {
    const c = (a, b, t) => 3 * a * t * (1 - t) * (1 - t) + 3 * b * t * t * (1 - t) + t * t * t;
    return (x) => {
      if (x <= 0) return 0;
      if (x >= 1) return 1;
      let lo = 0, hi = 1, t = x;
      for (let i = 0; i < 28; i++) { t = (lo + hi) / 2; if (c(x1, x2, t) < x) lo = t; else hi = t; }
      return c(y1, y2, t);
    };
  }
  const E = { OUT: bez(0.16, 1, 0.3, 1), IN: bez(0.55, 0, 1, 0.45), IO: bez(0.65, 0, 0.35, 1), POP: bez(0.34, 1.56, 0.64, 1), LIN: (x) => clamp(x) };
  const P = (t, start, dur, ease = E.OUT) => ease(clamp((t - start) / dur));
  const L = (a, b, p) => a + (b - a) * p;
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const D = document.documentElement.dir === 'rtl' ? -1 : 1;

  /** Split an element into masked lines (keeps <em> words as accent groups). */
  function splitLines(el) {
    const tokens = [];
    (function walk(node, acc) {
      for (const n of node.childNodes) {
        if (n.nodeType === 3) n.textContent.split(/\s+/).forEach((w) => { if (w) tokens.push({ w, acc }); });
        else if (n.nodeName === 'BR') tokens.push({ br: true });
        else walk(n, acc || n.nodeName === 'EM');
      }
    })(el, false);
    el.innerHTML = tokens.map((t) => (t.br ? '<br>' : `<span class="w${t.acc ? ' a' : ''}" style="white-space:nowrap">${esc(t.w)}</span>`)).join(' ');
    const lines = [];
    let top = null;
    el.querySelectorAll('.w').forEach((w) => {
      if (top === null || Math.abs(w.offsetTop - top) > 6) { lines.push([]); top = w.offsetTop; }
      lines[lines.length - 1].push(w);
    });
    el.innerHTML = lines.map((ws) => {
      const groups = [];
      ws.forEach((w) => {
        const acc = w.classList.contains('a');
        if (!groups.length || groups[groups.length - 1].acc !== acc) groups.push({ acc, words: [] });
        groups[groups.length - 1].words.push(w.textContent);
      });
      const inner = groups.map((g) => (g.acc ? `<span class="acc">${esc(g.words.join(' '))}</span>` : esc(g.words.join(' ')))).join(' ');
      return `<span class="ln"><span class="li">${inner}</span></span>`;
    }).join('');
  }

  function splitWords(el) {
    el.innerHTML = el.textContent.split(/\s+/).filter(Boolean).map((w) => `<span class="wr">${esc(w)}</span>`).join(' ');
  }

  /** Shrink a title's font until it fits in maxLines and maxH (px). */
  function fit(el, start, floor, maxLines, maxH) {
    let fs = start;
    el.style.fontSize = fs + 'px';
    const lh = () => parseFloat(getComputedStyle(el).lineHeight) || fs * 1.04;
    while (fs > floor && (el.offsetHeight / lh() > maxLines + 0.2 || el.offsetHeight > maxH)) { fs -= 4; el.style.fontSize = fs + 'px'; }
  }

  function prepare(root = document) {
    root.querySelectorAll('[data-fit]').forEach((el) => { const [a, b, c, d] = el.dataset.fit.split(',').map(Number); fit(el, a, b, c, d); });
    root.querySelectorAll('[data-split=lines]').forEach(splitLines);
    root.querySelectorAll('[data-split=words]').forEach(splitWords);
    root.querySelectorAll('.pill').forEach((p) => { p.dataset.w = p.scrollWidth; });
  }

  /** Line-mask reveal (and optional exit) of a split element. */
  function lines(el, t, start, exit = null, stagger = 0.07) {
    el.querySelectorAll('.li').forEach((li, i) => {
      let y = 105 * (1 - P(t, start + i * stagger, 0.7, E.OUT));
      if (exit !== null) y -= 105 * P(t, exit + i * 0.04, 0.45, E.IN);
      li.style.transform = `translateY(${y}%)`;
    });
  }

  /** Accent words pour their colour in, in reading direction. */
  function accent(el, t, start) {
    el.querySelectorAll('.ln').forEach((ln, i) => {
      const p = P(t, start + i * 0.07, 0.6, E.IO);
      ln.querySelectorAll('.acc').forEach((a) => { a.style.backgroundPositionX = (D > 0 ? 100 - 100 * p : 100 * p) + '%'; });
    });
  }

  function words(el, t, start) {
    const ws = el.querySelectorAll('.wr');
    const st = Math.min(0.03, 0.7 / Math.max(1, ws.length));
    ws.forEach((w, i) => {
      const p = P(t, start + i * st, 0.45, E.OUT);
      w.style.opacity = p; w.style.transform = `translateY(${14 * (1 - p)}px)`; w.style.filter = `blur(${4 * (1 - p)}px)`;
    });
  }

  /** Eyebrow: the terracotta dash draws, the text wipes in reading direction. */
  function eyebrow(el, t, start) {
    if (!el) return;
    const dash = el.querySelector('.dash'), tx = el.querySelector('.etx');
    if (dash) dash.style.transform = `scaleX(${P(t, start, 0.4, E.OUT)})`;
    if (tx) {
      const p = P(t, start + 0.05, 0.5, E.OUT);
      tx.style.clipPath = D > 0 ? `inset(0 ${100 - 100 * p}% 0 0)` : `inset(0 0 0 ${100 - 100 * p}%)`;
      tx.style.transform = `translateX(${-D * 16 * (1 - p)}px)`;
    }
  }

  function check(li, t, start) {
    const ck = li.querySelector('.ck');
    const p = P(t, start, 0.45, E.POP);
    ck.style.transform = `scale(${L(0.4, 1, p)})`; ck.style.opacity = clamp(p * 1.5);
    const path = ck.querySelector('path');
    if (path) path.style.strokeDashoffset = 1 - P(t, start + 0.15, 0.35, E.OUT);
    const tx = li.querySelector('[data-split=lines]');
    if (tx) lines(tx, t, start + 0.1);
  }

  function pill(el, t, start) {
    const p = P(t, start, 0.7, E.OUT);
    el.style.width = L(72, +el.dataset.w, p) + 'px';
    el.style.opacity = clamp(p * 3);
    const lb = el.querySelector('.lb');
    const q = P(t, start + 0.25, 0.6, E.OUT);
    if (lb) lb.style.clipPath = `inset(0 ${100 - 100 * q}% 0 0)`;
  }

  /** Background: grid drifts up and shifts sideways on each scene change; glow travels between anchors. */
  function background(t, sceneF, glow) {
    const g = document.getElementById('grid');
    if (g) g.style.backgroundPosition = `${-D * 40 * sceneF}px ${-((8 * t) % 90)}px`;
    const gl = document.getElementById('glow');
    if (gl && glow) {
      const r = 700 + 40 * Math.sin((2 * Math.PI * t) / 6);
      const gx = D > 0 ? glow[0] : 100 - glow[0];
      gl.style.background = `radial-gradient(circle ${r}px at ${gx}% ${glow[1]}%, rgba(200,134,79,.22), transparent 70%)`;
    }
  }

  /** Segmented progress bar(s): fills linearly, one segment per scene. */
  function progress(t, segs, reset = false) {
    document.querySelectorAll('.prog').forEach((bar) => {
      bar.querySelectorAll('i').forEach((seg, k) => {
        const s = segs[k];
        seg.firstElementChild.style.transform = `scaleX(${reset ? 0 : clamp((t - s[0]) / (s[1] - s[0]))})`;
      });
    });
  }

  window.M = { clamp, E, P, L, D, prepare, lines, accent, words, eyebrow, check, pill, background, progress };
})();
