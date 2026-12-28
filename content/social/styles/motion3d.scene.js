// The 3D sets of motion3d.js, run inside the page. Every frame is a pure function of time.
// A frame is the average of several renders with a moved shutter, lens and lamp: that is where the motion blur,
// the depth of field, the soft shadows and the smooth edges come from.
(function () {
  const { plan, he, name, add: ADD, draft } = window.S3;
  const T = window.THREE;
  const SAMPLES = draft ? 1 : 7, Q = draft ? 0.34 : 1, SHUTTER = 0.42 / 30, W = 1080, H = 1920, DIR = he ? 1 : -1;   // DIR: the side reading starts at
  const C = { ink: '#15120F', white: '#FBF9F5', copper: '#C8864F', blue: '#2B4BF2', purple: '#7B4DF0', coral: '#FF5B4D', green: '#12935F', yellow: '#FFC53D', sand: '#E3D8C8' };
  const PAL = [C.blue, C.coral, C.purple, C.green, C.yellow];
  const clamp = (x) => Math.min(1, Math.max(0, x));
  const lerp = (a, b, p) => a + (b - a) * p;
  const out = (x) => 1 - (1 - clamp(x)) ** 4;
  const io = (x) => ((x = clamp(x)) < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
  const back = (x) => { x = clamp(x); return 1 + 2.4 * (x - 1) ** 3 + 1.4 * (x - 1) ** 2; };
  const rng = (s) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
  /** Height of something dropped from h, that lands after d seconds and bounces a little. */
  const drop = (t, h, d, k = 0.3) => {
    if (t < d) return h * (1 - Math.max(0, t / d) ** 2);
    t -= d; let e = d * Math.sqrt(k) * 2, top = h * k;
    for (let i = 0; i < 4; i++) { if (t < e) return top * 4 * (t / e) * (1 - t / e); t -= e; e *= Math.sqrt(k); top *= k; }
    return 0;
  };
  /** A jump from a to b with an arc of height h. */
  const hop = (a, b, p, h) => { p = clamp(p); return [lerp(a[0], b[0], p), lerp(a[1], b[1], p) + h * 4 * p * (1 - p), lerp(a[2], b[2], p)]; };
  const squash = (t, k = 0.22) => (t < 0 ? 1 : 1 - k * Math.exp(-9 * t) * Math.cos(26 * t));

  // ---- materials and shapes ----
  const mat = (color, o = {}) => new T.MeshPhysicalMaterial({ color, roughness: 0.36, ...o });
  const mesh = (g, m) => { const x = new T.Mesh(g, m); x.castShadow = x.receiveShadow = true; return x; };
  /** A plate with round corners and a soft edge, front at z = d / 2. */
  const plate = (w, h, d, r, m) => {
    const e = Math.min(0.045, d * 0.35), x = -w / 2 + e, y = -h / 2 + e, a = w - 2 * e, b = h - 2 * e, q = Math.max(0.01, Math.min(r, a / 2 - 0.004, b / 2 - 0.004)), pts = [];
    [[x + a - q, y + q, -0.5], [x + a - q, y + b - q, 0], [x + q, y + b - q, 0.5], [x + q, y + q, 1]].forEach(([cx, cy, f]) => { for (let i = 0; i <= 12; i++) { const n = (f + i / 24) * Math.PI; pts.push(new T.Vector2(cx + Math.cos(n) * q, cy + Math.sin(n) * q)); } });
    const s = new T.Shape(pts);
    const g = new T.ExtrudeGeometry(s, { depth: d - 2 * e, bevelEnabled: true, bevelThickness: e, bevelSize: e, bevelSegments: 4 });
    g.translate(0, 0, -d / 2 + e);
    return mesh(g, m);
  };
  /** A drawing or a text printed on a surface. */
  const print = (w, h, draw, o = {}) => {
    const k = 260, c = document.createElement('canvas'); c.width = Math.round(w * k); c.height = Math.round(h * k);
    const g = c.getContext('2d'); g.direction = he ? 'rtl' : 'ltr'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineCap = g.lineJoin = 'round';
    draw(g, c.width, c.height, k);
    const map = new T.CanvasTexture(c); map.colorSpace = T.SRGBColorSpace; map.anisotropy = 8;
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mat('#fff', { map, transparent: true, roughness: 0.7, polygonOffset: true, polygonOffsetFactor: -2, ...o }));
    m.receiveShadow = true;
    return m;
  };
  const write = (g, s, x, y, w, h, size, color, align = 'center') => {
    let ls;
    for (; ; size -= 2) {
      g.font = `900 ${size}px Heebo`; ls = [''];
      for (const word of String(s).split(' ')) { const j = (ls[ls.length - 1] + ' ' + word).trim(); if (g.measureText(j).width > w && ls[ls.length - 1]) ls.push(word); else ls[ls.length - 1] = j; }
      if (size < 20 || (ls.length * size * 1.05 <= h && ls.every((l) => g.measureText(l).width <= w))) break;
    }
    g.fillStyle = color; g.textAlign = align;
    ls.forEach((l, i) => g.fillText(l, x, y + (i - (ls.length - 1) / 2) * size * 1.05 + size * 0.05));
  };
  /** A coloured block with a text on its front. */
  const block = (s, w, h, d, color, ink, o = {}) => {
    const g = new T.Group(); g.add(plate(w, h, d, o.r == null ? 0.16 : o.r, mat(color)));
    if (s) { const p = print(w - 0.14, h - 0.08, (c, a, b, k) => write(c, s, a / 2, b / 2, a, b, (o.size || h * 0.56) * k, ink)); p.position.z = d / 2 + 0.003; g.add(p); }
    return g;
  };
  const GLYPH = [
    (g, s) => { g.beginPath(); g.moveTo(s * 0.4, s * 0.3); g.lineTo(s * 0.72, s * 0.5); g.lineTo(s * 0.4, s * 0.7); g.closePath(); g.fill(); g.stroke(); },
    (g, s) => { g.beginPath(); g.roundRect(s * 0.24, s * 0.28, s * 0.52, s * 0.36, s * 0.1); g.fill(); g.beginPath(); g.moveTo(s * 0.34, s * 0.6); g.lineTo(s * 0.34, s * 0.78); g.lineTo(s * 0.52, s * 0.62); g.fill(); },
    (g, s) => { g.beginPath(); g.roundRect(s * 0.25, s * 0.28, s * 0.5, s * 0.46, s * 0.07); g.stroke(); g.beginPath(); g.moveTo(s * 0.25, s * 0.43); g.lineTo(s * 0.75, s * 0.43); g.stroke(); },
    (g, s) => { g.beginPath(); g.arc(s / 2, s / 2, s * 0.23, 0, 7); g.stroke(); g.beginPath(); g.moveTo(s * 0.5, s * 0.36); g.lineTo(s * 0.5, s * 0.5); g.lineTo(s * 0.6, s * 0.56); g.stroke(); },
    (g, s) => { g.beginPath(); g.moveTo(s * 0.24, s * 0.3); g.lineTo(s * 0.34, s * 0.3); g.lineTo(s * 0.42, s * 0.6); g.lineTo(s * 0.7, s * 0.6); g.lineTo(s * 0.76, s * 0.38); g.lineTo(s * 0.37, s * 0.38); g.stroke(); [0.46, 0.66].forEach((x) => { g.beginPath(); g.arc(s * x, s * 0.72, s * 0.045, 0, 7); g.fill(); }); },
  ];
  const tile = (i, s, d = 0.22) => {
    const g = new T.Group(), c = PAL[i % 5]; g.add(plate(s, s, d, s * 0.25, mat(c)));
    const p = print(s, s, (x, a) => { x.fillStyle = x.strokeStyle = c === C.yellow ? C.ink : '#fff'; x.lineWidth = a * 0.065; GLYPH[i % 5](x, a); }); p.position.z = d / 2 + 0.003; g.add(p); return g;
  };
  const bars = (g, a, color) => { g.fillStyle = color; [[0.24, 0.2], [0.43, 0.34], [0.62, 0.5]].forEach(([x, h]) => { g.beginPath(); g.roundRect(a * x, a * (0.75 - h), a * 0.14, a * h, a * 0.03); g.fill(); }); };
  const appIcon = (s, d) => { const g = new T.Group(); g.add(plate(s, s, d, s * 0.25, mat(C.copper))); const p = print(s, s, (x, a) => bars(x, a, '#fff')); p.position.z = d / 2 + 0.003; g.add(p); return g; };
  const phone = (screen) => {
    const g = new T.Group();
    g.add(plate(2.16, 4.4, 0.26, 0.34, mat('#1d1916', { metalness: 0.7, roughness: 0.25 })));
    const s = plate(2.02, 4.26, 0.03, 0.29, mat(screen, { roughness: 0.25 })); s.castShadow = false; s.position.z = 0.125; g.add(s);
    const cut = plate(0.56, 0.14, 0.012, 0.07, mat('#050505')); cut.castShadow = false; cut.position.set(0, 1.98, 0.147); g.add(cut);
    [[1.09, 0.7, 0.55], [-1.09, 0.9, 0.35], [-1.09, 0.4, 0.35]].forEach(([x, y, h]) => { const b = plate(0.05, h, 0.1, 0.02, mat('#2a2521', { metalness: 0.7 })); b.position.set(x, y, 0); g.add(b); });
    return g;
  };

  // ---- the sets. Each: update(t since it began), and where the camera and the ball are ----
  const SETS = {
    hook(g, s, L) {
      const big = new T.Group(), c = plate(2.3, 2.3, 0.75, 0.56, mat(C.copper, { clearcoat: 0.6, clearcoatRoughness: 0.2 })); big.add(c);
      const q = print(2, 2, (x, a) => { x.font = `900 ${a * 0.86}px Heebo`; x.fillStyle = '#fff'; x.fillText('?', a / 2, a * 0.54); }); q.position.z = 0.378; big.add(q); g.add(big);
      const r = rng(11), spots = [[-1.75, 1.0], [1.7, 0.7], [-1.5, -1.6], [1.65, -1.5], [-0.75, 1.9], [0.85, 2.0], [0, -2.6], [-2.6, -3.4], [2.5, -3.2], [-1.2, -4.4], [1.3, -4.6]];
      const small = spots.map(([x, z], i) => { const o = tile(i, 0.74, 0.24); g.add(o); return { o, x, z, d: i % 2 ? r() * 0.7 : -3 + r() * 0, ry: (r() - 0.5) * 1.1, sp: (r() - 0.5) * 9 }; });
      return {
        update(t) {
          const y = drop(t, 0.0001, 0.1), sq = squash(t + 0.05, 0.14), hit = t - 1.55, k = hit > 0 ? Math.exp(-3.2 * hit) * Math.sin(9 * hit) : 0;
          big.position.set(0, 1.15 * sq + y, 0); big.scale.set(2 - sq, sq, 1); big.rotation.set(0, -0.34 + (1 - out((t + 0.1) / 1.3)) * -0.5 + io(hit / 0.75) * Math.PI * 2, y * 0.05 - k * 0.2 * DIR);
          small.forEach(({ o, x, z, d, ry, sp }) => { const u = t - d, h = drop(u, 9, 0.62, 0.22); o.position.set(x, 0.13 + h, z); const lay = clamp(h / 2.2); o.rotation.set(-Math.PI / 2 + lay * sp * 0.22, lay * 0.6, ry + lay * sp * 0.15); o.visible = u > 0; });
        },
        cam: (t) => ({ p: [lerp(1.7, -0.7, io(t / L)), lerp(2.0, 3.1, out(t / 1.8)), lerp(11.2, 13.2, out(t / 1.8))], l: [0, 1.35, 0], f: 30, ap: 0.09 }),
        ball: (t) => { const p = clamp((t - 0.85) / 0.7); return t < 1.55 ? [DIR * lerp(5, 1.55, 1 - (1 - p) ** 1.5), 0.34, 1.0] : [DIR * (1.55 + out((t - 1.55) / 0.9) * 0.35), 0.34 + drop(t - 1.55 + 0.25, 0.9, 0.25, 0.3) * clamp((t - 1.55) * 20), 1.0 + out((t - 1.55) / 0.9) * 0.9]; },
      };
    },

    gates(g, s, L) {
      const GAP = 7, items = s.items, z = (i) => -i * GAP;
      const road = plate(1.9, GAP * (items.length + 2.4), 0.06, 0.4, mat(C.white, { roughness: 0.8 })); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.0, -GAP * (items.length - 1) / 2 - 1); g.add(road);
      for (let k = 0; k < items.length * 7 + 9; k++) { const d = plate(0.09, 0.5, 0.02, 0.04, mat(C.sand)); d.castShadow = false; d.rotation.x = -Math.PI / 2; d.position.set(0, 0.035, 6 - k); g.add(d); }
      const arms = items.map((x, i) => {
        const c = [C.blue, C.coral, C.purple][i], q = new T.Group(); q.position.z = z(i); g.add(q);
        [-1.42, 1.42].forEach((px) => { const p = plate(0.34, 2.7, 0.42, 0.12, mat(c)); p.position.set(px, 1.35, 0); q.add(p); const f = plate(0.62, 0.2, 0.7, 0.08, mat(C.ink)); f.position.set(px, 0.1, 0); q.add(f); });
        const b = block(x, 3.36, 0.98, 0.5, c, '#fff', { r: 0.2, size: 0.66 }); b.position.set(0, 3.0, 0); q.add(b);
        const arm = new T.Group(); arm.position.set(-1.2 * DIR, 0.82, 0.3); q.add(arm);
        const bar = plate(2.4, 0.2, 0.14, 0.08, mat(C.white)); bar.position.x = 1.15 * DIR; arm.add(bar);
        for (let k = 0; k < 4; k++) { const v = plate(0.28, 0.204, 0.146, 0.02, mat(C.coral)); v.position.x = DIR * (0.32 + k * 0.56); arm.add(v); }
        const lamp = mesh(new T.SphereGeometry(0.13, 24, 16), mat(C.coral, { emissive: C.coral, emissiveIntensity: 0.5 })); lamp.position.set(1.42, 2.25, 0.27); q.add(lamp);
        return { arm, lamp, q };
      });
      const hitAt = (i) => 0.85 + i * 1.35, WAIT = 0.62;
      const pos = (t) => {
        let a = 4.6, ta = -0.25;
        for (let i = 0; i < items.length; i++) {
          const b = z(i) + 0.72, h = hitAt(i);
          if (t < h) return lerp(a, b, ((x) => x * x * (2 - x))(clamp((t - ta) / (h - ta))));
          if (t < h + WAIT) { const u = t - h; return b + 0.5 * Math.exp(-5 * u) * Math.abs(Math.sin(9 * u)); }
          a = b; ta = h + WAIT;
        }
        return a - 9 * clamp(t - ta) ** 1.6;
      };
      const soft = (t) => { let v = 0; for (let k = -5; k <= 5; k++) v += pos(t + k * 0.09); return v / 11; };
      return {
        update(t) { arms.forEach(({ arm, lamp, q }, i) => { const u = t - hitAt(i), gone = clamp((u - WAIT - 0.12) / 0.34) ** 2; q.scale.set(1 + 2.4 * gone, 1 + 2.4 * gone, 1); q.visible = gone < 1; const up = back((u - WAIT + 0.16) / 0.4); arm.scale.x = Math.max(0.03, 1 - up * 0.97); arm.rotation.z = DIR * (u > 0 && u < WAIT ? Math.exp(-7 * u) * Math.sin(30 * u) * 0.09 : 0); lamp.material.color.set(up > 0.3 ? C.green : C.coral); lamp.material.emissive.set(up > 0.3 ? C.green : C.coral); }); },
        cam: (t) => { const b = soft(t); return { p: [Math.sin(t * 1.1) * 0.55, 2.05, b + 7.7], l: [0, 1.75, b - 1.2], f: 50, ap: 0.05 }; },
        ball: (t) => [0, 0.37, pos(t)],
      };
    },

    layers(g, s) {
      const ph = new T.Group(); g.add(ph); ph.add(phone(C.white));
      const parts = [], put = (o, x, y, z) => { ph.add(o); parts.push({ o, x, y, z }); };
      let tap = -1.62;
      if (s.screen === 'chat') {
        s.lines.forEach((l, i) => put(block(l, 1.6, 0.72, 0.14, i % 2 ? C.copper : C.ink, '#fff', { r: 0.24, size: 0.27 }), (i % 2 ? -1 : 1) * 0.15 * DIR, 1.3 - i * 0.84, 0.5 + i * 0.42)); tap = 1.3 - (s.lines.length - 1) * 0.84;
      } else if (s.screen === 'search') {
        const b = plate(1.82, 0.36, 0.12, 0.18, mat(C.sand)); put(b, 0, 1.55, 0.5);
        put(block(name, 1.82, 0.8, 0.2, C.copper, '#fff', { size: 0.42 }), 0, 0.8, 1.7);
        [0, 1, 2].forEach((i) => { const o = new T.Group(); o.add(plate(1.82, 0.62, 0.12, 0.13, mat('#EFEAE1'))); const p = print(1.7, 0.5, (c, a, h) => { c.fillStyle = '#cbbfae'; [[0.7, 0.3], [0.45, 0.65]].forEach(([w, y]) => { c.beginPath(); c.roundRect(he ? a * (0.96 - w) : a * 0.04, h * y - 9, a * w, 20, 10); c.fill(); }); }); p.position.z = 0.064; o.add(p); put(o, 0, 0.0 - i * 0.74, 1.1 - i * 0.3); }); tap = 0.8;
      } else {
        const nav = new T.Group(); nav.add(plate(1.82, 0.32, 0.1, 0.1, mat(C.white))); const l = print(1.7, 0.28, (c, a, h) => { c.save(); c.translate(he ? a - h : 0, 0); bars(c, h, C.copper); c.restore(); c.fillStyle = C.ink; [0, 1, 2].forEach((i) => { c.beginPath(); c.roundRect(he ? 8 : a - 58, h * 0.28 + i * h * 0.2, 50, 7, 3); c.fill(); }); }); l.position.z = 0.053; nav.add(l); put(nav, 0, 1.62, 0.35);
        put(block(name, 1.82, 0.98, 0.16, C.ink, '#fff', { size: 0.4 }), 0, 0.88, 0.95);
        const pic = new T.Group(); pic.add(plate(1.82, 0.86, 0.14, 0.14, mat(C.yellow))); const sun = mesh(new T.SphereGeometry(0.17, 32, 24), mat(C.coral)); sun.position.set(-0.5 * DIR, 0.16, 0.14); pic.add(sun); [[0.15, 0.5, C.copper], [0.55, 0.34, C.ink]].forEach(([x, h, c]) => { const m = plate(0.5, h, 0.1, 0.12, mat(c)); m.position.set(x * DIR, -0.38 + h / 2, 0.1); pic.add(m); }); put(pic, 0, -0.1, 1.45);
        [C.blue, C.purple].forEach((c, i) => { const o = tile(i ? 2 : 0, 0.5, 0.12), q = new T.Group(); q.add(plate(0.87, 0.6, 0.12, 0.13, mat(c))); o.position.z = 0.02; o.scale.setScalar(0.98); o.children[0].visible = false; q.add(o); put(q, (i ? -1 : 1) * 0.475 * DIR, -0.88, 1.05 + i * 0.35); });
        put(block(s.button || ADD, 1.82, 0.52, 0.2, C.copper, '#fff', { r: 0.24, size: 0.29 }), 0, -1.6, 2.0); tap = -1.6;
      }
      const cta = parts.find((p) => p.y === tap) || parts[parts.length - 1], TAP = 3.2;
      return {
        update(t) {
          const up = back((t + 0.1) / 0.8); ph.position.set(0, 2.35 - (1 - up) * 5 + Math.sin(t * 1.5) * 0.04, 0); ph.rotation.set(lerp(-0.1, -0.03, io((t - 1.5) / 1.4)), DIR * lerp(0.8, 0.16, io((t - 0.2) / 2.6)), 0);
          parts.forEach(({ o, x, y, z }, i) => { const come = back((t - 0.25 - i * 0.07) / 0.6), home = back((t - 1.95 - i * 0.07) / 0.55); o.position.set(x, y + Math.sin(t * 2 + i) * 0.03 * (1 - clamp(home)), 0.2 + z * come * (1 - home)); o.scale.setScalar(Math.max(0.001, come)); });
          const press = t > TAP ? Math.exp(-9 * (t - TAP)) : 0; cta.o.position.z -= press * 0.1; cta.o.scale.multiplyScalar(1 - press * 0.06 + (t > TAP ? 0.05 * out((t - TAP) / 0.4) : 0));
        },
        cam: (t) => ({ p: [lerp(-2.2, 0.6, io(t / 3.4)) * DIR, lerp(3.4, 2.7, out(t / 2)), lerp(15.4, 14.0, io(t / 4))], l: [0, 2.32, 0.3], f: 30, ap: 0.08 }),
        ball: (t) => { const to = [0.62 * -DIR, 2.35 + tap, 0.72]; return t < TAP ? hop([-2.6 * DIR, 0.34, 2.4], to, ((t - 2.62) / (TAP - 2.62)) ** 1, 1.2) : hop(to, [-1.55 * DIR, 0.34, 1.6], (t - TAP) / 0.7, 0.7); },
      };
    },

    home(g, s) {
      const ph = new T.Group(); g.add(ph); ph.add(phone('#2a1c13'));
      const icons = [], S = 0.38, SLOT = [0, 0.93];
      for (let r = 0; r < 7; r++) for (let c = 0; c < 4; c++) {
        const x = (c - 1.5) * 0.47, y = 1.55 - r * 0.54; if ((c === 1 || c === 2) && (r === 1 || r === 2) || r === 6 && 0) continue;
        const o = tile((r * 3 + c * 2 + (r > 2 ? 1 : 0)) % 5, S, 0.12); ph.add(o); icons.push({ o, x, y: y - (r > 1 ? 0.05 : 0), d: Math.hypot(x - SLOT[0], y - SLOT[1]) });
      }
      const app = appIcon(0.86, 0.24); ph.add(app); const LAND = 1.25;
      const tags = (s.items || []).map((x, i) => {
        const o = new T.Group(); o.add(plate(3.3, 0.74, 0.22, 0.24, mat(C.white)));
        const p = print(3.1, 0.66, (c, a, h, k) => write(c, x, he ? a - h * 1.25 : h * 1.25, h / 2, a - h * 1.5, h, 0.42 * k, C.ink, he ? 'right' : 'left')); p.position.z = 0.113; o.add(p);
        const b = mesh(new T.SphereGeometry(0.23, 32, 24), mat(PAL[[3, 0, 2][i]])); b.scale.z = 0.35; b.position.set(1.28 * DIR, 0, 0.12); o.add(b);
        const v = print(0.3, 0.3, (c, a) => { c.strokeStyle = '#fff'; c.lineWidth = a * 0.15; c.beginPath(); c.moveTo(a * 0.2, a * 0.52); c.lineTo(a * 0.42, a * 0.74); c.lineTo(a * 0.8, a * 0.28); c.stroke(); }); v.position.set(1.28 * DIR, 0, 0.206); o.add(v);
        g.add(o); return o;
      });
      return {
        update(t) {
          const up = back((t + 0.15) / 0.75), side = io((t - 1.5) / 0.8);
          ph.position.set(0, 2.4 - (1 - up) * 5 + Math.sin(t * 1.4) * 0.03, 0); const jolt = t > LAND ? Math.exp(-6 * (t - LAND)) * Math.cos(20 * (t - LAND)) : 0; ph.position.z = -0.22 * jolt * (t > LAND ? 1 : 0); ph.rotation.set(-0.06 + jolt * 0.03, DIR * lerp(-0.55, 0.12, io(t / 1.6)), 0);
          icons.forEach(({ o, x, y, d }) => { const u = t - LAND - d * 0.16, w = u > 0 ? Math.exp(-5 * u) * Math.sin(13 * u) : 0, inn = back((t - 0.1 - d * 0.12) / 0.5); o.position.set(x, y, 0.19 + Math.max(-0.02, w * 0.5)); o.rotation.set(w * 0.5, 0, 0); o.scale.setScalar(Math.max(0.001, inn * (1 + w * 0.12))); });
          const p = clamp((t - 0.35) / (LAND - 0.35)), e = p ** 2.2, sq = squash(t - LAND, 0.3); app.visible = t > 0.35;
          app.position.set(lerp(-1.4 * DIR, SLOT[0], out(p)), lerp(2.6, SLOT[1] - 0.18, e), lerp(5.4, 0.25, e)); app.rotation.set((1 - e) * 4.2, (1 - e) * -3.6, (1 - e) * 1.4); app.scale.set(2 - sq, 2 - sq, sq);
          tags.forEach((o, i) => { const q = back((t - 1.7 - i * 0.6) / 0.55); o.visible = t > 1.7 + i * 0.6; o.position.set(lerp(5 * (i % 2 ? -1 : 1), 0, q), 2.02 - i * 0.86, 1.0 + i * 0.16); o.rotation.set(-0.04, lerp(1.4 * (i % 2 ? -1 : 1), 0.05 * Math.sin(t * 1.3 + i), q), 0); });
        },
        cam: (t) => ({ p: [lerp(1.8, -0.5, io(t / 3.5)) * DIR, lerp(4.2, 2.8, out(t / 1.8)), lerp(12.2, 14.6, io((t - 0.9) / 1.4))], l: [0, lerp(2.9, 2.35, io((t - 0.9) / 1.2)), 0.3], f: 30, ap: 0.09 }),
        ball: (t) => { const n = tags.length, x = -1.35 * DIR; if (!n) return [-1.6 * DIR, 0.34 + drop(t - 0.5, 4, 0.5), 1.6]; const k = 1.7 + n * 0.6 + 0.1; return [x, t < k ? 9 : 2.02 + 0.37 + 0.34 + drop(t - k, 4, 0.4, 0.25), 1.0]; },
      };
    },

    sort(g, s) {
      const X = 1.03, cols = [s.left, s.right], side = (k) => (k ? -1 : 1) * DIR * X, BH = 0.66;
      cols.forEach((c, k) => { const b = block(c.title, 1.94, 0.86, 1.15, k ? C.copper : C.ink, '#fff', { size: 0.46 }); b.position.set(side(k), 0.43, 0); b.userData.k = k; g.add(b); cols[k] = { ...c, b }; });
      const list = []; for (let i = 0; i < 3; i++) [1, 0].forEach((k) => { if (cols[k].items[i]) list.push({ k, i, x: cols[k].items[i] }); });
      const colors = [C.blue, C.coral, C.green, C.purple, C.yellow, C.blue];
      list.forEach((e, j) => { const yel = colors[j] === C.yellow; e.o = block(e.x, 1.84, BH - 0.03, 0.9, colors[j], yel ? C.ink : '#fff', { size: 0.34 }); g.add(e.o); });
      const STEP = 0.95, start = (j) => 0.45 + j * STEP, y0 = (i) => 0.86 + BH / 2 + i * BH;
      return {
        update(t) {
          cols.forEach(({ b }, k) => { const q = back((t - 0.08 * k) / 0.6); b.scale.setScalar(Math.max(0.001, q)); let sq = 1; list.forEach((e, j) => { if (e.k === k) sq *= squash(t - start(j) - STEP, 0.05); }); b.scale.y *= sq; b.position.y = 0.43 * b.scale.y; });
          list.forEach((e, j) => {
            const u = t - start(j); e.o.visible = u > 0; const q = back(u / 0.4), f = clamp((u - 0.5) / (STEP - 0.5)), h = hop([0, 3.72, 1.5], [side(e.k), y0(e.i), 0], io(f) * 0.6 + f * 0.4, 0.55), after = u - STEP;
            e.o.position.set(...h); let sq = squash(after, 0.28); list.forEach((o, m) => { if (o.k === e.k && o.i > e.i) sq *= squash(t - start(m) - STEP, 0.08); });
            const sc = f < 1 ? lerp(1.42, 1, f) : 1; e.o.scale.set(sc * q * (1 + (1 - sq) * 0.5), sc * q * sq, sc * q); if (after > 0) e.o.position.y -= (1 - sq) * BH / 2; e.o.rotation.set(0, (1 - out(u / 0.5)) * 3 * (e.k ? 1 : -1), -Math.sin(f * Math.PI) * 0.28 * Math.sign(side(e.k)));
          });
        },
        cam: (t) => ({ p: [Math.sin(t * 0.55 - 0.9) * 1.7 * DIR, 2.9, 14.2], l: [0, 1.95, 0], f: 30, ap: 0.06 }),
        ball: (t) => { const j = list.length - 1, k = start(j) + STEP + 0.15, top = cols[1].items.length; return [side(1), t < k ? 9 : 0.86 + top * BH + 0.32 + drop(t - k, 4, 0.36, 0.25), 0]; },
      };
    },

    stairs(g, s) {
      const N = s.items.length, SH = N > 3 ? 0.94 : 1.08, SD = 0.95, STEP = 0.98, hit = (i) => 0.85 + i * STEP, cs = [C.blue, C.purple, C.coral, C.green];
      const steps = s.items.map((x, i) => {
        const h = SH * (N - i), o = new T.Group(); o.position.z = -(N - 1 - i) * SD; const m = mat(C.sand), b = plate(3.72, h, SD + 0.06, 0.1, m); b.position.y = h / 2; o.add(b);
        const p = print(3.5, SH - 0.1, (c, a, q, k) => { const r = q * 0.36, cx = he ? a - r - 14 : r + 14; c.fillStyle = '#fff'; c.beginPath(); c.arc(cx, q / 2, r, 0, 7); c.fill(); write(c, i + 1, cx, q / 2, r * 2, r * 2, 0.46 * k, cs[i]); write(c, x, he ? cx - r - 26 : cx + r + 26, q / 2, a - r * 2 - 210, q - 10, 0.4 * k, '#fff', he ? 'right' : 'left'); });
        p.position.set(0, h - SH / 2, (SD + 0.06) / 2 + 0.004); o.add(p); g.add(o); return { o, m, p, h };
      });
      const from = new T.Color(C.sand), x = -1.42 * DIR, top = (i) => [x, SH * (N - i) + 0.34, -(N - 1 - i) * SD];
      return {
        update(t) { steps.forEach(({ o, m, p }, i) => { const u = t - hit(i), rise = back((t - 0.05 * (N - i)) / 0.6), dip = u > 0 ? Math.exp(-7 * u) * Math.sin(17 * u) * 0.12 : 0; o.position.y = (rise - 1) * 4 - dip; m.color.copy(from).lerp(new T.Color(cs[i]), out(u / 0.25)); p.material.opacity = clamp(u / 0.18); p.visible = u > 0; }); },
        cam: (t) => ({ p: [lerp(2.0, -1.1, io(t / 5)) * DIR, 4.6, 14.2], l: [0, SH * N / 2 + 0.12, 0], f: 30, ap: 0.05 }),
        ball: (t) => { if (t < hit(0)) { const a = top(0); return [a[0], a[1] + 5.5 * (1 - clamp((t - 0.25) / (hit(0) - 0.25)) ** 2), a[2]]; } let i = Math.min(N - 1, Math.floor((t - hit(0)) / STEP)); if (i < N - 1) return hop(top(i), top(i + 1), (t - hit(i)) / STEP, 1.15); const a = top(N - 1), u = t - hit(N - 1); a[1] += drop(u + 0.3, 0.8, 0.3, 0.3) * clamp(u * 30); return a; },
      };
    },

    end(g) {
      const hs = [0.95, 1.6, 2.35], AT = (i) => 0.55 + i * 0.38;
      const b = hs.map((h, i) => { const m = plate(0.62, h, 0.62, 0.12, mat(C.copper, { roughness: 0.3 })); const o = new T.Group(); m.position.y = h / 2; o.add(m); o.position.x = (i - 1) * 0.86; g.add(o); return o; });
      const top = (i) => [(i - 1) * 0.86, hs[i] + 0.32, 0];
      return {
        update(t) { b.forEach((o, i) => { const q = back((t - 0.12 - i * 0.2) / 0.5); o.scale.set(1, Math.max(0.001, q * squash(t - AT(i), 0.12)), 1); o.visible = q > 0; }); g.rotation.y = Math.sin((t - 1) * 0.7) * 0.32; },
        cam: () => ({ p: [0, 2.6, 15], l: [0, 1.45, 0], f: 30, ap: 0.04, off: -390 }),
        ball: (t) => { let v; if (t < AT(0)) v = hop([-3.6, 2.2, 0], top(0), t / AT(0), 1.4); else if (t < AT(1)) v = hop(top(0), top(1), (t - AT(0)) / 0.38, 0.55); else if (t < AT(2)) v = hop(top(1), top(2), (t - AT(1)) / 0.38, 0.6); else { v = top(2); const u = t - AT(2); v[1] += drop(u + 0.24, 0.6, 0.24, 0.3) * clamp(u * 30); } const r = g.rotation.y; return [v[0] * Math.cos(r), v[1], -v[0] * Math.sin(r)]; },
      };
    },
  };

  // ---- rendering ----
  let R, scene, cam, key, floor, ball, sets, one, sum, quad, qs, qc, addM, outM;
  function build() {
    R = new T.WebGLRenderer({ canvas: document.getElementById('gl'), antialias: false, preserveDrawingBuffer: true });
    R.setSize(W * Q, H * Q, false); R.autoClear = false; R.shadowMap.enabled = true; R.shadowMap.type = T.PCFShadowMap;
    scene = new T.Scene(); cam = new T.PerspectiveCamera(30, W / H, 0.1, 90);
    scene.environment = new T.PMREMGenerator(R).fromScene(new T.RoomEnvironment(), 0.04).texture; scene.environmentIntensity = 0.62;
    key = new T.DirectionalLight('#fff1df', 2.5); key.castShadow = true; key.shadow.mapSize.set(1280, 1280); Object.assign(key.shadow.camera, { left: -7, right: 7, top: 8, bottom: -6, near: 1, far: 40 }); key.shadow.bias = -0.0006; key.shadow.normalBias = 0.02; scene.add(key, key.target);
    floor = new T.Mesh(new T.PlaneGeometry(120, 120), new T.ShadowMaterial({ color: '#3b1d08', opacity: 0.42 })); floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
    ball = mesh(new T.SphereGeometry(0.34, 64, 48), mat('#D98A48', { roughness: 0.16, metalness: 0.35, clearcoat: 1, clearcoatRoughness: 0.08 })); ball.receiveShadow = false; scene.add(ball);
    sets = plan.map((s) => { const g = new T.Group(); scene.add(g); return { g, s, ...SETS[s.view](g, s, s.b - s.a) }; });
    const rt = (o) => new T.WebGLRenderTarget(Math.floor(W * Q), Math.floor(H * Q), { type: T.HalfFloatType, ...o });
    one = rt({ samples: 0 }); sum = [rt({ depthBuffer: false }), rt({ depthBuffer: false })];
    const vs = 'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
    addM = new T.ShaderMaterial({ uniforms: { a: { value: one.texture }, w: { value: 1 / SAMPLES } }, vertexShader: vs, fragmentShader: 'uniform sampler2D a;uniform float w;varying vec2 v;void main(){gl_FragColor=min(texture2D(a,v),vec4(8.))*w;}', blending: T.CustomBlending, blendEquation: T.AddEquation, blendSrc: T.OneFactor, blendDst: T.OneFactor, blendSrcAlpha: T.OneFactor, blendDstAlpha: T.OneFactor, depthTest: false, depthWrite: false, transparent: true });
    outM = new T.ShaderMaterial({ uniforms: { a: { value: sum[0].texture }, b: { value: sum[1].texture }, ca: { value: new T.Vector3() }, cb: { value: new T.Vector3() }, c: { value: new T.Vector3() }, f: { value: 0 } }, vertexShader: vs, depthTest: false, depthWrite: false, blending: T.NoBlending, fragmentShader: `
uniform sampler2D a,b;uniform vec3 ca,cb,c;uniform float f;varying vec2 v;
vec3 neutral(vec3 x){float s=.76,d=.15,m=min(x.r,min(x.g,x.b)),o=m<.08?m-6.25*m*m:.04;x-=o;float p=max(x.r,max(x.g,x.b));if(p<s)return x;float e=1.-s,n=1.-e*e/(p+e-s);x*=n/p;float g=1.-1./(d*(p-n)+1.);return mix(x,vec3(n),g);}
vec3 enc(vec3 x){x=clamp(x,0.,1.);return mix(x*12.92,1.055*pow(x,vec3(1./2.4))-.055,step(.0031308,x));}
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233))+f)*43758.5453);}
vec3 comp(sampler2D s,vec3 g){vec4 t=texture2D(s,v);float al=clamp(t.a,0.,1.);vec2 q=(v-vec2(.5,.42))*vec2(.5625,1.);float r=length(q);vec3 k=g+(g.r>.5?.045:.075)*vec3(1.,.8,.6)*smoothstep(.55,0.,r)-(g.r>.5?.07:.02)*smoothstep(.3,.8,r);vec3 o=al>.001?enc(neutral(t.rgb/al)):vec3(0.);return mix(k,o,al);}
void main(){vec3 o=comp(a,ca);if(c.z>0.){float d=distance(v*vec2(1080.,1920.),c.xy),e=smoothstep(c.z+1.5,c.z-1.5,d);vec3 n=comp(b,cb);float ring=smoothstep(c.z+1.5,c.z-1.5,d)*smoothstep(c.z-46.,c.z-43.,d);n=mix(n,vec3(.886,.627,.388),ring*step(c.z,2300.));o=mix(o,n,e);}
gl_FragColor=vec4(o+(h(v*1000.)-.5)*.012,1.);}` });
    qs = new T.Scene(); qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad = new T.Mesh(new T.PlaneGeometry(2, 2), addM); quad.frustumCulled = false; qs.add(quad);
  }
  const srgb = (h) => new T.Vector3(...[1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255));
  const right = () => new T.Vector3(1, 0, 0).applyQuaternion(cam.quaternion);

  const LENS = Array.from({ length: SAMPLES }, (_, i) => { const a = i * 2.39996, r = Math.sqrt((i + 0.5) / SAMPLES); return [Math.cos(a) * r, Math.sin(a) * r]; });
  /** Average SAMPLES renders of one set at time t into a target; returns where the ball is on screen. */
  function shoot(k, t, target) {
    const S = sets[k]; sets.forEach((s, i) => { s.g.visible = i === k; });
    const dark = S.s.tone === 'ink'; floor.material.opacity = dark ? 0.6 : 0.42; floor.material.color.set(dark ? '#000' : '#3b1d08'); scene.environmentIntensity = dark ? 0.5 : 0.62;
    R.setRenderTarget(target); R.setClearColor(0, 0); R.clear();
    let at;
    LENS.forEach(([x, y], i) => {
      const u = Math.max(0, t - S.s.a + ((i * 3) % SAMPLES) / SAMPLES * SHUTTER);
      S.update(u); const c = S.cam(u), b = S.ball(u), prev = S.ball(Math.max(0, u - 0.012)), v = Math.min(1, Math.abs(b[1] - prev[1]) / 0.012 / 40);
      ball.position.set(...b); ball.scale.set(1 - v * 0.18, 1 + v * 0.35, 1 - v * 0.18);
      cam.fov = c.f; const l = new T.Vector3(...c.l); cam.position.set(...c.p); cam.lookAt(l);
      cam.position.addScaledVector(right(), x * c.ap).y += y * c.ap; cam.lookAt(l);
      cam.setViewOffset(W, H, LENS[(i * 2) % SAMPLES][0] * 0.6, -(c.off == null ? 240 : c.off) + LENS[(i * 2) % SAMPLES][1] * 0.6, W, H); cam.updateMatrixWorld();
      key.target.position.set(0, 1, l.z); key.position.set(-4.2 * DIR + x * 1.1, 9.5, l.z + 6.5 + y * 1.1);
      R.setRenderTarget(one); R.setClearColor(0, 0); R.clear(); R.render(scene, cam);
      quad.material = addM; R.setRenderTarget(target); R.render(qs, qc);
      if (!i) { const q = ball.position.clone().project(cam); at = [clamp((q.x + 1) / 2) * W, clamp((q.y + 1) / 2) * H]; }
    });
    return at;
  }
  const WIPE = 0.55;
  function draw(t) {
    let k = plan.findIndex((s) => t < s.b); if (k < 0) k = plan.length - 1;
    const p = (t - plan[k].a) / WIPE, U = outM.uniforms; U.f.value = Math.round(t * 30) % 97;
    if (k && p < 1) { const at = shoot(k - 1, t, sum[0]); shoot(k, t, sum[1]); U.ca.value = srgb(plan[k - 1].bg); U.cb.value = srgb(plan[k].bg); U.c.value.set(at[0], at[1], 1 + 2300 * clamp(p) ** 1.7); }
    else { shoot(k, t, sum[0]); U.ca.value = srgb(plan[k].bg); U.c.value.z = 0; }
    quad.material = outM; R.setRenderTarget(null); R.render(qs, qc);
  }

  const init = window.init;
  window.init = () => { init(); build(); };
  window.extra = draw;
})();
