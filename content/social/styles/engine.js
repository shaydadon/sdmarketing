// Animation engine for the video styles, injected into the page. A frame is a pure function of time.
// Elements carry their own timing:  data-in / data-out (seconds), data-fx (how they appear), data-d (how long).
// [data-fit="max,min,maxHeight"] shrinks text until it fits. [data-path] moves an element between targets.
(function () {
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const out = (x) => 1 - (1 - x) ** 4;
  const io = (x) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
  const back = (x) => 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2;
  const RTL = document.documentElement.dir === 'rtl';
  const SIDE = RTL ? 1 : -1;                               // things enter from the side reading starts at
  const FX = {
    fade: (p) => ({ opacity: p }),
    up: (p) => ({ opacity: clamp(p * 2), transform: `translateY(${60 * (1 - out(p))}px)` }),
    pop: (p) => ({ opacity: clamp(p * 4), transform: `scale(${0.6 + 0.4 * back(p)})` }),
    slam: (p) => ({ opacity: clamp(p * 5), transform: `scale(${1.5 - 0.5 * out(p)})` }),
    side: (p) => ({ opacity: clamp(p * 3), transform: `translateX(${SIDE * 240 * (1 - out(p))}px)` }),
    write: (p) => ({ clipPath: RTL ? `inset(-20% -5% -20% ${105 * (1 - p)}%)` : `inset(-20% ${105 * (1 - p)}% -20% -5%)` }),
    rise: (p) => ({ clipPath: `inset(${100 * (1 - io(p))}% 0 0 0)` }),
    cut: () => ({}),
  };
  let els = [], paths = [], orbits = [], drifts = [], wipes = [];

  window.init = () => {
    document.querySelectorAll('[data-fit]').forEach((el) => {
      const [max, min, h] = el.dataset.fit.split(',').map(Number);
      let f = max;
      el.style.fontSize = f + 'px';
      const wide = (n) => n.scrollWidth > n.clientWidth + 1;
      while (f > min && (wide(el) || [...el.querySelectorAll('.ol')].some(wide) || el.offsetHeight > h)) { f -= 4; el.style.fontSize = f + 'px'; }
    });
    document.querySelectorAll('.draw path,.draw circle,.draw rect').forEach((p) => p.setAttribute('pathLength', 1));
    els = [...document.querySelectorAll('[data-in]')].map((el) => ({
      el, a: +el.dataset.in, b: el.dataset.out ? +el.dataset.out : 1e9, fx: FX[el.dataset.fx || 'fade'], d: +(el.dataset.d || 0.45),
    }));
    orbits = [...document.querySelectorAll('[data-orbit]')].map((el) => ({ el, o: el.dataset.orbit.split(',').map(Number) }));
    drifts = [...document.querySelectorAll('[data-drift]')].map((el) => ({ el, o: el.dataset.drift.split(',').map(Number), top: parseFloat(el.style.top) }));
    wipes = [...document.querySelectorAll('[data-wipe]')].map((el) => ({ el, o: el.dataset.wipe.split(',').map(Number), from: el.dataset.from }));
    paths = [...document.querySelectorAll('[data-path]')].map((el) => ({
      el,
      keys: JSON.parse(el.dataset.path).map(([t, sel, dx = 0, dy = 0]) => {
        const r = document.querySelector(sel).getBoundingClientRect();
        return [t, r.left + r.width / 2 + dx, r.top + r.height / 2 + dy];
      }),
    }));
  };

  window.render = (t) => {
    for (const { el, a, b, fx, d } of els) {
      const on = t >= a && t < b;
      el.style.visibility = on ? '' : 'hidden';
      el.style.display = on || el.tagName === 'TR' || el.dataset.keep !== undefined ? '' : 'none';
      if (on) Object.assign(el.style, fx(clamp((t - a) / d)));
    }
    document.querySelectorAll('.draw[data-in]').forEach((g) => {
      const p = io(clamp((t - +g.dataset.in) / +(g.dataset.d || 0.8)));
      g.querySelectorAll('[pathLength]').forEach((x) => { x.style.strokeDasharray = '1 1'; x.style.strokeDashoffset = 1 - p; });
    });
    document.querySelectorAll('[data-type]').forEach((el) => {   // typing: the full text keeps its place from the start
      const [a, d] = el.dataset.type.split(',').map(Number);
      const p = clamp((t - a) / d);
      const rtl = RTL && !/^[\d\s+-]+$/.test(el.textContent);   // numbers are typed left to right
      el.style.clipPath = rtl ? `inset(0 0 0 ${100 * (1 - p)}%)` : `inset(0 ${100 * (1 - p)}% 0 0)`;
    });
    for (const { el, keys } of paths) {
      let k = keys.findIndex((x) => x[0] > t);
      if (k < 0) k = keys.length;
      const p = keys[Math.max(0, k - 1)], q = keys[Math.min(keys.length - 1, k)];
      const e = q[0] > p[0] ? io(clamp((t - p[0]) / (q[0] - p[0]))) : 1;
      el.style.transform = `translate(${p[1] + (q[1] - p[1]) * e}px,${p[2] + (q[2] - p[2]) * e}px)`;
    }
    for (const { el, o: [ax, ay, fx, fy, ph, rot] } of orbits) {     // background shapes keep moving
      el.style.transform = `translate(${ax * Math.sin(fx * t + ph)}px,${ay * Math.cos(fy * t + ph)}px) rotate(${rot * t}deg)`;
    }
    for (const { el, o: [speed, amp, ph], top } of drifts) {         // dots rise and come back from the bottom
      const y = ((((top - speed * t) % 2200) + 2200) % 2200) - 140;
      el.style.transform = `translate(${amp * Math.sin(t * 0.8 + ph)}px,${y - top}px)`;
    }
    for (const { el, o: [a, d], from } of wipes) {
      const p = (t - a) / d;
      el.style.visibility = p > 0 && p < 1 ? '' : 'hidden';
      if (p > 0 && p < 1) el.style.clipPath = p < 0.5 ? `circle(${io(p * 2) * 150}% at ${from})` : (RTL ? `inset(0 ${io((p - 0.5) * 2) * 100}% 0 0)` : `inset(0 0 0 ${io((p - 0.5) * 2) * 100}%)`);
    }
    if (window.extra) window.extra(t);
  };

  /** Problems a viewer would have: text too small, cut off, outside the safe area, or gone before it can be read. */
  window.check = (total) => {
    const bad = [];
    document.querySelectorAll('[data-read]').forEach((el) => {
      const text = el.textContent.trim().replace(/\s+/g, ' ');
      let a = 0, b = total;
      for (let n = el; n && n.dataset; n = n.parentElement) {
        if (n.dataset.in) a = Math.max(a, +n.dataset.in + +(n.dataset.d || 0.45) * 0.5);
        if (n.dataset.out) b = Math.min(b, +n.dataset.out);
      }
      const need = 0.5 + text.split(' ').length * 0.3;
      if (b - a < need - 0.01) bad.push(`"${text}" is readable for ${(b - a).toFixed(1)}s, needs ${need.toFixed(1)}s`);
      window.render(Math.min(b, total) - 0.05);
      const r = el.getBoundingClientRect(), fs = parseFloat(getComputedStyle(el).fontSize);
      if (!r.width) bad.push(`"${text}" is not shown`);
      if (fs < 40) bad.push(`"${text}" is ${fs}px, the minimum is 40px`);
      if (r.left < 56 || r.right > 1024 || r.top < 200 || r.bottom > 1600) bad.push(`"${text}" leaves the safe area (${[r.left, r.top, r.right, r.bottom].map(Math.round)})`);
      for (let n = el; n && n !== document.body; n = n.parentElement) {
        if (getComputedStyle(n).display !== 'inline' && n.scrollWidth > n.clientWidth + 2) { bad.push(`"${text}" is cut off`); break; }
      }
    });
    return bad;
  };
})();
